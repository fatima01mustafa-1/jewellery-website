import Link from "next/link";
import { getAllProducts } from "@/lib/db";
import { ProductCard } from "@/components/ui/ProductCard";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";

export async function FeaturedCollection() {
  const bridal = (await getAllProducts())
    .filter((p) => p.collection === "bridal" || p.featured)
    .slice(0, 4);

  return (
    <section className="py-16 md:py-24 bg-surface-container-low/50">
      <Container>
        <Reveal className="text-center mb-12 md:mb-16">
          <h2 className="font-display-lg text-headline-md md:text-headline-lg text-on-surface">
            Bridal Collection
          </h2>
        </Reveal>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
          {bridal.map((product) => (
            <ProductCard key={product.id} product={product} variant="minimal" />
          ))}
        </div>

        <div className="text-center mt-12">
          <Link
            href="/collections?collection=bridal"
            className="text-sm text-on-surface-variant hover:text-primary transition-colors underline underline-offset-4"
          >
            View all bridal pieces
          </Link>
        </div>
      </Container>
    </section>
  );
}
