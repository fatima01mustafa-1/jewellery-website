"use client";

import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/lib/utils/format";
import { useCart } from "@/lib/cart/store";

export function OrderSummary() {
  const { items, subtotal, hydrated, updateQuantity, remove } = useCart();
  const total = subtotal;

  if (!hydrated) {
    return (
      <aside className="lg:sticky lg:top-32 border border-outline-variant/60 p-8 md:p-10 bg-surface champagne-gradient">
        <h3 className="font-headline-md mb-8 pb-6 border-b border-outline-variant/50">Order Summary</h3>
        <p className="text-sm text-on-surface-variant">Loading bag…</p>
      </aside>
    );
  }

  if (items.length === 0) {
    return (
      <aside className="lg:sticky lg:top-32 border border-outline-variant/60 p-8 md:p-10 bg-surface champagne-gradient">
        <h3 className="font-headline-md mb-8 pb-6 border-b border-outline-variant/50">Order Summary</h3>
        <p className="text-sm text-on-surface-variant mb-6">Your bag is empty.</p>
        <Link href="/collections" className="font-label-md text-[11px] text-primary underline-offset-4 hover:underline">
          Browse the collection
        </Link>
      </aside>
    );
  }

  return (
    <aside className="lg:sticky lg:top-32 border border-outline-variant/60 p-8 md:p-10 bg-surface champagne-gradient">
      <h3 className="font-headline-md mb-8 pb-6 border-b border-outline-variant/50">Order Summary</h3>
      <div className="space-y-8 mb-10">
        {items.map((item) => (
          <div key={item.productId} className="flex gap-5">
            <div className="archival-frame p-2 shrink-0">
              <div className="relative w-20 h-24 overflow-hidden bg-surface-container-low">
                {item.image ? (
                  <Image src={item.image} alt={item.name} fill className="object-cover" sizes="80px" />
                ) : null}
              </div>
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="font-headline-md text-sm leading-snug">{item.name}</h4>
              <p className="font-display-lg text-primary mt-2 text-sm">
                {formatPrice(item.price, "PKR")}
              </p>
              <div className="mt-3 flex items-center gap-3">
                <label className="sr-only" htmlFor={`qty-${item.productId}`}>
                  Quantity
                </label>
                <select
                  id={`qty-${item.productId}`}
                  className="text-xs border border-outline-variant/60 bg-transparent px-2 py-1"
                  value={item.quantity}
                  onChange={(e) => updateQuantity(item.productId, Number(e.target.value))}
                >
                  {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="text-[10px] font-label-md uppercase tracking-wider text-on-surface-variant hover:text-primary"
                  onClick={() => remove(item.productId)}
                >
                  Remove
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="border-t border-outline-variant/50 pt-8 space-y-4 text-sm">
        <Row label="Subtotal" value={formatPrice(subtotal, "PKR")} />
        <div className="flex justify-between items-baseline pt-6 border-t border-outline-variant/40">
          <span className="font-label-md text-[11px] text-on-surface-variant">Total</span>
          <span className="font-display-lg text-xl text-primary tracking-wide">
            {formatPrice(total, "PKR")}
          </span>
        </div>
      </div>
    </aside>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-on-surface-variant">
      <span>{label}</span>
      <span className="text-on-surface">{value}</span>
    </div>
  );
}
