import {
  fetchReporterPayment,
} from "@/lib/safepay/client";
import {
  validateReporterPayment,
  validateWebhookRefund,
  validateWebhookSucceeded,
} from "@/lib/safepay/validators";
import { confirmOrderPaid } from "@/lib/orders/confirm-paid";
import {
  applyRefund,
  findOrderByTracker,
  markEventFailed,
  markEventProcessed,
  updateAttemptStatus,
} from "@/lib/orders/repository";
import type { PaymentEventRecord } from "@/lib/orders/types";

function extractTracker(payload: unknown): string | null {
  const root = payload as {
    data?: { tracker?: string | { token?: string } };
    tracker?: string;
  };
  const dataTracker = root?.data?.tracker;
  if (typeof dataTracker === "string") return dataTracker;
  if (dataTracker && typeof dataTracker === "object" && dataTracker.token) {
    return dataTracker.token;
  }
  if (typeof root?.tracker === "string") return root.tracker;
  return null;
}

function eventData(payload: unknown): unknown {
  const root = payload as { data?: unknown };
  return root?.data ?? payload;
}

/**
 * Process one claimed payment_events row.
 * payment.succeeded marks paid only after Reporter TRACKER_ENDED + quote match.
 */
export async function processPaymentEvent(
  event: PaymentEventRecord
): Promise<void> {
  try {
    const type = event.event_type;
    const tracker = event.tracker ?? extractTracker(event.payload);
    const data = eventData(event.payload);

    if (type === "payment.succeeded") {
      if (!tracker) throw new Error("payment.succeeded missing tracker");

      const order = await findOrderByTracker(tracker);
      if (!order) throw new Error(`No order for tracker ${tracker}`);

      const webhookCheck = validateWebhookSucceeded(data, {
        tracker,
        amountPaisa: Number(order.amount_paisa),
        currency: "PKR",
      });
      if (!webhookCheck.ok) {
        throw new Error(webhookCheck.reason);
      }

      const reporter = await fetchReporterPayment(tracker);
      const reporterCheck = validateReporterPayment(reporter, {
        tracker,
        amountPaisa: Number(order.amount_paisa),
        currency: "PKR",
      });
      if (!reporterCheck.ok) {
        throw new Error(reporterCheck.reason);
      }

      await confirmOrderPaid(order.id, tracker);
      await markEventProcessed(event.id);
      return;
    }

    if (type === "payment.failed") {
      if (tracker) {
        await updateAttemptStatus(tracker, "failed");
        // Order remains pending so a later attempt can succeed
      }
      await markEventProcessed(event.id);
      return;
    }

    if (type === "payment.refunded" || type === "payment.partially_refunded") {
      if (!tracker) throw new Error("refund event missing tracker");
      const order = await findOrderByTracker(tracker);
      if (!order) throw new Error(`No order for refund tracker ${tracker}`);

      const refundCheck = validateWebhookRefund(data, {
        tracker,
        currency: "PKR",
      });
      if (!refundCheck.ok || refundCheck.refundAmountPaisa == null) {
        throw new Error(refundCheck.ok ? "Refund amount missing" : refundCheck.reason);
      }

      await applyRefund(order.id, tracker, refundCheck.refundAmountPaisa);
      await markEventProcessed(event.id);
      return;
    }

    // Unknown event types: persist already happened; no-op safely
    await markEventProcessed(event.id);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await markEventFailed(event.id, event.attempt_count, message);
    throw err;
  }
}
