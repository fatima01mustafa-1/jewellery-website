import { createHash } from "crypto";
import type { OrderCustomer, OrderLineInput } from "./types";

export function buildRequestFingerprint(
  customer: OrderCustomer,
  lines: OrderLineInput[]
): string {
  const normalized = {
    customer: {
      firstName: customer.firstName.trim().toLowerCase(),
      lastName: customer.lastName.trim().toLowerCase(),
      email: customer.email.trim().toLowerCase(),
      phone: customer.phone.trim(),
      addressLine1: customer.addressLine1.trim().toLowerCase(),
      addressLine2: (customer.addressLine2 ?? "").trim().toLowerCase(),
      city: customer.city.trim().toLowerCase(),
      postcode: customer.postcode.trim().toLowerCase(),
      country: customer.country.trim().toLowerCase(),
    },
    lines: [...lines]
      .map((l) => ({
        productId: l.productId,
        quantity: l.quantity,
        unitPricePkr: l.unitPricePkr,
      }))
      .sort((a, b) => a.productId.localeCompare(b.productId)),
  };

  return createHash("sha256").update(JSON.stringify(normalized)).digest("hex");
}

export function generateOrderNumber(): string {
  const stamp = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `JK-${stamp}-${rand}`;
}
