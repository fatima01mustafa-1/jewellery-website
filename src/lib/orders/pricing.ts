import { products } from "@/lib/data/products";
import type { OrderLineInput } from "./types";

export type CartLineInput = {
  productId: string;
  quantity: number;
};

export type PricedCart = {
  lines: OrderLineInput[];
  amountPkr: number;
};

/** Reprice cart lines from trusted local catalog. Never trust client totals. */
export function repriceCart(items: CartLineInput[]): PricedCart {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("Cart is empty");
  }

  const lines: OrderLineInput[] = [];
  let amountPkr = 0;

  for (const item of items) {
    const qty = Number(item.quantity);
    if (!item.productId || !Number.isInteger(qty) || qty < 1 || qty > 20) {
      throw new Error("Invalid cart line");
    }

    const product = products.find((p) => p.id === item.productId);
    if (!product) {
      throw new Error(`Unknown product: ${item.productId}`);
    }
    if (product.currency !== "PKR") {
      throw new Error(`Product ${product.id} is not priced in PKR`);
    }

    const unitPricePkr = Number(product.price);
    const lineTotalPkr = unitPricePkr * qty;
    amountPkr += lineTotalPkr;

    lines.push({
      productId: product.id,
      productSlug: product.slug,
      name: product.name,
      unitPricePkr,
      quantity: qty,
      lineTotalPkr,
    });
  }

  // Round to 2dp for monetary safety
  amountPkr = Math.round(amountPkr * 100) / 100;
  return { lines, amountPkr };
}
