import { getSupabaseAdmin } from "@/lib/db/supabase";
import { pkrToPaisa } from "@/lib/safepay/config";
import { generateOrderNumber } from "./fingerprint";
import type {
  AttemptStatus,
  OrderCustomer,
  OrderLineInput,
  OrderRecord,
  PaymentAttemptRecord,
  PaymentEventRecord,
  PaymentStatus,
} from "./types";

export async function findOrderByIdempotencyKey(
  key: string
): Promise<OrderRecord | null> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("idempotency_key", key)
    .maybeSingle();
  if (error) throw error;
  return data as OrderRecord | null;
}

export async function findOrderByTracker(
  tracker: string
): Promise<OrderRecord | null> {
  const supabase = getSupabaseAdmin();
  const { data: attempt } = await supabase
    .from("payment_attempts")
    .select("order_id")
    .eq("tracker", tracker)
    .maybeSingle();

  if (attempt?.order_id) {
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .eq("id", attempt.order_id)
      .maybeSingle();
    if (error) throw error;
    return data as OrderRecord | null;
  }

  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("safepay_tracker", tracker)
    .maybeSingle();
  if (error) throw error;
  return data as OrderRecord | null;
}

export async function findOrderById(id: string): Promise<OrderRecord | null> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data as OrderRecord | null;
}

export async function createPendingOrder(input: {
  idempotencyKey: string;
  requestFingerprint: string;
  customer: OrderCustomer;
  lines: OrderLineInput[];
  amountPkr: number;
}): Promise<OrderRecord> {
  const supabase = getSupabaseAdmin();
  const amountPaisa = pkrToPaisa(input.amountPkr);
  const orderNumber = generateOrderNumber();

  const { data: order, error } = await supabase
    .from("orders")
    .insert({
      order_number: orderNumber,
      idempotency_key: input.idempotencyKey,
      request_fingerprint: input.requestFingerprint,
      first_name: input.customer.firstName,
      last_name: input.customer.lastName,
      email: input.customer.email,
      phone: input.customer.phone,
      address_line1: input.customer.addressLine1,
      address_line2: input.customer.addressLine2 ?? null,
      city: input.customer.city,
      postcode: input.customer.postcode,
      country: input.customer.country,
      currency: "PKR",
      amount_paisa: amountPaisa,
      amount_pkr: input.amountPkr,
      payment_status: "pending",
    })
    .select("*")
    .single();

  if (error) throw error;

  const items = input.lines.map((line) => ({
    order_id: order.id,
    product_id: line.productId,
    product_slug: line.productSlug,
    name: line.name,
    unit_price_pkr: line.unitPricePkr,
    quantity: line.quantity,
    line_total_pkr: line.lineTotalPkr,
  }));

  const { error: itemsError } = await supabase.from("order_items").insert(items);
  if (itemsError) throw itemsError;

  return order as OrderRecord;
}

export async function getOpenAttempt(
  orderId: string
): Promise<PaymentAttemptRecord | null> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("payment_attempts")
    .select("*")
    .eq("order_id", orderId)
    .eq("attempt_status", "open")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data as PaymentAttemptRecord | null;
}

export async function createPaymentAttempt(
  orderId: string,
  tracker: string
): Promise<PaymentAttemptRecord> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("payment_attempts")
    .insert({
      order_id: orderId,
      tracker,
      attempt_status: "open",
    })
    .select("*")
    .single();
  if (error) throw error;

  await supabase
    .from("orders")
    .update({ safepay_tracker: tracker })
    .eq("id", orderId);

  return data as PaymentAttemptRecord;
}

export async function updateAttemptStatus(
  tracker: string,
  status: AttemptStatus
): Promise<void> {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase
    .from("payment_attempts")
    .update({ attempt_status: status })
    .eq("tracker", tracker);
  if (error) throw error;
}

