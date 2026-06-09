import Image from "next/image";
import { LuxuryButton } from "@/components/ui/LuxuryButton";

export function Hero() {
  return (
    <header className="relative min-h-[92vh] flex items-center overflow-hidden pt-24 md:pt-28">
      <div className="absolute inset-0 silk-texture pointer-events-none z-[1]" />

      <div className="relative z-10 px-margin-desktop max-w-container-max mx-auto w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div className="lg:col-span-5 space-y-8">
            <div className="flex items-center gap-4 animate-fade-in">
              <span className="gold-rule shrink-0" />
              <p className="font-label-md text-antique-gold">Est. 1924 · Mayfair</p>
            </div>

            <h1 className="font-display-lg text-display-xl md:text-display-lg text-on-surface animate-fade-in-delay">
              Royal Heritage
              <span className="block italic font-normal text-primary mt-2">Jewellery</span>
            </h1>

            <p className="text-body-lg text-on-surface-variant max-w-md animate-fade-in-delay-2">
              Curated heirloom pieces of rare provenance — each with documented origin, royal
              craftsmanship, and the quiet elegance of a private Mayfair atelier.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 pt-2 animate-fade-in-delay-3">
              <LuxuryButton href="/collections" variant="primary">
                View the Collection
              </LuxuryButton>
              <LuxuryButton href="#heritage" variant="outline">
                Explore Our Heritage
              </LuxuryButton>
            </div>
          </div>

          <div className="lg:col-span-7 relative animate-fade-in-delay-2">
            <div className="archival-frame lustre-shadow">
              <div className="archival-frame-inner aspect-[5/6] md:aspect-[4/5]">
                <Image
                  src="/images/hero/heritage-polki-mala.png"
                  alt="Heritage Lustre antique polki mala necklace"
                  fill
                  priority
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 55vw"
                />
                <div className="absolute inset-0 bg-gradient-to-tr from-on-surface/30 via-transparent to-transparent" />
                <div className="absolute inset-0 ring-1 ring-inset ring-on-surface/5" />
              </div>
            </div>
            <div
              className="hidden md:block absolute -bottom-6 -left-6 w-32 h-32 border border-outline-variant/50 bg-surface/80 backdrop-blur-sm p-4"
              aria-hidden
            >
              <p className="font-label-md text-[9px] text-antique-gold leading-relaxed">
                Archival
                <br />
                Selection
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
