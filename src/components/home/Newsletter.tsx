import { Container } from "@/components/ui/Container";
import { NewsletterForm } from "./NewsletterForm";
import { Reveal } from "@/components/ui/Reveal";

export function Newsletter() {
  return (
    <section className="relative py-24 md:py-28 bg-dark-section text-inverse-on-surface overflow-hidden">
      <div
        className="absolute inset-0 opacity-40"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(138, 106, 36, 0.15), transparent 60%)",
        }}
        aria-hidden
      />
      <Container>
        <Reveal className="relative max-w-xl mx-auto text-center space-y-6">
          <p className="font-label-md text-primary-fixed">Private List</p>
          <h2 className="font-headline-lg text-inverse-on-surface">Join the Circle</h2>
          <div className="gold-rule mx-auto" />
          <p className="text-inverse-on-surface/70 text-sm leading-relaxed max-w-md mx-auto">
            Early access to new acquisitions, archival releases, and invitation-only private
            viewings at our Mayfair salon.
          </p>
          <NewsletterForm dark />
        </Reveal>
      </Container>
    </section>
  );
}
