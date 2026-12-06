import { createHmac, timingSafeEqual } from "crypto";

/**
 * Verify Safepay webhook HMAC-SHA512 over the raw request body.
 * @sfpy/node-core@0.3.7 does not ship webhook verification — implemented manually.
 *
 * Header: X-SFPY-SIGNATURE (case-insensitive).
 * Digest compared as hex (also accepts base64 encodings of the same HMAC).
 */
export function verifySafepayWebhookSignature(
  rawBody: Buffer | string,
  signatureHeader: string | null | undefined,
  webhookSecret: string
): boolean {
  if (!signatureHeader || !webhookSecret) return false;

  const body = typeof rawBody === "string" ? Buffer.from(rawBody, "utf8") : rawBody;
  const provided = signatureHeader.trim().replace(/^sha512=/i, "");

  const hexDigest = createHmac("sha512", webhookSecret).update(body).digest("hex");
  const b64Digest = createHmac("sha512", webhookSecret).update(body).digest("base64");

  // Some dashboards store the secret base64-encoded
  let hexFromDecodedSecret: string | null = null;
  try {
    const decoded = Buffer.from(webhookSecret, "base64");
    if (decoded.length > 0) {
      hexFromDecodedSecret = createHmac("sha512", decoded).update(body).digest("hex");
    }
  } catch {
    hexFromDecodedSecret = null;
  }

  return (
    safeEqual(provided, hexDigest) ||
    safeEqual(provided, b64Digest) ||
    (hexFromDecodedSecret ? safeEqual(provided, hexFromDecodedSecret) : false)
  );
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export type SafepayWebhookEvent = {
  token: string;
  type: string;
  version?: string;
  data: Record<string, unknown>;
  raw: unknown;
};

/** Parse webhook JSON after signature verification. */
export function parseSafepayWebhookEvent(rawBody: string): SafepayWebhookEvent | null {
  try {
    const json = JSON.parse(rawBody) as Record<string, unknown>;
    const token =
      (typeof json.token === "string" && json.token) ||
      (typeof json.id === "string" && json.id) ||
      null;
    const type =
      (typeof json.type === "string" && json.type) ||
      (typeof json.event_type === "string" && json.event_type) ||
      null;
    if (!token || !type) return null;

    const data =
      json.data && typeof json.data === "object"
        ? (json.data as Record<string, unknown>)
        : {};

    const version =
      (typeof json.version === "string" && json.version) ||
      (typeof json.api_version === "string" && json.api_version) ||
      "2.0.0";

    return { token, type, version, data, raw: json };
  } catch {
    return null;
  }
}
