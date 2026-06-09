import Image from "next/image";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";

const heritageStats = [
  { value: "Since 1924", label: "Mayfair atelier" },
  { value: "Documented", label: "Provenance" },
  { value: "Private", label: "Viewings" },
];

export function HeritageSection() {
  return (
    <section id="heritage" className="section-pad bg-background">
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-20 items-center">
          <Reveal className="lg:col-span-6">
            <div className="archival-frame lustre-shadow">
              <div className="archival-frame-inner aspect-[4/5]">
                <Image
                  src="/images/craftsmanship/atelier-craft.png"
                  alt="Heritage craftsmanship at the Mayfair atelier"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              </div>
            </div>
          </Reveal>

          <Reveal delay={120} className="lg:col-span-6">
            <SectionHeading
              eyebrow="Our Heritage"
              title="A Century of Craft"
              align="left"
              className="max-w-lg mb-8"
            />
            <div className="space-y-5 text-on-surface-variant">
              <p className="text-body-lg">
                Since 1924, Heritage Lustre has curated antique jewellery with royal provenance —
                each piece hand-selected for its rarity, craftsmanship, and enduring beauty.
              </p>
              <p>
                Every acquisition arrives with documentation of origin, so what you wear becomes
                part of a lineage worth preserving.
              </p>
            </div>

            <ul className="grid grid-cols-1 sm:grid-cols-3 gap-8 mt-12 pt-12 border-t border-outline-variant/50">
              {heritageStats.map((stat) => (
                <li key={stat.label}>
                  <p className="font-display-lg font-headline-md text-on-surface">{stat.value}</p>
                  <p className="font-label-md text-[10px] text-on-surface-variant mt-2">
                    {stat.label}
                  </p>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
