# stripe-subscription-checkout

[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![Portfolio](https://img.shields.io/badge/portfolio-meetdave.space-purple)](https://meetdave.space)
[![GitHub](https://img.shields.io/badge/GitHub-meetdavehq-181717?logo=github)](https://github.com/meetdavehq)
[![Build100](https://img.shields.io/badge/Build100-saas%2Ffinance-blue)](#)

> **SaaS billing integration:** create a **Stripe Checkout Session in `subscription` mode**, collect payment, land on success. Dry-run mode for local demos without keys.

---

## Overview

```bash
copy .env.example .env
npm start
# http://127.0.0.1:4243
```

## Problem statement

One-off PaymentIntents are not enough for SaaS. You need recurring **subscriptions** + Checkout + webhooks. This repo is the checkout half; pair with `stripe-webhook-handler` and `subscription-access-guard`.

## Features

- Subscription-mode Checkout Session API  
- Optional trial days  
- Success / cancel pages  
- `DRY_RUN=true` mock flow  
- Zero npm runtime deps  

## Installation

```bash
git clone https://github.com/meetdavehq/stripe-subscription-checkout.git
cd stripe-subscription-checkout
copy .env.example .env
node src/server.js
```

## Usage

1. Create a Product + recurring Price in Stripe Dashboard  
2. Set `STRIPE_SECRET_KEY`, `STRIPE_PRICE_ID`, `DRY_RUN=false`  
3. Open the landing page and click Subscribe  

### API

`POST /create-checkout-session`  
```json
{ "email": "founder@acme.com", "trial_days": 14 }
```

## Configuration

| Env | Description |
|---|---|
| `STRIPE_SECRET_KEY` | `sk_test_…` |
| `STRIPE_PRICE_ID` | Recurring price |
| `APP_URL` | Public base for success/cancel |
| `DRY_RUN` | Skip live Stripe |

## Related projects

- [stripe-webhook-handler](https://github.com/meetdavehq/stripe-webhook-handler)  
- [subscription-access-guard](https://github.com/meetdavehq/subscription-access-guard)  
- [double-entry-ledger](https://github.com/meetdavehq/double-entry-ledger)  

## Author

Built by **Dave** ([@meetdavehq](https://github.com/meetdavehq)).

- Portfolio: [meetdave.space](https://meetdave.space)
- GitHub: [github.com/meetdavehq](https://github.com/meetdavehq)
- Email: olumefundavid@gmail.com

## License

MIT

---

**Build100 · SaaS / Finance** · v1.0.0  
[meetdave.space](https://meetdave.space) · [@meetdavehq](https://github.com/meetdavehq)
