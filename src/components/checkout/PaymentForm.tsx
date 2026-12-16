"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LuxuryButton } from "@/components/ui/LuxuryButton";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import {
  clearPendingCheckout,
  readPendingCheckout,
  type PendingCheckoutSession,
} from "@/lib/checkout/pending-session";

export function PaymentForm() {
  const [session, setSession] = useState<PendingCheckoutSession | null>(null);
  const [ready, setReady] = useState(false);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    setSession(readPendingCheckout());
    setReady(true);
  }, []);

  if (!ready) {
    return (
      <section>
        <p className="font-label-md text-antique-gold mb-3">Payment</p>
        <h1 className="font-headline-lg mb-6">Card payment</h1>
        <p className="text-sm text-on-surface-variant">Loading…</p>
      </section>
    );
  }

  if (!session) {
    return (
      <section>
        <p className="font-label-md text-antique-gold mb-3">Payment</p>
        <h1 className="font-headline-lg mb-4">Payment session missing</h1>
        <p className="text-sm text-on-surface-variant mb-8 leading-relaxed">
          Start from delivery details so we can create a secure payment session.
        </p>
        <Link
          href="/checkout"
          className="font-label-md text-[11px] text-primary underline-offset-4 hover:underline"
        >
          Back to delivery
        </Link>
      </section>
    );
  }

  return (
    <section>
      <p className="font-label-md text-antique-gold mb-3">Payment</p>
      <h1 className="font-headline-lg mb-2">Card payment</h1>
      <p className="text-sm text-on-surface-variant mb-8 leading-relaxed">
        Order {session.orderNumber}. Pay securely with Safepay — card details are
        entered on their checkout, not on jhumK.
      </p>

      <div className="rounded-xl border border-outline-variant/70 bg-surface overflow-hidden">
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-outline-variant/50">
          <div className="flex items-center gap-3 min-w-0">
            <MaterialIcon name="credit_card" className="text-[22px] text-primary" />
            <div className="min-w-0">
              <p className="font-label-md text-[11px] text-on-surface">Card</p>
              <p className="text-[10px] text-on-surface-variant mt-0.5">
                Visa · Mastercard · Amex
              </p>
            </div>
          </div>
          <MaterialIcon name="lock" className="text-[18px] text-antique-gold" />
        </div>

        <div className="px-5 py-6 space-y-5">
          <p className="text-sm text-on-surface-variant leading-relaxed">
            You will enter your card on Safepay’s secure page. No Safepay account
            login is required for guest checkout.
          </p>
          <LuxuryButton
            type="button"
            variant="primary"
            className="gap-3 w-full"
            disabled={paying}
            onClick={() => {
              setPaying(true);
              clearPendingCheckout();
              window.location.href = session.checkoutUrl;
            }}
          >
            {paying ? "Redirecting…" : "Pay with Safepay"}
            <MaterialIcon name="lock" className="text-[18px]" />
          </LuxuryButton>
        </div>
      </div>

      <p className="mt-8">
        <Link
          href="/checkout"
          className="font-label-md text-[11px] text-on-surface-variant underline-offset-4 hover:underline hover:text-primary"
        >
          Back to delivery
        </Link>
      </p>
    </section>
  );
}
