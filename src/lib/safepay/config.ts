const SANDBOX_HOST = "https://sandbox.api.getsafepay.com";

export type SafepayConfig = {
  env: "sandbox";
  apiUrl: string;
  /** Public merchant API key — passed as merchant_api_key */
  apiKey: string;
  /** Secret key — SDK auth / X-SFPY-MERCHANT-SECRET */
  secretKey: string;
  webhookSecret: string;
  siteUrl: string;
  /** Host value for @sfpy/node-core (hostname without protocol) */
  sdkHost: string;
};

function requireEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function normalizeApiUrl(url: string): string {
  return url.replace(/\/$/, "");
}

/** @sfpy/node-core expects host as a full origin, e.g. https://sandbox.api.getsafepay.com */
function toSdkHost(apiUrl: string): string {
  try {
    const parsed = new URL(apiUrl.includes("://") ? apiUrl : `https://${apiUrl}`);
    return `${parsed.protocol}//${parsed.host}`;
  } catch {
    throw new Error("SAFEPAY_API_URL is invalid");
  }
}


/** Validates sandbox-only Safepay configuration. Throws if misconfigured. */
export function getSafepayConfig(): SafepayConfig {
  const env = requireEnv("SAFEPAY_ENV").toLowerCase();
  if (env !== "sandbox") {
    throw new Error('SAFEPAY_ENV must be "sandbox" for this integration');
  }

  const apiUrl = normalizeApiUrl(requireEnv("SAFEPAY_API_URL"));
  if (apiUrl !== SANDBOX_HOST) {
    throw new Error(`SAFEPAY_API_URL must be exactly ${SANDBOX_HOST}`);
  }

  return {
    env: "sandbox",
    apiUrl,
    apiKey: requireEnv("SAFEPAY_API_KEY"),
    secretKey: requireEnv("SAFEPAY_SECRET_KEY"),
    webhookSecret: requireEnv("SAFEPAY_WEBHOOK_SECRET"),
    siteUrl: normalizeApiUrl(requireEnv("NEXT_PUBLIC_SITE_URL")),
    sdkHost: toSdkHost(apiUrl),
  };
}

export function pkrToPaisa(amountPkr: number): number {
  return Math.round(Number(amountPkr) * 100);
}
