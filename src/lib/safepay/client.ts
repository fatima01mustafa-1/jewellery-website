import Safepay from "@sfpy/node-core";
import { getSafepayConfig, pkrToPaisa } from "./config";

/**
 * Installed SDK: @sfpy/node-core@0.3.7
 *
 * Payment path: Express (Hosted) Checkout.
 *
 * Advanced Checkout (@sfpy/atoms) CardCapture SETUP succeeds, but every
 * PAYER_AUTH_ENROLLMENT attempt — browser passport JWT and server merchant
 * secret — returns 401 "request is not authorized to perform this action".
 * That matches Safepay rejecting enrollment for this sandbox merchant via the
 * Order API. Hosted Express remains authorized and is the documented path
 * when you do not need a fully custom PCI card form.
 *
 * Do not pass Safepay customer `user` / checkout `user_id` — Hosted then
 * switches from merchant `tbt` to a guest JWT and POSTs payments/v3 with 401.
 */

export function createSafepayClient() {
  const config = getSafepayConfig();
  return new Safepay(config.secretKey, {
    authType: "secret",
    host: config.sdkHost,
  });
}

export type CreateCheckoutSessionInput = {
  amountPkr: number;
  orderId: string;
  orderNumber: string;
};

export type CheckoutSessionResult = {
  tracker: string;
  checkoutUrl: string;
};

async function createPassportToken(
  safepay: InstanceType<typeof Safepay>
): Promise<string> {
  const passportRes = await safepay.client.passport.create();
  const tbt =
    (typeof passportRes?.data === "string" && passportRes.data) ||
    (passportRes?.data?.token as string | undefined);
  if (!tbt) {
    throw new Error("Safepay passport.create did not return a token");
  }
  return tbt;
}

async function buildHostedCheckoutUrl(
  safepay: InstanceType<typeof Safepay>,
  tracker: string
): Promise<string> {
  const config = getSafepayConfig();
  const tbt = await createPassportToken(safepay);
  return safepay.checkout.createCheckoutUrl({
    env: "sandbox",
    tbt,
    tracker,
    source: "hosted",
    redirect_url: `${config.siteUrl}/checkout/success`,
    cancel_url: `${config.siteUrl}/checkout/cancel`,
  });
}

export async function createPaymentSession(
  input: CreateCheckoutSessionInput
): Promise<CheckoutSessionResult> {
  const config = getSafepayConfig();
  const safepay = createSafepayClient();
  const amountPaisa = pkrToPaisa(input.amountPkr);

  const sessionRes = await safepay.payments.session.setup({
    merchant_api_key: config.apiKey,
    intent: "CYBERSOURCE",
    mode: "payment",
    entry_mode: "raw",
    currency: "PKR",
    amount: amountPaisa,
    metadata: {
      order_id: input.orderId,
      source: "hosted",
    },
    include_fees: false,
  });

  const tracker = sessionRes?.data?.tracker?.token as string | undefined;
  if (!tracker) {
    throw new Error("Safepay session.setup did not return a tracker token");
  }

  const checkoutUrl = await buildHostedCheckoutUrl(safepay, tracker);
  return { tracker, checkoutUrl };
}

/** Reuse an existing tracker: mint a fresh passport + Hosted URL (tbt expires ~1h). */
export async function refreshPaymentCheckoutUrl(
  tracker: string
): Promise<CheckoutSessionResult> {
  const safepay = createSafepayClient();
  const checkoutUrl = await buildHostedCheckoutUrl(safepay, tracker);
  return { tracker, checkoutUrl };
}

export async function fetchReporterPayment(tracker: string): Promise<unknown> {
  const safepay = createSafepayClient();
  return safepay.reporter.payments.fetch(tracker);
}
