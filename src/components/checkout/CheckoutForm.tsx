"use client";

import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { LuxuryButton } from "@/components/ui/LuxuryButton";

const inputClass =
  "w-full bg-transparent border-b border-outline-variant py-3.5 text-on-surface placeholder:text-on-surface-variant/50 focus:border-primary focus:outline-none transition-colors duration-200";

export function CheckoutForm() {
  return (
    <section>
      <p className="font-label-md text-antique-gold mb-3">Delivery</p>
      <h1 className="font-headline-lg mb-10">Where shall we send your piece?</h1>
      <form className="space-y-10" onSubmit={(e) => e.preventDefault()}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <Field label="First name" placeholder="First name" id="first-name" />
          <Field label="Last name" placeholder="Last name" id="last-name" />
        </div>
        <Field label="Address" placeholder="Street address" id="address" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <Field label="City" placeholder="City" id="city" />
          <Field label="Postcode" placeholder="Postcode" id="postcode" />
          <div>
            <label htmlFor="country" className="block font-label-md text-[10px] text-on-surface-variant mb-3">
              Country
            </label>
            <select id="country" className={inputClass}>
              <option>United Kingdom</option>
              <option>United States</option>
              <option>France</option>
            </select>
          </div>
        </div>

        <div className="royal-line my-4" />

        <div>
          <p className="font-label-md text-antique-gold mb-3">Payment</p>
          <h2 className="font-headline-md mb-4">Secure payment</h2>
          <p className="text-sm text-on-surface-variant mb-4 leading-relaxed">
            Payment is completed securely in the next step.
          </p>
          <p className="text-sm text-on-surface-variant mb-8">
            Complimentary insured delivery on all orders.
          </p>
          <LuxuryButton type="button" variant="primary" className="gap-3 w-full md:w-auto">
            Continue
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
}: {
  label: string;
  placeholder: string;
  id: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="block font-label-md text-[10px] text-on-surface-variant mb-3">
        {label}
      </label>
      <input type="text" id={id} name={id} placeholder={placeholder} className={inputClass} />
    </div>
  );
}
