import { sendOrderConfirmationEmail } from "@/lib/email/send-order-confirmation";
import {
  findOrderById,
  getOrderItems,
  markOrderPaidIfPending,
} from "@/lib/orders/repository";

/**
 * Marks the order paid (idempotent) and sends a confirmation email only on the
 * first pending → paid transition (verify redirect or webhook worker).
 */
export async function confirmOrderPaid(
  orderId: string,
  tracker: string
): Promise<{ newlyPaid: boolean }> {
  const newlyPaid = await markOrderPaidIfPending(orderId, tracker);
  if (!newlyPaid) return { newlyPaid: false };

  try {
    const order = await findOrderById(orderId);
    if (!order) return { newlyPaid: true };

    const items = await getOrderItems(orderId);
    const result = await sendOrderConfirmationEmail({
      order,
      items: items.map((item) => ({
        name: item.name,
        quantity: item.quantity,
        lineTotalPkr: Number(item.line_total_pkr),
      })),
    });

    if (!result.sent) {
      console.warn("[confirm-paid] confirmation email not sent", {
        orderId,
        skipped: result.skipped,
        error: result.error,
      });
    }
  } catch (err) {
    // Payment is already confirmed — never fail the paid transition on email.
    console.error("[confirm-paid] confirmation email failed", err);
  }

  return { newlyPaid: true };
}
