import { products } from "@/lib/data/products";
import type { Product } from "@/types";
import { ProductCard } from "@/components/ui/ProductCard";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";

interface SimilarProductsProps {
  current: Product;
}

export function SimilarProducts({ current }: SimilarProductsProps) {
  const similar = products
    .filter((p) => p.id !== current.id && p.category === current.category)
    .slice(0, 3);

  const display =
    similar.length >= 3 ? similar : products.filter((p) => p.id !== current.id).slice(0, 3);

  return (
    <section className="section-pad border-t border-outline-variant/40 bg-surface-container-low/40">
      <Container>
        <Reveal className="mb-14 md:mb-16">
          <SectionHeading
            eyebrow="Curated For You"
            title="You May Also Like"
            align="center"
            className="mx-auto"
          />
        </Reveal>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter md:gap-10">
          {display.map((product, i) => (
            <Reveal key={product.id} delay={i * 80}>
              <ProductCard product={product} variant="compact" />
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
