# SaaS subscription flow

1. Customer clicks Subscribe → `POST /create-checkout-session`  
2. Stripe Checkout (mode=subscription) collects card  
3. Redirect to `/success?session_id=…`  
4. **Webhook** `customer.subscription.created` / `checkout.session.completed` updates your tenant row  
5. Use [subscription-access-guard](https://github.com/meetdavehq/subscription-access-guard) to gate features  

Never activate paid features from the success page alone — webhooks are source of truth.
