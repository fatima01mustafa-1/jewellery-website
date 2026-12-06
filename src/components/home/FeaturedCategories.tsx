import { getAllCategories } from "@/lib/db";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { CategoryCard } from "@/components/ui/CategoryCard";

export async function FeaturedCategories() {
  const categories = (await getAllCategories()).slice(0, 3);

  return (
    <section className="section-pad bg-background border-t border-outline-variant/40">
      <Container>
        <Reveal className="mb-16 md:mb-20">
          <SectionHeading
            eyebrow="Shop by Style"
            title="The Collection"
            description="Explore necklaces, chokers, earrings and more — each piece photographed from the jhumK collection."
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
