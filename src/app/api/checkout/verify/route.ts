import { NextResponse } from "next/server";
import { fetchReporterPayment } from "@/lib/safepay/client";
import { validateReporterPayment } from "@/lib/safepay/validators";
import { confirmOrderPaid } from "@/lib/orders/confirm-paid";
import { findOrderByTracker } from "@/lib/orders/repository";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const tracker = searchParams.get("tracker")?.trim();
    if (!tracker) {
      return NextResponse.json({ error: "tracker is required" }, { status: 400 });
    }

    const order = await findOrderByTracker(tracker);
    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    if (order.payment_status === "paid") {
      return NextResponse.json({
        orderId: order.id,
        orderNumber: order.order_number,
        paymentStatus: order.payment_status,
        amountPkr: Number(order.amount_pkr),
        currency: order.currency,
        verified: true,
      });
    }

    const reporter = await fetchReporterPayment(tracker);
    const check = validateReporterPayment(reporter, {
      tracker,
      amountPaisa: Number(order.amount_paisa),
      currency: "PKR",
    });

    if (!check.ok) {
      return NextResponse.json({
        orderId: order.id,
        orderNumber: order.order_number,
        paymentStatus: order.payment_status,
        amountPkr: Number(order.amount_pkr),
        currency: order.currency,
        verified: false,
        reason: check.reason,
      });
    }

    await confirmOrderPaid(order.id, tracker);

    return NextResponse.json({
      orderId: order.id,
      orderNumber: order.order_number,
      paymentStatus: "paid",
      amountPkr: Number(order.amount_pkr),
      currency: order.currency,
      verified: true,
    });
  } catch (err) {
    console.error("[checkout/verify]", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Verification failed" },
      { status: 500 }
    );
  }
}
