import Image from "next/image";
import { formatPrice } from "@/lib/utils/format";

const cartItems = [
  {
    name: "Regal Enamel Gaja Set",
    detail: "18k gold, hand-painted enamel",
    price: 14200,
    image: "/images/products/imperial-kundan-mala.png",
  },
  {
    name: "South Sea Pearl Drops",
    detail: "Brilliant-cut diamonds",
    price: 8500,
    image: "/images/products/victorian-pearl-drops.png",
  },
];

export function OrderSummary() {
  const subtotal = cartItems.reduce((sum, item) => sum + item.price, 0);
  const total = subtotal;

  return (
    <aside className="lg:sticky lg:top-32 border border-outline-variant/60 p-8 md:p-10 bg-surface champagne-gradient">
      <h3 className="font-headline-md mb-8 pb-6 border-b border-outline-variant/50">Order Summary</h3>
      <div className="space-y-8 mb-10">
        {cartItems.map((item) => (
          <div key={item.name} className="flex gap-5">
            <div className="archival-frame p-2 shrink-0">
              <div className="relative w-20 h-24 overflow-hidden bg-surface-container-low">
                <Image src={item.image} alt={item.name} fill className="object-cover" sizes="80px" />
              </div>
            </div>
            <div className="min-w-0">
              <h4 className="font-headline-md text-sm leading-snug">{item.name}</h4>
              <p className="text-xs text-on-surface-variant mt-1.5">{item.detail}</p>
              <p className="font-display-lg text-primary mt-2 text-sm">
                {formatPrice(item.price, "GBP")}
              </p>
            </div>
          </div>
        ))}
      </div>
      <div className="border-t border-outline-variant/50 pt-8 space-y-4 text-sm">
        <Row label="Subtotal" value={formatPrice(subtotal, "GBP")} />
        <Row label="Shipping" value="Complimentary" />
        <div className="flex justify-between items-baseline pt-6 border-t border-outline-variant/40">
          <span className="font-label-md text-[11px] text-on-surface-variant">Total</span>
          <span className="font-display-lg text-xl text-primary tracking-wide">
            {formatPrice(total, "GBP")}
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
