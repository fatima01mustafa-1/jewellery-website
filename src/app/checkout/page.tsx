import type { Metadata } from "next";
import Link from "next/link";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";
import { OrderSummary } from "@/components/checkout/OrderSummary";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "Checkout",
};

export default function CheckoutPage() {
  return (
    <>
      <header className="fixed top-0 w-full z-50 bg-background/92 backdrop-blur-md border-b border-outline-variant">
        <div className="flex justify-between items-center px-margin-desktop py-4 md:py-5 max-w-container-max mx-auto">
          <Link href="/" className="font-display-lg text-headline-md">
            <span className="italic text-primary">Heritage</span> Lustre
          </Link>
          <p className="font-label-md text-[10px] text-on-surface-variant">Secure Checkout</p>
        </div>
      </header>
      <main className="pt-28 md:pt-32 pb-20 md:pb-24 px-margin-desktop max-w-container-max mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-20">
          <div className="lg:col-span-7">
            <CheckoutForm />
          </div>
          <div className="lg:col-span-5">
            <OrderSummary />
          </div>
        </div>
      </main>
      <Footer variant="checkout" />
    </>
  );
}