export async function updateOrderStatus(
  orderId: string,
  status: PaymentStatus,
  extra?: Partial<Pick<OrderRecord, "safepay_tracker" | "refunded_amount_paisa">>
): Promise<void> {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase
    .from("orders")
    .update({ payment_status: status, ...(extra ?? {}) })
    .eq("id", orderId);
  if (error) throw error;
}

export type OrderItemRecord = {
  id: string;
  order_id: string;
  product_id: string;
  product_slug: string;
  name: string;
  unit_price_pkr: number;
  quantity: number;
  line_total_pkr: number;
};

export async function getOrderItems(
  orderId: string
): Promise<OrderItemRecord[]> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("order_items")
    .select("*")
    .eq("order_id", orderId)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return (data ?? []) as OrderItemRecord[];
}

/** Mark paid only if still pending (idempotent). */
export async function markOrderPaidIfPending(
  orderId: string,
  tracker: string
): Promise<boolean> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("orders")
    .update({
      payment_status: "paid",
      safepay_tracker: tracker,
    })
    .eq("id", orderId)
    .eq("payment_status", "pending")
    .select("id");
  if (error) throw error;

  await updateAttemptStatus(tracker, "succeeded");
  return (data?.length ?? 0) > 0;
}

export async function applyRefund(
  orderId: string,
  tracker: string,
  refundAmountPaisa: number
): Promise<{ status: PaymentStatus; refundedAmountPaisa: number }> {
  const order = await findOrderById(orderId);
  if (!order) throw new Error("Order not found");

  const nextRefunded = Number(order.refunded_amount_paisa) + refundAmountPaisa;
  if (nextRefunded > Number(order.amount_paisa)) {
    throw new Error("Cumulative refund exceeds original amount");
  }

  const status: PaymentStatus =
    nextRefunded === Number(order.amount_paisa) ? "refunded" : "partially_refunded";

  if (order.payment_status === "paid" || order.payment_status === "partially_refunded") {
    await updateOrderStatus(orderId, status, {
      refunded_amount_paisa: nextRefunded,
      safepay_tracker: tracker,
    });
  }

  return { status, refundedAmountPaisa: nextRefunded };
}

export async function insertPaymentEvent(input: {
  eventToken: string;
  eventType: string;
  eventVersion: string;
  tracker: string | null;
  payload: unknown;
}): Promise<{ inserted: boolean; event: PaymentEventRecord | null }> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("payment_events")
    .insert({
      event_token: input.eventToken,
      event_type: input.eventType,
      event_version: input.eventVersion,
      tracker: input.tracker,
      payload: input.payload,
      processing_status: "received",
    })
    .select("*")
    .maybeSingle();

  if (error) {
    if (error.code === "23505") {
      return { inserted: false, event: null };
    }
    throw error;
  }

  return { inserted: true, event: data as PaymentEventRecord };
}

export async function claimPaymentEvents(
  batchSize = 10
): Promise<PaymentEventRecord[]> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase.rpc("claim_payment_events", {
    batch_size: batchSize,
  });
  if (error) throw error;
  return (data ?? []) as PaymentEventRecord[];
}

export async function markEventProcessed(eventId: string): Promise<void> {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase
    .from("payment_events")
    .update({
      processing_status: "processed",
      processed_at: new Date().toISOString(),
      locked_at: null,
      last_error: null,
      next_retry_at: null,
    })
    .eq("id", eventId);
  if (error) throw error;
}

export async function markEventFailed(
  eventId: string,
  attemptCount: number,
  message: string
): Promise<void> {
  const delayMinutes = Math.min(60, Math.pow(2, Math.max(0, attemptCount - 1)));
  const next = new Date(Date.now() + delayMinutes * 60_000).toISOString();
  const supabase = getSupabaseAdmin();
  const { error } = await supabase
    .from("payment_events")
    .update({
      processing_status: "failed",
      locked_at: null,
      last_error: message.slice(0, 1000),
      next_retry_at: next,
    })
    .eq("id", eventId);
  if (error) throw error;
}
