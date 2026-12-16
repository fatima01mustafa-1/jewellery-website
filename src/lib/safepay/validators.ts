export type AmountCheckResult =
  | { ok: true }
  | { ok: false; reason: string };

type ReporterTracker = {
  token?: string;
  state?: string;
  purchase_totals?: {
    quote_amount?: { currency?: string; amount?: number };
  };
};

/**
 * Normalize Reporter payloads.
 *
 * Installed `@sfpy/node-core` reporter.payments.fetch returns the tracker on
 * `data` itself: `{ ok, data: { token, state, purchase_totals } }`.
 *
 * Older Express Checkout docs nest it as `data.tracker.{token,state,...}`.
 */
function extractReporterTracker(reporterResponse: unknown): ReporterTracker | null {
  const root = reporterResponse as {
    data?: ReporterTracker & { tracker?: ReporterTracker | string };
  };
  const data = root?.data;
  if (!data || typeof data !== "object") return null;

  if (data.tracker && typeof data.tracker === "object") {
    return data.tracker;
  }

  // Actual SDK shape: tracker fields live on `data`
  if (typeof data.token === "string" || typeof data.state === "string") {
    return data;
  }

  return null;
}

export function validateReporterPayment(
  reporterResponse: unknown,
  expected: { tracker: string; amountPaisa: number; currency?: string }
): AmountCheckResult {
  const tracker = extractReporterTracker(reporterResponse);
  if (!tracker?.token) {
    return { ok: false, reason: "Reporter response missing tracker.token" };
  }
  if (tracker.token !== expected.tracker) {
    return { ok: false, reason: "Reporter tracker token mismatch" };
  }
  if (tracker.state !== "TRACKER_ENDED") {
    return {
      ok: false,
      reason: `Tracker state is ${tracker.state ?? "unknown"}, expected TRACKER_ENDED`,
    };
  }

  const quote = tracker.purchase_totals?.quote_amount;
  if (!quote) {
    return { ok: false, reason: "Reporter response missing quote_amount" };
  }
  const currency = (quote.currency ?? "").toUpperCase();
  if (currency !== (expected.currency ?? "PKR")) {
    return { ok: false, reason: `Quote currency mismatch: ${currency}` };
  }
  if (Number(quote.amount) !== Number(expected.amountPaisa)) {
    return {
      ok: false,
      reason: `Quote amount mismatch: got ${quote.amount}, expected ${expected.amountPaisa}`,
    };
  }

  return { ok: true };
}

/**
 * Webhook payment.succeeded (v2.0.0 style):
 * data.tracker, data.state, data.amount, data.currency
 */
export function validateWebhookSucceeded(
  eventData: unknown,
  expected: { tracker: string; amountPaisa: number; currency?: string }
): AmountCheckResult {
  const data = eventData as {
    tracker?: string;
    state?: string;
    amount?: number;
    currency?: string;
  };

  if (!data?.tracker) {
    return { ok: false, reason: "Webhook data missing tracker" };
  }
  if (data.tracker !== expected.tracker) {
    return { ok: false, reason: "Webhook tracker mismatch" };
  }
  const currency = (data.currency ?? "").toUpperCase();
  if (currency !== (expected.currency ?? "PKR")) {
    return { ok: false, reason: `Webhook currency mismatch: ${currency}` };
  }
  if (Number(data.amount) !== Number(expected.amountPaisa)) {
    return {
      ok: false,
      reason: `Webhook amount mismatch: got ${data.amount}, expected ${expected.amountPaisa}`,
    };
  }

  return { ok: true };
}

export function validateWebhookRefund(
  eventData: unknown,
  expected: { tracker: string; currency?: string }
): AmountCheckResult & { refundAmountPaisa?: number } {
  const data = eventData as {
    tracker?: string;
    amount?: number;
    currency?: string;
  };

  if (!data?.tracker) {
    return { ok: false, reason: "Refund webhook missing tracker" };
  }
  if (data.tracker !== expected.tracker) {
    return { ok: false, reason: "Refund tracker mismatch" };
  }
  const currency = (data.currency ?? "").toUpperCase();
  if (currency && currency !== (expected.currency ?? "PKR")) {
    return { ok: false, reason: `Refund currency mismatch: ${currency}` };
  }
  if (data.amount == null || Number.isNaN(Number(data.amount)) || Number(data.amount) <= 0) {
    return { ok: false, reason: "Refund amount missing or invalid" };
  }

  return { ok: true, refundAmountPaisa: Number(data.amount) };
}
