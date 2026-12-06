import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";

export function PromoSection() {
  return (
    <section className="py-16 md:py-24 bg-background">
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <Reveal className="space-y-6 max-w-lg">
            <h2 className="font-display-lg text-headline-lg md:text-[2.75rem] text-on-surface leading-tight">
              Jewellery for every occasion
            </h2>
            <p className="text-on-surface-variant text-body-md leading-relaxed">
              From bridal sets to festive chandbalis — explore statement pieces from the jhumK
              collection.
            </p>
            <Link href="/collections?collection=bridal" className="btn-primary inline-flex">
              Shop Bridal
            </Link>
          </Reveal>

          <Reveal delay={100} className="grid grid-cols-2 gap-4 md:gap-5">
            <div className="relative aspect-[3/4] overflow-hidden bg-surface-container-low mt-8 md:mt-12">
              <Image
                src="/images/products/jade-peacock-chandbalis.png"
                alt="Jade peacock chandbali earrings"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 50vw, 25vw"
              />
            </div>
            <div className="relative aspect-[3/4] overflow-hidden bg-surface-container-low">
              <Image
                src="/images/products/imperial-kundan-mala.png"
                alt="Imperial kundan mala necklace"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 50vw, 25vw"
              />
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
