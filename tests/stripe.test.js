import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { StripeClient } from "../src/stripe.js";

describe("StripeClient", () => {
  it("requires secret", () => {
    assert.throws(() => new StripeClient(""));
  });

  it("constructs", () => {
    const c = new StripeClient("sk_test_x");
    assert.ok(c.base.includes("stripe.com"));
  });
});
