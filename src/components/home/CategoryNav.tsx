import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { MaterialIcon } from "@/components/ui/MaterialIcon";

const categories = [
  { slug: "chokers", label: "Chokers", icon: "favorite" },
  { slug: "earrings", label: "Earrings", icon: "hearing" },
  { slug: "necklaces", label: "Necklaces", icon: "diamond" },
  { slug: "bracelets", label: "Bracelets", icon: "all_inclusive" },
  { slug: "rings", label: "Rings", icon: "radio_button_unchecked" },
  { slug: "bridal", label: "Bridal", icon: "auto_awesome", param: "collection" as const },
] as const;

function categoryHref(cat: (typeof categories)[number]) {
  if ("param" in cat && cat.param === "collection") {
    return `/collections?collection=${cat.slug}`;
  }
  return `/collections?category=${cat.slug}`;
}

export function CategoryNav() {
  return (
    <section className="py-10 md:py-14 border-y border-outline-variant/40 bg-background">
      <Container>
        <nav
          className="flex flex-wrap justify-center gap-8 md:gap-14 lg:gap-20"
          aria-label="Shop by category"
        >
          {categories.map((cat) => (
            <Link
              key={cat.label}
              href={categoryHref(cat)}
              className="group flex flex-col items-center gap-3 text-on-surface-variant hover:text-on-surface transition-colors"
            >
              <span className="flex items-center justify-center w-12 h-12 rounded-full border border-outline-variant/60 group-hover:border-primary/40 transition-colors">
                <MaterialIcon name={cat.icon} className="text-xl" />
              </span>
              <span className="text-xs tracking-wide">{cat.label}</span>
            </Link>
          ))}
        </nav>
      </Container>
    </section>
  );
}
