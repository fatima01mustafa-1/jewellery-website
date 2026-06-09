import { categories } from "@/lib/data/categories";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { CategoryCard } from "@/components/ui/CategoryCard";

export function FeaturedCategories() {
  return (
    <section className="section-pad bg-background border-t border-outline-variant/40">
      <Container>
        <Reveal className="mb-16 md:mb-20">
          <SectionHeading
            eyebrow="By Category"
            title="The Collection"
            description="Explore curated categories of antique and royal heritage jewellery, each piece selected for provenance and craftsmanship."
            align="center"
            className="mx-auto"
          />
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter md:gap-10">
          {categories.map((category, i) => (
            <Reveal key={category.id} delay={i * 80}>
              <CategoryCard category={category} />
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
