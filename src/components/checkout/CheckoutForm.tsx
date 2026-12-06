"use client";

import { useId, useRef, useState } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { LuxuryButton } from "@/components/ui/LuxuryButton";
import { clearCart, useCart } from "@/lib/cart/store";

const inputClass =
  "w-full bg-transparent border-b border-outline-variant py-3.5 text-on-surface placeholder:text-on-surface-variant/50 focus:border-primary focus:outline-none transition-colors duration-200 disabled:opacity-60";

export function CheckoutForm() {
  const { items, hydrated } = useCart();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const idempotencyRef = useRef<string | null>(null);
  const formId = useId();

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;
    setError(null);

    if (!hydrated) {
      setError("Cart is still loading. Please try again.");
      return;
    }
    if (items.length === 0) {
      setError("Your bag is empty. Add a piece before paying.");
      return;
    }

    const form = e.currentTarget;
    const data = new FormData(form);

    if (!idempotencyRef.current) {
      idempotencyRef.current =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `ck-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    }

    const payload = {
      idempotencyKey: idempotencyRef.current,
      customer: {
        firstName: String(data.get("first-name") ?? ""),
        lastName: String(data.get("last-name") ?? ""),
        email: String(data.get("email") ?? ""),
        phone: String(data.get("phone") ?? ""),
        addressLine1: String(data.get("address") ?? ""),
        addressLine2: String(data.get("address-2") ?? "") || undefined,
        city: String(data.get("city") ?? ""),
        postcode: String(data.get("postcode") ?? ""),
        country: String(data.get("country") ?? "Pakistan"),
      },
      items: items.map((i) => ({
        productId: i.productId,
        quantity: i.quantity,
      })),
    };

    setSubmitting(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        checkoutUrl?: string;
        alreadyPaid?: boolean;
        error?: string;
        orderNumber?: string;
      };

      if (!res.ok) {
        throw new Error(json.error ?? "Checkout failed");
      }

      if (json.alreadyPaid) {
        clearCart();
        window.location.href = `/checkout/success?order=${encodeURIComponent(json.orderNumber ?? "")}`;
        return;
      }

      if (!json.checkoutUrl) {
        throw new Error("No checkout URL returned");
      }

      // Keep cart until success so cancel can resume; clear on success page
      window.location.href = json.checkoutUrl;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed");
      setSubmitting(false);
    }
  }

  return (
    <section>
      <p className="font-label-md text-antique-gold mb-3">Delivery</p>
      <h1 className="font-headline-lg mb-10">Delivery details</h1>
      <form className="space-y-10" onSubmit={onSubmit} id={formId}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <Field label="First name" placeholder="First name" id="first-name" required disabled={submitting} />
          <Field label="Last name" placeholder="Last name" id="last-name" required disabled={submitting} />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <Field
            label="Email"
            placeholder="you@example.com"
            id="email"
            type="email"
            required
            disabled={submitting}
          />
          <Field
            label="Phone"
            placeholder="+92 300 0000000"
            id="phone"
            type="tel"
            required
            disabled={submitting}
          />
        </div>
        <Field label="Address" placeholder="Street address" id="address" required disabled={submitting} />
        <Field
          label="Apartment, suite (optional)"
          placeholder="Floor, suite"
          id="address-2"
          disabled={submitting}
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <Field label="City" placeholder="City" id="city" required disabled={submitting} />
          <Field label="Postcode" placeholder="Postcode" id="postcode" required disabled={submitting} />
          <div>
            <label htmlFor="country" className="block font-label-md text-[10px] text-on-surface-variant mb-3">
              Country
            </label>
            <select
              id="country"
              name="country"
              className={inputClass}
              defaultValue="Pakistan"
              disabled={submitting}
              required
            >
              <option>Pakistan</option>
              <option>United Kingdom</option>
              <option>United States</option>
              <option>United Arab Emirates</option>
            </select>
          </div>
        </div>

        <div className="royal-line my-4" />

        <div>
          <p className="font-label-md text-antique-gold mb-3">Payment</p>
          <h2 className="font-headline-md mb-4">Payment</h2>
          <p className="text-sm text-on-surface-variant mb-8 leading-relaxed">
            You will complete payment securely on Safepay Hosted Checkout (sandbox).
          </p>
          {error && (
            <p className="text-sm text-primary mb-6" role="alert">
              {error}
            </p>
          )}
          <LuxuryButton
            type="submit"
            variant="primary"
            className="gap-3 w-full md:w-auto"
            disabled={submitting || !hydrated || items.length === 0}
          >
            {submitting ? "Redirecting…" : "Pay Now"}
            <MaterialIcon name="arrow_forward" className="text-[18px]" />
          </LuxuryButton>
        </div>
      </form>
    </section>
  );
}

function Field({
  label,
  placeholder,
  id,
  type = "text",
  required,
  disabled,
}: {
  label: string;
  placeholder: string;
  id: string;
  type?: string;
  required?: boolean;
  disabled?: boolean;
}) {
  return (
    <div>
      <label htmlFor={id} className="block font-label-md text-[10px] text-on-surface-variant mb-3">
        {label}
      </label>
      <input
        type={type}
        id={id}
        name={id}
        placeholder={placeholder}
        className={inputClass}
        required={required}
        disabled={disabled}
        autoComplete={
          id === "email"
            ? "email"
            : id === "phone"
              ? "tel"
              : id === "first-name"
                ? "given-name"
                : id === "last-name"
                  ? "family-name"
                  : id === "address"
                    ? "street-address"
                    : id === "city"
                      ? "address-level2"
                      : id === "postcode"
                        ? "postal-code"
                        : undefined
        }
      />
    </div>
  );
}
