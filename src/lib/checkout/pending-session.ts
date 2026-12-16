export const CHECKOUT_PENDING_KEY = "jhumk_checkout_pending_v1";

export type PendingCheckoutSession = {
  orderId: string;
  orderNumber: string;
  tracker: string;
  checkoutUrl: string;
  createdAt: number;
};

export function savePendingCheckout(session: PendingCheckoutSession): void {
  if (typeof window === "undefined") return;
  window.sessionStorage.setItem(CHECKOUT_PENDING_KEY, JSON.stringify(session));
}

export function readPendingCheckout(): PendingCheckoutSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(CHECKOUT_PENDING_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PendingCheckoutSession;
    if (
      !parsed?.orderId ||
      !parsed?.orderNumber ||
      !parsed?.tracker ||
      !parsed?.checkoutUrl
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearPendingCheckout(): void {
  if (typeof window === "undefined") return;
  window.sessionStorage.removeItem(CHECKOUT_PENDING_KEY);
}
