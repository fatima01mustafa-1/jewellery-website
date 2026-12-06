import { NextResponse } from "next/server";
import { claimPaymentEvents } from "@/lib/orders/repository";
import { processPaymentEvent } from "@/lib/orders/process-events";

export const runtime = "nodejs";

function authorize(request: Request): boolean {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) return false;
  const header = request.headers.get("authorization");
  return header === `Bearer ${secret}`;
}

async function runWorker() {
  const events = await claimPaymentEvents(10);
  const results: { id: string; ok: boolean; error?: string }[] = [];

  for (const event of events) {
    try {
      await processPaymentEvent(event);
      results.push({ id: event.id, ok: true });
    } catch (err) {
      results.push({
        id: event.id,
        ok: false,
        error: err instanceof Error ? err.message : String(err),
      });
    }
  }

  return {
    claimed: events.length,
    processed: results.filter((r) => r.ok).length,
    failed: results.filter((r) => !r.ok).length,
    results,
  };
}

export async function GET(request: Request) {
  if (!authorize(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const summary = await runWorker();
    return NextResponse.json(summary);
  } catch (err) {
    console.error("[cron/safepay-events]", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Worker failed" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  return GET(request);
}
