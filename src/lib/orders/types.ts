export type PaymentStatus =
  | "pending"
  | "paid"
  | "failed"
  | "cancelled"
  | "refunded"
  | "partially_refunded";

export type AttemptStatus = "open" | "succeeded" | "failed" | "expired" | "cancelled";

export type OrderCustomer = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  postcode: string;
  country: string;
};

export type OrderLineInput = {
  productId: string;
  productSlug: string;
  name: string;
  unitPricePkr: number;
  quantity: number;
  lineTotalPkr: number;
};

export type OrderRecord = {
  id: string;
  order_number: string;
  idempotency_key: string;
  request_fingerprint: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  address_line1: string;
  address_line2: string | null;
  city: string;
  postcode: string;
  country: string;
  currency: string;
  amount_paisa: number;
  amount_pkr: number;
  refunded_amount_paisa: number;
  payment_status: PaymentStatus;
  safepay_tracker: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
};

export type PaymentAttemptRecord = {
  id: string;
  order_id: string;
  tracker: string;
  attempt_status: AttemptStatus;
  created_at: string;
  updated_at: string;
};

export type PaymentEventRecord = {
  id: string;
  event_token: string;
  event_type: string;
  event_version: string;
  tracker: string | null;
  payload: unknown;
  processing_status: "received" | "processed" | "failed";
  attempt_count: number;
  next_retry_at: string | null;
  locked_at: string | null;
  last_error: string | null;
  processed_at: string | null;
  created_at: string;
};
