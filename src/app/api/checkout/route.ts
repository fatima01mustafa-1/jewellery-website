import { NextResponse } from "next/server";
import {
  createHostedCheckoutSession,
  refreshHostedCheckoutUrl,
} from "@/lib/safepay/client";
import { buildRequestFingerprint } from "@/lib/orders/fingerprint";
import { repriceCart } from "@/lib/orders/pricing";
import {
  createPaymentAttempt,
  createPendingOrder,
  findOrderByIdempotencyKey,
  getOpenAttempt,
  updateAttemptStatus,
} from "@/lib/orders/repository";
import type { OrderCustomer } from "@/lib/orders/types";

type CheckoutBody = {
  idempotencyKey?: string;
  customer?: Partial<OrderCustomer>;
  items?: { productId: string; quantity: number }[];
};

function requireString(value: unknown, field: string): string {
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`Missing or invalid ${field}`);
  }
  return value.trim();
}

function parseCustomer(raw: Partial<OrderCustomer> | undefined): OrderCustomer {
  if (!raw) throw new Error("Customer details required");
  return {
    firstName: requireString(raw.firstName, "firstName"),
    lastName: requireString(raw.lastName, "lastName"),
    email: requireString(raw.email, "email"),
    phone: requireString(raw.phone, "phone"),
    addressLine1: requireString(raw.addressLine1, "addressLine1"),
    addressLine2: raw.addressLine2?.trim() || undefined,
    city: requireString(raw.city, "city"),
    postcode: requireString(raw.postcode, "postcode"),
    country: requireString(raw.country ?? "Pakistan", "country"),
  };
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CheckoutBody;
    const idempotencyKey = requireString(body.idempotencyKey, "idempotencyKey");
    const customer = parseCustomer(body.customer);
    const priced = repriceCart(body.items ?? []);
    const fingerprint = buildRequestFingerprint(customer, priced.lines);

    const existing = await findOrderByIdempotencyKey(idempotencyKey);
    if (existing) {
      if (existing.request_fingerprint !== fingerprint) {
        return NextResponse.json(
          {
            error:
              "Idempotency key already used with different cart or customer details",
          },
          { status: 409 }
        );
      }

      if (existing.payment_status === "paid") {
        return NextResponse.json({
          orderId: existing.id,
          orderNumber: existing.order_number,
          paymentStatus: existing.payment_status,
          alreadyPaid: true,
        });
      }

      const open = await getOpenAttempt(existing.id);
      if (open) {
        try {
          const checkoutUrl = await refreshHostedCheckoutUrl(open.tracker);
          return NextResponse.json({
            orderId: existing.id,
            orderNumber: existing.order_number,
            tracker: open.tracker,
            checkoutUrl,
            reused: true,
          });
        } catch {
          // Tracker/session no longer usable — expire attempt, new tracker on same order
          await updateAttemptStatus(open.tracker, "expired");
        }
      }

      const session = await createHostedCheckoutSession({
        amountPkr: Number(existing.amount_pkr),
        orderId: existing.id,
        orderNumber: existing.order_number,
        customer: {
          firstName: existing.first_name,
          lastName: existing.last_name,
          email: existing.email,
          phone: existing.phone,
          country: existing.country === "Pakistan" ? "PK" : undefined,
        },
      });
      await createPaymentAttempt(existing.id, session.tracker);

      return NextResponse.json({
        orderId: existing.id,
        orderNumber: existing.order_number,
        tracker: session.tracker,
        checkoutUrl: session.checkoutUrl,
        reused: false,
      });
    }

    const order = await createPendingOrder({
      idempotencyKey,
      requestFingerprint: fingerprint,
      customer,
      lines: priced.lines,
      amountPkr: priced.amountPkr,
    });

    const session = await createHostedCheckoutSession({
      amountPkr: priced.amountPkr,
      orderId: order.id,
      orderNumber: order.order_number,
      customer: {
        firstName: customer.firstName,
        lastName: customer.lastName,
        email: customer.email,
        phone: customer.phone,
        country: customer.country === "Pakistan" ? "PK" : undefined,
      },
    });

    await createPaymentAttempt(order.id, session.tracker);

    return NextResponse.json({
      orderId: order.id,
      orderNumber: order.order_number,
      tracker: session.tracker,
      checkoutUrl: session.checkoutUrl,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Checkout failed";
    const status =
      message.includes("Missing") ||
      message.includes("Invalid") ||
      message.includes("empty") ||
      message.includes("Unknown")
        ? 400
        : 500;
    console.error("[checkout]", err);
    return NextResponse.json({ error: message }, { status });
  }
}
