import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  validateReporterPayment,
  validateWebhookRefund,
  validateWebhookSucceeded,
} from "./validators.ts";

describe("validateReporterPayment", () => {
  const base = {
    data: {
      tracker: {
        token: "trk_abc",
        state: "TRACKER_ENDED",
        purchase_totals: {
          quote_amount: { currency: "PKR", amount: 150000 },
        },
      },
    },
  };

  it("accepts matching TRACKER_ENDED quote", () => {
    const r = validateReporterPayment(base, {
      tracker: "trk_abc",
      amountPaisa: 150000,
    });
    assert.equal(r.ok, true);
  });

  it("rejects non-ended state", () => {
    const payload = structuredClone(base);
    payload.data.tracker.state = "TRACKER_ACTIVE";
    const r = validateReporterPayment(payload, {
      tracker: "trk_abc",
      amountPaisa: 150000,
    });
    assert.equal(r.ok, false);
  });

  it("rejects amount mismatch", () => {
    const r = validateReporterPayment(base, {
      tracker: "trk_abc",
      amountPaisa: 100,
    });
    assert.equal(r.ok, false);
  });

  it("rejects currency mismatch", () => {
    const payload = structuredClone(base);
    payload.data.tracker.purchase_totals.quote_amount.currency = "USD";
    const r = validateReporterPayment(payload, {
      tracker: "trk_abc",
      amountPaisa: 150000,
    });
    assert.equal(r.ok, false);
  });
});

describe("validateWebhookSucceeded", () => {
  it("accepts matching webhook data", () => {
    const r = validateWebhookSucceeded(
      { tracker: "trk_abc", state: "TRACKER_ENDED", amount: 150000, currency: "PKR" },
      { tracker: "trk_abc", amountPaisa: 150000 }
    );
    assert.equal(r.ok, true);
  });

  it("rejects amount mismatch", () => {
    const r = validateWebhookSucceeded(
      { tracker: "trk_abc", amount: 1, currency: "PKR" },
      { tracker: "trk_abc", amountPaisa: 150000 }
    );
    assert.equal(r.ok, false);
  });
});

describe("validateWebhookRefund", () => {
  it("returns refund amount when valid", () => {
    const r = validateWebhookRefund(
      { tracker: "trk_abc", amount: 5000, currency: "PKR" },
      { tracker: "trk_abc" }
    );
    assert.equal(r.ok, true);
    assert.equal(r.refundAmountPaisa, 5000);
  });

  it("rejects missing amount", () => {
    const r = validateWebhookRefund({ tracker: "trk_abc" }, { tracker: "trk_abc" });
    assert.equal(r.ok, false);
  });
});
