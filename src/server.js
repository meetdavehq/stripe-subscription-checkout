import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { config } from "./config.js";
import { StripeClient } from "./stripe.js";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

function json(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
  });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host}`);

  if (req.method === "GET" && url.pathname === "/") {
    const html = fs.readFileSync(path.join(root, "public", "index.html"), "utf8");
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(html);
    return;
  }

  if (req.method === "GET" && url.pathname === "/success") {
    const sessionId = url.searchParams.get("session_id");
    let detail = { dry_run: config.dryRun, session_id: sessionId };
    if (!config.dryRun && sessionId && config.secretKey) {
      try {
        const stripe = new StripeClient(config.secretKey);
        detail.session = await stripe.retrieveSession(sessionId);
      } catch (e) {
        detail.error = e instanceof Error ? e.message : String(e);
      }
    }
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(`<!DOCTYPE html><html><body style="font-family:system-ui;padding:2rem">
      <h1>Subscription checkout complete</h1>
      <p>Wire webhooks to activate the tenant in your DB.</p>
      <pre>${JSON.stringify(detail, null, 2)}</pre>
      <p><a href="/">Back</a> · <a href="https://meetdave.space">meetdave.space</a></p>
    </body></html>`);
    return;
  }

  if (req.method === "GET" && url.pathname === "/cancel") {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(`<!DOCTYPE html><html><body style="font-family:system-ui;padding:2rem">
      <h1>Checkout canceled</h1><p><a href="/">Try again</a></p></body></html>`);
    return;
  }

  if (req.method === "POST" && url.pathname === "/create-checkout-session") {
    try {
      const raw = await readBody(req);
      const body = raw ? JSON.parse(raw) : {};
      const email = body.email || "customer@example.com";

      if (config.dryRun || !config.secretKey || config.secretKey.startsWith("sk_test_xxx")) {
        json(res, 200, {
          dry_run: true,
          url: `${config.appUrl}/success?session_id=cs_test_dry_run`,
          message:
            "DRY_RUN=true — set STRIPE_SECRET_KEY + STRIPE_PRICE_ID and DRY_RUN=false for live Checkout",
        });
        return;
      }

      const stripe = new StripeClient(config.secretKey);
      const session = await stripe.createSubscriptionCheckout({
        priceId: config.priceId || body.priceId,
        customerEmail: email,
        successUrl: `${config.appUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
        cancelUrl: `${config.appUrl}/cancel`,
        trialPeriodDays: body.trial_days ? Number(body.trial_days) : undefined,
        metadata: { source: "stripe-subscription-checkout", app: "build100" },
      });

      json(res, 200, { dry_run: false, id: session.id, url: session.url });
    } catch (e) {
      json(res, 400, { error: e instanceof Error ? e.message : String(e) });
    }
    return;
  }

  json(res, 404, { error: "Not found" });
});

server.listen(config.port, () => {
  console.log(`stripe-subscription-checkout http://127.0.0.1:${config.port}`);
  console.log(`dry_run=${config.dryRun}  (SaaS subscription Checkout)`);
});
