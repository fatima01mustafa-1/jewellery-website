"use client";

import { useState } from "react";
import type { Product } from "@/types";
import { ProductCard } from "@/components/ui/ProductCard";
import { Container } from "@/components/ui/Container";

interface TabbedProductsClientProps {
  earrings: Product[];
  necklaces: Product[];
}

export function TabbedProductsClient({ earrings, necklaces }: TabbedProductsClientProps) {
  const [activeTab, setActiveTab] = useState<"earrings" | "necklaces">("earrings");
  const products = activeTab === "earrings" ? earrings : necklaces;

  return (
    <section className="py-16 md:py-24 bg-background">
      <Container>
        <div className="flex justify-center gap-10 mb-12 md:mb-16 border-b border-outline-variant/40">
          {(["earrings", "necklaces"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`pb-4 text-sm tracking-wide capitalize transition-colors border-b-2 -mb-px ${
                activeTab === tab
                  ? "border-on-surface text-on-surface font-medium"
                  : "border-transparent text-on-surface-variant hover:text-on-surface"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} variant="minimal" />
          ))}
        </div>
      </Container>
    </section>
  );
}
