import Image from "next/image";
import { LuxuryButton } from "@/components/ui/LuxuryButton";

export function Hero() {
  return (
    <header className="relative min-h-[88vh] md:min-h-[92vh] flex items-center overflow-hidden pt-24 md:pt-28">
      <div className="absolute inset-0 silk-texture pointer-events-none z-[1]" />

      <div className="relative z-10 px-margin-desktop max-w-container-max mx-auto w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div className="lg:col-span-5 space-y-7 md:space-y-8">
            <p className="font-label-md text-antique-gold animate-fade-in">jhumK</p>

            <h1 className="font-display-lg text-display-xl md:text-display-lg text-on-surface tracking-tight animate-fade-in-delay">
              jhum<span className="text-primary">K</span>
            </h1>

            <p className="font-display-lg text-headline-md md:text-headline-lg text-on-surface/90 animate-fade-in-delay">
              Jewellery That Makes a Statement
            </p>

            <p className="text-body-lg text-on-surface-variant max-w-md animate-fade-in-delay-2">
              Discover distinctive jewellery pieces designed to bring elegance, character and
              timeless beauty to every occasion.
            </p>

            <div className="pt-2 animate-fade-in-delay-3">
              <LuxuryButton href="/collections" variant="primary">
                Shop Collection
              </LuxuryButton>
            </div>
          </div>

          <div className="lg:col-span-7 relative animate-fade-in-delay-2">
            <div className="archival-frame lustre-shadow">
              <div className="archival-frame-inner aspect-[5/6] md:aspect-[4/5]">
                <Image
                  src="/images/hero/heritage-polki-mala.png"
                  alt="jhumK statement jewellery set"
                  fill
                  priority
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 55vw"
                />
                <div className="absolute inset-0 bg-gradient-to-tr from-on-surface/20 via-transparent to-transparent" />
                <div className="absolute inset-0 ring-1 ring-inset ring-on-surface/5" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
