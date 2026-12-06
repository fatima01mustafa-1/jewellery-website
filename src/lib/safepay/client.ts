import Safepay from "@sfpy/node-core";
import { getSafepayConfig, pkrToPaisa } from "./config";

/**
 * Installed SDK: @sfpy/node-core@0.3.7
 *
 * Method mapping (docs name → installed SDK):
 * - payments.session.setup → safepay.payments.session.setup
 * - auth.passport.create → safepay.client.passport.create
 * - checkouts.payment.create → safepay.checkout.createCheckoutUrl ({ env, tbt, tracker, source })
 * - reporter.payments.fetch → safepay.reporter.payments.fetch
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
  customer?: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    country?: string;
  };
};

export type CheckoutSessionResult = {
  tracker: string;
  checkoutUrl: string;
};

export async function createHostedCheckoutSession(
  input: CreateCheckoutSessionInput
): Promise<CheckoutSessionResult> {
  const config = getSafepayConfig();
  const safepay = createSafepayClient();
  const amountPaisa = pkrToPaisa(input.amountPkr);

  let userToken: string | undefined;
  if (input.customer) {
    try {
      const customerRes = await safepay.customers.object.create({
        first_name: input.customer.firstName,
        last_name: input.customer.lastName,
        email: input.customer.email,
        phone_number: input.customer.phone,
        country: input.customer.country ?? "PK",
        is_guest: true,
      });
      userToken = customerRes?.data?.token as string | undefined;
    } catch {
      // Prefill is optional — continue without customer token
      userToken = undefined;
    }
  }

  // Official Express Checkout docs / SDK examples only demonstrate metadata.order_id.
  // Sending order_number causes: {"error":"unsupported meta key order_number"}
  const sessionRes = await safepay.payments.session.setup({
    merchant_api_key: config.apiKey,
    intent: "CYBERSOURCE",
    mode: "payment",
    entry_mode: "raw",
    currency: "PKR",
    amount: amountPaisa,
    metadata: {
      order_id: input.orderId,
    },
    include_fees: false,
    ...(userToken ? { user: userToken } : {}),
  });

  const tracker = sessionRes?.data?.tracker?.token as string | undefined;
  if (!tracker) {
    throw new Error("Safepay session.setup did not return a tracker token");
  }

  const checkoutUrl = await buildCheckoutUrl(safepay, tracker, userToken);
  return { tracker, checkoutUrl };
}

/** Reuse an existing tracker: mint a new passport and checkout URL (token expiry). */
export async function refreshHostedCheckoutUrl(
  tracker: string,
  userToken?: string
): Promise<string> {
  const safepay = createSafepayClient();
  return buildCheckoutUrl(safepay, tracker, userToken);
}

async function buildCheckoutUrl(
  safepay: InstanceType<typeof Safepay>,
  tracker: string,
  userToken?: string
): Promise<string> {
  const config = getSafepayConfig();
  const passportRes = await safepay.client.passport.create();
  const tbt =
    (typeof passportRes?.data === "string" && passportRes.data) ||
    (passportRes?.data?.token as string | undefined);

  if (!tbt) {
    throw new Error("Safepay passport.create did not return a token");
  }

  return safepay.checkout.createCheckoutUrl({
    env: "sandbox",
    tbt,
    tracker,
    source: "hosted",
    ...(userToken ? { user_id: userToken } : {}),
    redirect_url: `${config.siteUrl}/checkout/success`,
    cancel_url: `${config.siteUrl}/checkout/cancel`,
  });
}

export async function fetchReporterPayment(tracker: string): Promise<unknown> {
  const safepay = createSafepayClient();
  return safepay.reporter.payments.fetch(tracker);
}
