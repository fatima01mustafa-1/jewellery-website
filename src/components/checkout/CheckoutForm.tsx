"use client";

import { useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { LuxuryButton } from "@/components/ui/LuxuryButton";
import { useCart } from "@/lib/cart/store";
import { savePendingCheckout } from "@/lib/checkout/pending-session";

const inputBase =
  "w-full bg-transparent border-b py-3.5 text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none transition-colors duration-200 disabled:opacity-60";
const inputOk = "border-outline-variant focus:border-primary";
const inputErr = "border-primary focus:border-primary";

type FieldKey =
  | "first-name"
  | "last-name"
  | "email"
  | "phone"
  | "address"
  | "city"
  | "postcode"
  | "country";

type FieldErrors = Partial<Record<FieldKey, string>>;

type FormValues = {
  "first-name": string;
  "last-name": string;
  email: string;
  phone: string;
  address: string;
  "address-2": string;
  city: string;
  postcode: string;
  country: string;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[\d\s()-]{10,20}$/;

function digitCount(phone: string): number {
  return phone.replace(/\D/g, "").length;
}

function validateValues(values: FormValues): FieldErrors {
  const errors: FieldErrors = {};

  if (!values["first-name"].trim()) errors["first-name"] = "First name is required.";
  if (!values["last-name"].trim()) errors["last-name"] = "Last name is required.";

  if (!values.email.trim()) {
    errors.email = "Email is required.";
  } else if (!EMAIL_RE.test(values.email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  if (!values.phone.trim()) {
    errors.phone = "Phone number is required.";
  } else if (!PHONE_RE.test(values.phone.trim()) || digitCount(values.phone) < 10) {
    errors.phone = "Enter a valid phone number (at least 10 digits).";
  }

  if (!values.address.trim()) errors.address = "Address is required.";
  if (!values.city.trim()) errors.city = "City is required.";
  if (!values.postcode.trim()) errors.postcode = "Postcode is required.";
  if (!values.country.trim()) errors.country = "Country is required.";

  return errors;
}

export function CheckoutForm() {
  const router = useRouter();
  const { items, hydrated } = useCart();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [values, setValues] = useState<FormValues>({
    "first-name": "",
    "last-name": "",
    email: "",
    phone: "",
    address: "",
    "address-2": "",
    city: "",
    postcode: "",
    country: "Pakistan",
  });
  const idempotencyRef = useRef<string | null>(null);
  const formId = useId();

  function updateField<K extends keyof FormValues>(key: K, value: FormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
    if (key in fieldErrors) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key as FieldKey];
        return next;
      });
    }
  }

  async function onContinueToPayment(e: React.FormEvent<HTMLFormElement>) {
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

    const errors = validateValues(values);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setError("Please correct the highlighted fields.");
      const firstKey = Object.keys(errors)[0];
      document.getElementById(firstKey)?.focus();
      return;
    }

    if (!idempotencyRef.current) {
      idempotencyRef.current =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `ck-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    }

    const payload = {
      idempotencyKey: idempotencyRef.current,
      customer: {
        firstName: values["first-name"].trim(),
        lastName: values["last-name"].trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        addressLine1: values.address.trim(),
        addressLine2: values["address-2"].trim() || undefined,
        city: values.city.trim(),
        postcode: values.postcode.trim(),
        country: values.country.trim(),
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
        alreadyPaid?: boolean;
        error?: string;
        orderId?: string;
        orderNumber?: string;
        tracker?: string;
        checkoutUrl?: string;
      };

      if (!res.ok) {
        throw new Error(json.error ?? "Checkout failed");
      }

      if (json.alreadyPaid) {
        window.location.href = `/checkout/success?order=${encodeURIComponent(json.orderNumber ?? "")}`;
        return;
      }

      if (!json.tracker || !json.checkoutUrl || !json.orderId || !json.orderNumber) {
        throw new Error("Payment session incomplete");
      }

      savePendingCheckout({
        orderId: json.orderId,
        orderNumber: json.orderNumber,
        tracker: json.tracker,
        checkoutUrl: json.checkoutUrl,
        createdAt: Date.now(),
      });

      router.push("/checkout/payment");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section>
      <p className="font-label-md text-antique-gold mb-3">Delivery</p>
      <h1 className="font-headline-lg mb-10">Delivery details</h1>
      <form
        className="space-y-10"
        onSubmit={onContinueToPayment}
        id={formId}
        noValidate
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <Field
            label="First name"
            placeholder="First name"
            id="first-name"
            required
            disabled={submitting}
            value={values["first-name"]}
            error={fieldErrors["first-name"]}
            onChange={(v) => updateField("first-name", v)}
          />
          <Field
            label="Last name"
            placeholder="Last name"
            id="last-name"
            required
            disabled={submitting}
            value={values["last-name"]}
            error={fieldErrors["last-name"]}
            onChange={(v) => updateField("last-name", v)}
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <Field
            label="Email"
            placeholder="you@example.com"
            id="email"
            type="email"
            required
            disabled={submitting}
            value={values.email}
            error={fieldErrors.email}
            onChange={(v) => updateField("email", v)}
          />
          <Field
            label="Phone"
            placeholder="+92 300 0000000"
            id="phone"
            type="tel"
            required
            disabled={submitting}
            value={values.phone}
            error={fieldErrors.phone}
            onChange={(v) => updateField("phone", v)}
          />
        </div>
        <Field
          label="Address"
          placeholder="Street address"
          id="address"
          required
          disabled={submitting}
          value={values.address}
          error={fieldErrors.address}
          onChange={(v) => updateField("address", v)}
        />
        <Field
          label="Apartment, suite (optional)"
          placeholder="Floor, suite"
          id="address-2"
          disabled={submitting}
          value={values["address-2"]}
          onChange={(v) => updateField("address-2", v)}
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <Field
            label="City"
            placeholder="City"
            id="city"
            required
            disabled={submitting}
            value={values.city}
            error={fieldErrors.city}
            onChange={(v) => updateField("city", v)}
          />
          <Field
            label="Postcode"
            placeholder="Postcode"
            id="postcode"
            required
            disabled={submitting}
            value={values.postcode}
            error={fieldErrors.postcode}
            onChange={(v) => updateField("postcode", v)}
          />
          <div>
            <label
              htmlFor="country"
              className="block font-label-md text-[10px] text-on-surface-variant mb-3"
            >
              Country <span className="text-primary" aria-hidden>*</span>
            </label>
            <select
              id="country"
              name="country"
              className={`${inputBase} ${fieldErrors.country ? inputErr : inputOk}`}
              value={values.country}
              disabled={submitting}
              required
              aria-invalid={Boolean(fieldErrors.country)}
              aria-describedby={fieldErrors.country ? "country-error" : undefined}
              onChange={(e) => updateField("country", e.target.value)}
            >
              <option>Pakistan</option>
              <option>United Kingdom</option>
              <option>United States</option>
              <option>United Arab Emirates</option>
            </select>
            {fieldErrors.country && (
              <p id="country-error" className="mt-2 text-xs text-primary" role="alert">
                {fieldErrors.country}
              </p>
            )}
          </div>
        </div>

        <div className="royal-line my-4" />
        <div>
          <p className="font-label-md text-antique-gold mb-3">Next</p>
          <h2 className="font-headline-md mb-4">Payment</h2>
          <p className="text-sm text-on-surface-variant mb-8 leading-relaxed">
            Continue to review your order, then pay securely with Safepay.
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
            {submitting ? "Preparing payment…" : "Continue to payment"}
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
  value,
  error,
  onChange,
}: {
  label: string;
  placeholder: string;
  id: string;
  type?: string;
  required?: boolean;
  disabled?: boolean;
  value: string;
  error?: string;
  onChange: (value: string) => void;
}) {
  const errorId = `${id}-error`;
  return (
    <div>
      <label htmlFor={id} className="block font-label-md text-[10px] text-on-surface-variant mb-3">
        {label}
        {required ? (
          <span className="text-primary" aria-hidden>
            {" "}
            *
          </span>
        ) : null}
      </label>
      <input
        type={type}
        id={id}
        name={id}
        placeholder={placeholder}
        className={`${inputBase} ${error ? inputErr : inputOk}`}
        required={required}
        disabled={disabled}
        value={value}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        onChange={(e) => onChange(e.target.value)}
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
      {error && (
        <p id={errorId} className="mt-2 text-xs text-primary" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
