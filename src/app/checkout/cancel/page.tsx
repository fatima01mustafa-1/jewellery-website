import type { Metadata } from "next";
import Link from "next/link";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Footer } from "@/components/layout/Footer";
import { LuxuryButton } from "@/components/ui/LuxuryButton";

export const metadata: Metadata = {
  title: "Payment cancelled",
};

export default function CheckoutCancelPage() {
  return (
    <>
      <header className="fixed top-0 w-full z-50 bg-background/92 backdrop-blur-md border-b border-outline-variant">
        <div className="flex justify-between items-center px-margin-desktop py-4 md:py-5 max-w-container-max mx-auto">
          <BrandLogo size="sm" />
          <p className="font-label-md text-[10px] text-on-surface-variant">Secure Checkout</p>
        </div>
      </header>
      <main className="pt-28 md:pt-32 pb-20 md:pb-24 px-margin-desktop max-w-container-max mx-auto">
        <div className="max-w-xl mx-auto text-center py-8">
          <p className="font-label-md text-antique-gold mb-3">Payment</p>
          <h1 className="font-headline-lg mb-4">Payment cancelled</h1>
          <p className="text-on-surface-variant text-sm mb-10 leading-relaxed">
            No charge was completed. Your bag is still available — you can resume checkout
            whenever you are ready.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <LuxuryButton href="/checkout" variant="primary">
              Return to checkout
            </LuxuryButton>
            <LuxuryButton href="/collections" variant="outline">
              Continue browsing
            </LuxuryButton>
          </div>
          <p className="mt-8 text-xs text-on-surface-variant">
            Need help?{" "}
            <Link href="/" className="text-primary underline-offset-4 hover:underline">
              Back to home
            </Link>
          </p>
        </div>
      </main>
      <Footer variant="checkout" />
    </>
  );
}
