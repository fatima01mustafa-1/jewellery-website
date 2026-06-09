"use client";

import { useState, type FormEvent } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";

interface NewsletterFormProps {
  compact?: boolean;
  dark?: boolean;
}

export function NewsletterForm({ compact, dark }: NewsletterFormProps) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  const inputClass = dark
    ? "bg-transparent border-b border-inverse-on-surface/25 py-3 w-full focus:outline-none focus:border-primary-fixed text-inverse-on-surface placeholder:text-inverse-on-surface/35 transition-colors duration-200"
    : "bg-transparent border-b border-outline-variant py-3 w-full focus:outline-none focus:border-primary text-on-surface transition-colors duration-200";

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus("loading");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok) {
        setStatus("success");
        setMessage(data.message);
        setEmail("");
      } else {
        setStatus("error");
        setMessage(data.message ?? "Something went wrong.");
      }
    } catch {
      setStatus("error");
      setMessage("Unable to subscribe. Please try again.");
    }
  }

  if (compact) {
    return (
      <form onSubmit={handleSubmit} className="flex gap-3 max-w-sm">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={`flex-1 ${inputClass}`}
          placeholder="Your email"
          aria-label="Email for private list"
        />
        <button
          type="submit"
          disabled={status === "loading"}
          className="text-primary hover:text-primary-container transition-colors p-2 disabled:opacity-50"
          aria-label="Subscribe"
        >
          <MaterialIcon name="arrow_forward" />
        </button>
      </form>
    );
  }

  return (
    <div>
      <form
        onSubmit={handleSubmit}
        className={`flex flex-col sm:flex-row gap-4 sm:gap-6 ${dark ? "mt-2" : "mt-6"} max-w-md mx-auto sm:max-w-lg`}
      >
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={`flex-1 ${inputClass}`}
          placeholder="Your email"
          aria-label="Email for private list"
        />
        {dark ? (
          <button
            type="submit"
            disabled={status === "loading"}
            className="font-label-md text-primary-fixed tracking-[0.18em] hover:text-primary-fixed-dim transition-colors disabled:opacity-60 shrink-0"
          >
            {status === "loading" ? "Sending…" : "Subscribe"}
          </button>
        ) : (
          <button type="submit" disabled={status === "loading"} className="btn-primary shrink-0 disabled:opacity-60">
            {status === "loading" ? "Sending…" : "Subscribe"}
          </button>
        )}
      </form>
      {message && (
        <p
          className={`mt-4 text-sm text-center ${status === "success" ? (dark ? "text-primary-fixed" : "text-primary") : "text-tertiary"}`}
          role="status"
        >
          {message}
        </p>
      )}
    </div>
  );
}
