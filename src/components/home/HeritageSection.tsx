import Image from "next/image";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function HeritageSection() {
  return (
    <section id="about" className="section-pad bg-background">
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-20 items-center">
          <Reveal className="lg:col-span-6">
            <div className="archival-frame lustre-shadow">
              <div className="archival-frame-inner aspect-[4/5]">
                <Image
                  src="/images/products/imperial-kundan-mala.png"
                  alt="jhumK statement necklace"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              </div>
            </div>
          </Reveal>

          <Reveal delay={120} className="lg:col-span-6">
            <SectionHeading
              eyebrow="About jhumK"
              title="Designed for every occasion"
              align="left"
              className="max-w-lg mb-8"
            />
            <div className="space-y-5 text-on-surface-variant">
              <p className="text-body-lg">
                jhumK is a jewellery brand focused on statement pieces that feel elegant and
                distinctive — from necklaces and earrings to bracelets and rings.
              </p>
              <p>
                Browse the collection to find pieces that complement celebrations, everyday
                styling, and moments that call for a little more presence.
              </p>
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
