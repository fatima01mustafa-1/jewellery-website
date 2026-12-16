import { Resend } from "resend";
import { formatPrice } from "@/lib/utils/format";
import { getEmailConfig } from "./config";
import type { OrderRecord } from "@/lib/orders/types";

export type OrderEmailItem = {
  name: string;
  quantity: number;
  lineTotalPkr: number;
};

export async function sendOrderConfirmationEmail(input: {
  order: OrderRecord;
  items: OrderEmailItem[];
}): Promise<{ sent: boolean; skipped?: string; error?: string }> {
  const config = getEmailConfig();
  if (!config) {
    return {
      sent: false,
      skipped: "RESEND_API_KEY or ORDER_EMAIL_FROM not configured",
    };
  }

  const { order, items } = input;
  const customerName = `${order.first_name} ${order.last_name}`.trim();
  const total = formatPrice(Number(order.amount_pkr), "PKR");
  const addressLines = [
    order.address_line1,
    order.address_line2,
    `${order.city} ${order.postcode}`.trim(),
    order.country,
  ].filter((line): line is string => Boolean(line));

  const itemRows = items
    .map(
      (item) =>
        `<tr>
          <td style="padding:10px 0;border-bottom:1px solid #e8dccf;font-family:Georgia,serif;color:#291C19;">
            ${escapeHtml(item.name)}
            <div style="font-size:12px;color:#5C4A44;margin-top:4px;">Qty ${item.quantity}</div>
          </td>
          <td style="padding:10px 0;border-bottom:1px solid #e8dccf;text-align:right;font-family:Georgia,serif;color:#641C32;white-space:nowrap;">
            ${escapeHtml(formatPrice(item.lineTotalPkr, "PKR"))}
          </td>
        </tr>`
    )
    .join("");

  const html = `<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#F1E5D3;">
  <div style="max-width:560px;margin:0 auto;padding:32px 20px;">
    <p style="font-family:system-ui,sans-serif;font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#B28A48;margin:0 0 12px;">jhumK</p>
    <h1 style="font-family:Georgia,serif;font-size:28px;color:#291C19;font-weight:400;margin:0 0 16px;">Order confirmed</h1>
    <p style="font-family:system-ui,sans-serif;font-size:15px;line-height:1.6;color:#5C4A44;margin:0 0 24px;">
      Hi ${escapeHtml(customerName || "there")}, thank you for your order. We’ve confirmed your payment.
    </p>
    <p style="font-family:system-ui,sans-serif;font-size:13px;color:#5C4A44;margin:0 0 8px;">
      Order <strong style="color:#291C19;">${escapeHtml(order.order_number)}</strong>
    </p>
    <table style="width:100%;border-collapse:collapse;margin:16px 0 24px;">
      ${itemRows}
      <tr>
        <td style="padding:16px 0 0;font-family:Georgia,serif;color:#291C19;">Total</td>
        <td style="padding:16px 0 0;text-align:right;font-family:Georgia,serif;font-size:18px;color:#641C32;">${escapeHtml(total)}</td>
      </tr>
    </table>
    <p style="font-family:system-ui,sans-serif;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:#B28A48;margin:0 0 8px;">Delivery</p>
    <p style="font-family:system-ui,sans-serif;font-size:14px;line-height:1.6;color:#5C4A44;margin:0;">
      ${addressLines.map(escapeHtml).join("<br/>")}
    </p>
  </div>
</body>
</html>`;

  const text = [
    `jhumK — Order confirmed`,
    ``,
    `Hi ${customerName || "there"},`,
    `Thank you for your order. We've confirmed your payment.`,
    ``,
    `Order ${order.order_number}`,
    ...items.map(
      (item) =>
        `- ${item.name} × ${item.quantity}: ${formatPrice(item.lineTotalPkr, "PKR")}`
    ),
    `Total: ${total}`,
    ``,
    `Delivery:`,
    ...addressLines,
  ].join("\n");

  try {
    const resend = new Resend(config.apiKey);
    const result = await resend.emails.send({
      from: config.from,
      to: order.email,
      subject: `Order confirmed — ${order.order_number}`,
      html,
      text,
    });

    if (result.error) {
      console.error("[email/order-confirmation]", result.error);
      return { sent: false, error: result.error.message };
    }

    return { sent: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[email/order-confirmation]", err);
    return { sent: false, error: message };
  }
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
