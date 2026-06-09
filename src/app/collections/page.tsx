import { Suspense } from "react";
import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CollectionFilters } from "@/components/collections/CollectionFilters";
import { ProductCard } from "@/components/ui/ProductCard";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getProductsByCategory } from "@/lib/data/products";

export const metadata: Metadata = {
  title: "Collection",
};

interface CollectionsPageProps {
  searchParams: Promise<{ category?: string }>;
}

export default async function CollectionsPage({ searchParams }: CollectionsPageProps) {
  const { category = "all" } = await searchParams;
  const filtered = getProductsByCategory(category);

  return (
    <>
      <Navbar />
      <main className="pt-28 md:pt-32 pb-24 md:pb-28">
        <Container>
          <Reveal className="mb-14 md:mb-16">
            <SectionHeading
              eyebrow="Heritage Lustre"
              title="The Collection"
              description="A curated catalogue of antique and royal heritage jewellery — each piece selected for provenance, craftsmanship, and enduring beauty."
              align="center"
              className="mx-auto"
            />
          </Reveal>

          <Suspense fallback={<div className="h-12" aria-hidden />}>
            <CollectionFilters />
          </Suspense>

          <p className="text-center text-sm text-on-surface-variant mt-12 mb-14 tracking-wide">
            {filtered.length} {filtered.length === 1 ? "piece" : "pieces"}
          </p>
        </Container>

        {filtered.length > 0 ? (
          <section
            className="max-w-container-max mx-auto px-margin-desktop grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter md:gap-10"
            aria-label="Product grid"
          >
            {filtered.map((product, i) => (
              <Reveal key={product.id} delay={(i % 3) * 60}>
                <ProductCard product={product} />
              </Reveal>
            ))}
          </section>
        ) : (
          <Container>
            <p className="text-center text-on-surface-variant py-20 border border-outline-variant/50 bg-surface max-w-md mx-auto">
              No pieces match this category. Explore our full collection.
            </p>
          </Container>
        )}
      </main>
      <Footer variant="product" />
    </>
  );
}
