# Safepay Sandbox Integration (jhumK)

## SDK

| Package | Installed version |
|---------|-------------------|
| `@sfpy/node-core` | **0.3.7** |
| `@supabase/supabase-js` | **2.120.0** |

### Docs → installed SDK mapping

| Official docs name | Installed SDK (`@sfpy/node-core@0.3.7`) |
|--------------------|----------------------------------------|
| `payments.session.setup` | `safepay.payments.session.setup` |
| `auth.passport.create` | `safepay.client.passport.create` |
| `checkouts.payment.create` | `safepay.checkout.createCheckoutUrl({ env, tbt, tracker, source, redirect_url, cancel_url })` |
| `reporter.payments.fetch` | `safepay.reporter.payments.fetch(tracker)` |

Hosted Express Checkout only. Environment forced to **sandbox** (`SAFEPAY_ENV=sandbox`, API host `https://sandbox.api.getsafepay.com`).

SDK client `host` must be the full origin (`https://sandbox.api.getsafepay.com`) per `@sfpy/node-core` README — not hostname-only.

Webhook HMAC: SDK has **no** verify helper — implemented as HMAC-SHA512 over raw body (`src/lib/safepay/webhook.ts`), header `X-SFPY-SIGNATURE`.

## Migration

Run in Supabase SQL editor:

- [`supabase/migrations/001_orders_safepay.sql`](../supabase/migrations/001_orders_safepay.sql)

Creates: `orders`, `order_items`, `payment_attempts`, `payment_events`, `claim_payment_events()`, RLS (service role only).

## Environment

Copy [`.env.example`](../.env.example). Required:

```
SAFEPAY_ENV=sandbox
SAFEPAY_API_URL=https://sandbox.api.getsafepay.com
SAFEPAY_API_KEY=
SAFEPAY_SECRET_KEY=
SAFEPAY_WEBHOOK_SECRET=
NEXT_PUBLIC_SITE_URL=
NEXT_PUBLIC_SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
CRON_SECRET=
```

## Webhook (Dashboard)

1. Safepay Sandbox Dashboard → Webhooks
2. Subscribe to **API version 2.0.0**
3. Events: `payment.succeeded`, `payment.failed`, `payment.refunded` (and partial refund if available)
4. URL: `https://<your-domain>/api/webhooks/safepay`  
   Local: tunnel (e.g. ngrok) → same path
5. Handler **persists then returns 200**; processing is via cron `/api/cron/safepay-events` (`Authorization: Bearer $CRON_SECRET`)

Cron schedule: [`vercel.json`](../vercel.json) every 2 minutes. Vercel Cron sends `Authorization: Bearer <CRON_SECRET>` when `CRON_SECRET` is set.

## Flow

1. Cart (localStorage) → checkout form → `POST /api/checkout` (server reprice, pending order, session + passport + hosted URL)
2. Redirect to Safepay hosted page
3. Return → `/checkout/success?tracker=…` → `GET /api/checkout/verify` (Reporter `TRACKER_ENDED` + quote_amount PKR paisa)
4. Webhooks stored in `payment_events`; worker confirms paid / refunds via Reporter + validators

Passport tokens are **not** persisted. Expired passport → new TBT + URL; reuse open tracker when possible; new tracker → new `payment_attempts` row on same pending order.

## Sandbox scenarios checklist (manual)

Use [Safepay test cards](https://safepay.alihamas.pk/docs/developers/safepay/test-cards). No live cards.

| # | Scenario | Expected |
|---|----------|----------|
| 1 | Successful payment | Order `paid` after Reporter `TRACKER_ENDED` |
| 2 | Failed payment | Attempt `failed`; order stays `pending` |
| 3 | Later success after failed attempt | Same order becomes `paid` |
| 4 | Customer cancellation | Cancel page; order pending; cart retained |
| 5 | Abandoned checkout | Order remains pending |
| 6 | Duplicate webhook | Second ack 200; single apply (`event_token` unique) |
| 7 | Invalid signature | HTTP 401; nothing persisted |
| 8 | Delayed webhook | Cron/claim eventually processes |
| 9 | Incorrect amount / currency | Validator fails; order not marked paid |
| 10 | Duplicate Pay Now / idempotency | Same key + fingerprint → reuse order/URL; mismatch → 409 |
| 11 | Redirect verification via Reporter | Success page polls verify until paid/pending |
| 12 | Partial refund | `refunded_amount_paisa` capped; status `partially_refunded` / `refunded` |
| 13 | Confirm PKR amount | Quote amount equals `amount_paisa` for a real sandbox txn |

## Unit tests

```bash
npm test
```

Runs Node built-in tests for validators, fingerprint, and webhook HMAC (no network).
