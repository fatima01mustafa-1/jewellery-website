import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { describe, it } from "node:test";
import {
  parseSafepayWebhookEvent,
  verifySafepayWebhookSignature,
} from "./webhook.ts";

describe("verifySafepayWebhookSignature", () => {
  const secret = "whsec_test_secret";
  const body = '{"token":"evt_1","type":"payment.succeeded","data":{}}';

  it("accepts valid hex HMAC-SHA512", () => {
    const sig = createHmac("sha512", secret).update(body).digest("hex");
    assert.equal(verifySafepayWebhookSignature(body, sig, secret), true);
  });

  it("accepts sha512= prefix", () => {
    const sig = createHmac("sha512", secret).update(body).digest("hex");
    assert.equal(verifySafepayWebhookSignature(body, `sha512=${sig}`, secret), true);
  });

  it("rejects invalid signature", () => {
    assert.equal(verifySafepayWebhookSignature(body, "deadbeef", secret), false);
  });

  it("rejects missing signature", () => {
    assert.equal(verifySafepayWebhookSignature(body, null, secret), false);
  });
});

describe("parseSafepayWebhookEvent", () => {
  it("parses v2-style payload", () => {
    const raw = JSON.stringify({
      token: "evt_abc",
      type: "payment.succeeded",
      version: "2.0.0",
      data: { tracker: "trk_1", amount: 100, currency: "PKR" },
    });
    const event = parseSafepayWebhookEvent(raw);
    assert.ok(event);
    assert.equal(event?.token, "evt_abc");
    assert.equal(event?.type, "payment.succeeded");
    assert.equal(event?.version, "2.0.0");
  });

  it("returns null for invalid JSON", () => {
    assert.equal(parseSafepayWebhookEvent("{"), null);
  });
});
