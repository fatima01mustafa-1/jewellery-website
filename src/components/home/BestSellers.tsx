import Link from "next/link";
import { getBestSellers } from "@/lib/db";
import { ProductCard } from "@/components/ui/ProductCard";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";

export async function BestSellers() {
  const bestSellers = await getBestSellers();

  return (
    <section className="section-pad bg-surface-container-low/60 border-y border-outline-variant/40 silk-texture">
      <Container>
        <Reveal className="flex flex-col lg:flex-row lg:justify-between lg:items-end gap-8 mb-14 md:mb-16">
          <SectionHeading
            eyebrow="Selected"
            title="Signature Pieces"
            align="left"
            className="max-w-xl"
          />
          <Link href="/collections" className="luxury-link shrink-0 lg:mb-2">
            View all pieces
          </Link>
        </Reveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter md:gap-8">
          {bestSellers.map((product, i) => (
            <Reveal key={product.id} delay={i * 60}>
              <ProductCard product={product} variant="catalogue" />
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
