import type { Metadata } from "next";
import { Suspense } from "react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Footer } from "@/components/layout/Footer";
import { CheckoutSuccessClient } from "@/components/checkout/CheckoutSuccessClient";

export const metadata: Metadata = {
  title: "Payment confirmation",
};

export default function CheckoutSuccessPage() {
  return (
    <>
      <header className="fixed top-0 w-full z-50 bg-background/92 backdrop-blur-md border-b border-outline-variant">
        <div className="flex justify-between items-center px-margin-desktop py-4 md:py-5 max-w-container-max mx-auto">
          <BrandLogo size="sm" />
          <p className="font-label-md text-[10px] text-on-surface-variant">Secure Checkout</p>
        </div>
      </header>
      <main className="pt-28 md:pt-32 pb-20 md:pb-24 px-margin-desktop max-w-container-max mx-auto">
        <Suspense
          fallback={
            <p className="text-center text-on-surface-variant text-sm">Loading…</p>
          }
        >
          <CheckoutSuccessClient />
        </Suspense>
      </main>
      <Footer variant="checkout" />
    </>
  );
}
