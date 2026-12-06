import { NextResponse } from "next/server";
import { getSafepayConfig } from "@/lib/safepay/config";
import {
  parseSafepayWebhookEvent,
  verifySafepayWebhookSignature,
} from "@/lib/safepay/webhook";
import { insertPaymentEvent } from "@/lib/orders/repository";

export const runtime = "nodejs";

/**
 * Ack-after-persist webhook handler.
 * Verifies HMAC, persists event, returns 200. Business logic runs in cron worker.
 */
export async function POST(request: Request) {
  try {
    const config = getSafepayConfig();
    const rawBody = await request.text();
    const signature =
      request.headers.get("x-sfpy-signature") ??
      request.headers.get("X-SFPY-SIGNATURE");

    if (!verifySafepayWebhookSignature(rawBody, signature, config.webhookSecret)) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    const event = parseSafepayWebhookEvent(rawBody);
    if (!event) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const tracker =
      (typeof event.data.tracker === "string" && event.data.tracker) ||
      (event.data.tracker &&
      typeof event.data.tracker === "object" &&
      typeof (event.data.tracker as { token?: string }).token === "string"
        ? (event.data.tracker as { token: string }).token
        : null);

    const { inserted } = await insertPaymentEvent({
      eventToken: event.token,
      eventType: event.type,
      eventVersion: event.version ?? "2.0.0",
      tracker,
      payload: event.raw,
    });

    // Duplicate event_token: already stored — still 200 (idempotent ack)
    return NextResponse.json({ received: true, inserted }, { status: 200 });
  } catch (err) {
    console.error("[webhooks/safepay]", err);
    // Never 200 if the event could not be stored
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Webhook persist failed" },
      { status: 500 }
    );
  }
}
