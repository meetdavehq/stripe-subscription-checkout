/**
 * Minimal Stripe API client for Subscription Checkout Sessions.
 * @see https://stripe.com/docs/api/checkout/sessions/create
 */

export class StripeClient {
  /**
   * @param {string} secretKey
   */
  constructor(secretKey) {
    if (!secretKey) throw new Error("STRIPE_SECRET_KEY required");
    this.secretKey = secretKey;
    this.base = "https://api.stripe.com/v1";
  }

  /**
   * Create a Checkout Session in subscription mode.
   * @param {{
   *   priceId: string,
   *   successUrl: string,
   *   cancelUrl: string,
   *   customerEmail?: string,
   *   trialPeriodDays?: number,
   *   metadata?: Record<string, string>,
   * }} opts
   */
  async createSubscriptionCheckout(opts) {
    const body = new URLSearchParams();
    body.set("mode", "subscription");
    body.set("success_url", opts.successUrl);
    body.set("cancel_url", opts.cancelUrl);
    body.set("line_items[0][price]", opts.priceId);
    body.set("line_items[0][quantity]", "1");
    if (opts.customerEmail) body.set("customer_email", opts.customerEmail);
    if (opts.trialPeriodDays) {
      body.set(
        "subscription_data[trial_period_days]",
        String(opts.trialPeriodDays)
      );
    }
    if (opts.metadata) {
      for (const [k, v] of Object.entries(opts.metadata)) {
        body.set(`metadata[${k}]`, v);
      }
    }

    const res = await fetch(`${this.base}/checkout/sessions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.secretKey}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body,
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.error?.message || `Stripe HTTP ${res.status}`);
    }
    return data;
  }

  /**
   * @param {string} sessionId
   */
  async retrieveSession(sessionId) {
    const res = await fetch(
      `${this.base}/checkout/sessions/${encodeURIComponent(sessionId)}`,
      {
        headers: { Authorization: `Bearer ${this.secretKey}` },
      }
    );
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.error?.message || `Stripe HTTP ${res.status}`);
    }
    return data;
  }
}
