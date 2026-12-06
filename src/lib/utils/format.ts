export function formatPrice(
  amount: number,
  currency: "PKR" | "USD" | "GBP" = "PKR"
): string {
  const locale = currency === "PKR" ? "en-PK" : currency === "GBP" ? "en-GB" : "en-US";
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function badgeLabel(badge: string): string {
  return badge
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}
