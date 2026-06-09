"use client";

import { useState } from "react";
import type { Product } from "@/types";
import { formatPrice } from "@/lib/utils/format";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { LuxuryButton } from "@/components/ui/LuxuryButton";
import { ProductAccordion } from "./ProductAccordion";

interface ProductInfoProps {
  product: Product;
}

const trustNotes = [
  "Complimentary insured delivery",
  "Certificate of provenance included",
  "Private client support",
];

export function ProductInfo({ product }: ProductInfoProps) {
  const [quantity, setQuantity] = useState(1);
  const categoryLabel =
    product.category.charAt(0).toUpperCase() + product.category.slice(1).replace("-", " ");

  const accordionItems = [
    {
      title: "Details",
      content: product.specifications ? (
        <dl className="space-y-3 text-sm">
          {Object.entries(product.specifications).map(([key, value]) => (
            <div key={key} className="flex justify-between gap-4 border-b border-outline-variant/40 pb-3 last:border-0">
              <dt className="text-on-surface-variant">{key}</dt>
              <dd className="text-on-surface text-right">{value}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="text-sm">Contact us for full specifications on this piece.</p>
      ),
    },
    {
      title: "Provenance",
      content:
        product.shippingInfo ??
        "Each piece includes documented origin and a certificate of authenticity. Our archivists maintain full provenance records for every acquisition.",
    },
    {
      title: "Care",
      content:
        product.careGuide ??
        "Store in the provided silk-lined case away from moisture and direct sunlight. Clean gently with a soft, lint-free cloth after each wear.",
    },
    {
      title: "Shipping",
      content:
        product.shippingInfo ??
        "Complimentary insured delivery worldwide with certificate of authenticity and white-glove handling.",
    },
  ];

  return (
    <div className="lg:sticky lg:top-32 lg:self-start">
      <p className="font-label-md text-antique-gold mb-4">{categoryLabel}</p>
      <h1 className="font-headline-lg text-on-surface mb-5 max-w-lg">{product.name}</h1>
      <p className="font-display-lg text-2xl md:text-3xl text-primary mb-8 tracking-wide">
        {formatPrice(product.price, product.currency)}
      </p>
      <p className="text-on-surface-variant leading-relaxed mb-10 max-w-prose">
        {product.description}
      </p>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 mb-8">
        <div className="flex items-center border border-outline-variant/60 bg-surface self-start">
          <button
            type="button"
            className="px-4 py-3.5 text-on-surface-variant hover:text-primary transition-colors"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            aria-label="Decrease quantity"
          >
            <MaterialIcon name="remove" />
          </button>
          <span className="w-10 text-center text-sm tabular-nums">{quantity}</span>
          <button
            type="button"
            className="px-4 py-3.5 text-on-surface-variant hover:text-primary transition-colors"
            onClick={() => setQuantity((q) => q + 1)}
            aria-label="Increase quantity"
          >
            <MaterialIcon name="add" />
          </button>
        </div>
        <LuxuryButton type="button" variant="primary" fullWidth className="sm:flex-1">
          Add to Bag
        </LuxuryButton>
      </div>

      <ul className="space-y-2.5 mb-10 pb-10 border-b border-outline-variant/50">
        {trustNotes.map((note) => (
          <li key={note} className="flex items-center gap-3 text-sm text-on-surface-variant">
            <span className="w-1 h-1 rounded-full bg-antique-gold shrink-0" aria-hidden />
            {note}
          </li>
        ))}
      </ul>

      <ProductAccordion items={accordionItems} />
    </div>
  );
}
