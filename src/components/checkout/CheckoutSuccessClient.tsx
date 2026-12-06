"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { LuxuryButton } from "@/components/ui/LuxuryButton";
import { clearCart } from "@/lib/cart/store";
import { formatPrice } from "@/lib/utils/format";

type VerifyState =
  | { status: "loading" }
  | {
      status: "paid";
      orderNumber: string;
      amountPkr: number;
    }
  | {
      status: "pending";
      orderNumber?: string;
      reason?: string;
    }
  | { status: "error"; message: string };

export function CheckoutSuccessClient() {
  const params = useSearchParams();
  const tracker = params.get("tracker") ?? params.get("tracker_token");
  const orderParam = params.get("order");
  const [state, setState] = useState<VerifyState>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;
    let attempts = 0;
    let timer: number | undefined;

    async function verifyOnce() {
      if (!tracker) {
        if (orderParam) {
          setState({ status: "pending", orderNumber: orderParam });
        } else {
          setState({
            status: "error",
            message:
              "Missing payment tracker. If you completed payment, check your email or try again from checkout.",
          });
        }
        return;
      }

      try {
        const res = await fetch(
          `/api/checkout/verify?tracker=${encodeURIComponent(tracker)}`
        );
        const json = (await res.json()) as {
          verified?: boolean;
          paymentStatus?: string;
          orderNumber?: string;
          amountPkr?: number;
          reason?: string;
          error?: string;
        };

        if (cancelled) return;

        if (!res.ok) {
          setState({
            status: "error",
            message: json.error ?? "Could not verify payment",
          });
          return;
        }

        if (json.verified && json.paymentStatus === "paid") {
          clearCart();
          setState({
            status: "paid",
            orderNumber: json.orderNumber ?? "",
            amountPkr: Number(json.amountPkr ?? 0),
          });
          return;
        }

        setState({
          status: "pending",
          orderNumber: json.orderNumber,
          reason: json.reason,
        });

        attempts += 1;
        if (attempts < 8) {
          timer = window.setTimeout(verifyOnce, 2500);
        }
      } catch {
        if (!cancelled) {
          setState({ status: "error", message: "Verification request failed" });
        }
      }
    }

    verifyOnce();
    return () => {
      cancelled = true;
      if (timer) window.clearTimeout(timer);
    };
  }, [tracker, orderParam]);

  return (
    <div className="max-w-xl mx-auto text-center py-8">
      {state.status === "loading" && (
        <>
          <p className="font-label-md text-antique-gold mb-3">Payment</p>
          <h1 className="font-headline-lg mb-4">Confirming your payment</h1>
          <p className="text-on-surface-variant text-sm">
            Please wait while we verify your Safepay payment…
          </p>
        </>
      )}

      {state.status === "paid" && (
        <>
          <p className="font-label-md text-antique-gold mb-3">Thank you</p>
          <h1 className="font-headline-lg mb-4">Payment confirmed</h1>
          <p className="text-on-surface-variant text-sm mb-2">
            Order <span className="text-on-surface">{state.orderNumber}</span>
          </p>
          <p className="font-display-lg text-primary text-xl mb-10">
            {formatPrice(state.amountPkr, "PKR")}
          </p>
          <LuxuryButton href="/collections" variant="primary">
            Continue shopping
          </LuxuryButton>
        </>
      )}

      {state.status === "pending" && (
        <>
          <p className="font-label-md text-antique-gold mb-3">Payment</p>
          <h1 className="font-headline-lg mb-4">Payment pending</h1>
          <p className="text-on-surface-variant text-sm mb-4 leading-relaxed">
            We have not confirmed a completed payment yet
            {state.orderNumber ? ` for order ${state.orderNumber}` : ""}.
            {state.reason ? ` (${state.reason})` : ""} If you finished paying,
            confirmation may arrive shortly — refresh this page in a moment.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <LuxuryButton
              type="button"
              variant="primary"
              onClick={() => window.location.reload()}
            >
              Refresh status
            </LuxuryButton>
            <LuxuryButton href="/checkout" variant="outline">
              Return to checkout
            </LuxuryButton>
          </div>
        </>
      )}

      {state.status === "error" && (
        <>
          <p className="font-label-md text-antique-gold mb-3">Payment</p>
          <h1 className="font-headline-lg mb-4">Unable to confirm</h1>
          <p className="text-on-surface-variant text-sm mb-8">{state.message}</p>
          <Link
            href="/checkout"
            className="font-label-md text-[11px] text-primary underline-offset-4 hover:underline"
          >
            Back to checkout
          </Link>
        </>
      )}
    </div>
  );
}
