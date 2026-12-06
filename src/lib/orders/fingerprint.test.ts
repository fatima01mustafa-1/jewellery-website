import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildRequestFingerprint } from "./fingerprint.ts";
import type { OrderCustomer, OrderLineInput } from "./types.ts";

const customer: OrderCustomer = {
  firstName: "Aisha",
  lastName: "Khan",
  email: "aisha@example.com",
  phone: "+923001234567",
  addressLine1: "12 Mall Road",
  city: "Lahore",
  postcode: "54000",
  country: "Pakistan",
};

const lines: OrderLineInput[] = [
  {
    productId: "imperial-kundan-mala",
    productSlug: "imperial-kundan-mala",
    name: "Imperial Kundan Mala",
    unitPricePkr: 2500,
    quantity: 1,
    lineTotalPkr: 2500,
  },
];

describe("buildRequestFingerprint", () => {
  it("is stable for equivalent input", () => {
    const a = buildRequestFingerprint(customer, lines);
    const b = buildRequestFingerprint(
      { ...customer, firstName: "  AISHA ", email: "AISHA@EXAMPLE.COM" },
      lines
    );
    assert.equal(a, b);
  });

  it("changes when cart changes", () => {
    const a = buildRequestFingerprint(customer, lines);
    const b = buildRequestFingerprint(customer, [
      { ...lines[0], quantity: 2, lineTotalPkr: 5000 },
    ]);
    assert.notEqual(a, b);
  });
});
