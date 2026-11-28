# API and going live

The site talks only to its own API (`/api/v1`) and server-side service layer. Each service runs against an in-memory demo (`mock`) or your backend (`live`).

## Switching to live

1. Build a backend that serves the endpoints in the second table.
2. Set `BACKEND_BASE_URL`, `BACKEND_API_KEY` and `PAYMENTS_WEBHOOK_SECRET`.
3. Set `BACKEND_MODE=live`, or switch one service at a time with `CATALOG_MODE`, `TRIPS_MODE`, `PAYMENTS_MODE`, `LEADS_MODE`.
With a live catalogue the backend must be reachable during `npm run build`, because destination pages are prerendered and refreshed every 5 minutes.
4. Check `GET /api/v1/health`, which reports the mode of each service.

Mixed modes: `trips` and `payments` share data, so switch those two together. A live catalogue used with mock trips must keep the same destination slugs, and the mock prices from its own list.

## Public endpoints (served by this site)

| Method and path | Body | Returns |
|---|---|---|
| GET `/api/v1/health` | | service modes |
| GET `/api/v1/destinations` | | Destination[] |
| GET `/api/v1/destinations/{slug}` | | Destination |
| POST `/api/v1/quotes` | destinationSlug, travellers (count), options | Quote |
| POST `/api/v1/trips` | destinationSlug, month, travellerType, travellers (names), options | TripView |
| GET `/api/v1/trips/{id}` | | TripView |
| PATCH `/api/v1/trips/{id}` | any of nights, stay, includeTransport, activities | TripView |
| POST `/api/v1/trips/{id}/travellers` | name | TripView |
| POST `/api/v1/trips/{id}/votes` | travellerId, stay | TripView |
| POST `/api/v1/trips/{id}/documents` | travellerId, documentId, fileName | TripView |
| POST `/api/v1/trips/{id}/payments` | travellerId | `{status:"paid",payment,trip}` or `{status:"redirect",url}` |
| POST `/api/v1/leads` | topic, name, phone, message, consent:true | `{reference}` |
| POST `/api/v1/webhooks/payments` | tripId, paymentId, status (`paid` or `failed`) | `{received:true}` |

Errors look like `{"error":{"code":"...","message":"..."}}`. Types are in `src/lib/types.ts`; validation is in `src/server/schemas.ts`.

The webhook needs header `x-signature`: hex HMAC-SHA256 of the raw body using `PAYMENTS_WEBHOOK_SECRET`. A real payment provider uses its own signature format and event shape, so adapt `src/server/webhook.ts` and the route to it.

## What your backend must serve

Every request carries `Authorization: Bearer <BACKEND_API_KEY>`. Paths are relative to `BACKEND_BASE_URL`.

| Method and path | Same shape as |
|---|---|
| GET `/destinations`, GET `/destinations/{slug}` | public destinations |
| POST `/trips`, GET and PATCH `/trips/{id}` | public trips |
| POST `/trips/{id}/travellers`, `/votes`, `/documents`, `/payments` | public equivalents |
| POST `/payments/events` | webhook body |
| POST `/leads` | public leads |

`TripView` includes `quote` and `balances`. In live mode your backend computes them and must never accept an amount from the browser.

## Required before real customers

| Gap in the demo | What production needs |
|---|---|
| Anyone with a trip link can edit it, vote or mark documents as any traveller | Sign-in or OTP per traveller, organiser permissions |
| The API forwards visitor requests with one server key | Backend checks per trip permission; forward the user's session |
| No rate limiting or bot protection | Add at the host or in the backend |
| Document upload records a name only | Encrypted private storage, direct uploads, scanning, deletion schedule |
| Mock payments always succeed | Payment provider, idempotency keys, reconciliation, refunds |
| The Trip days tab shows highlights, not vouchers | Real itinerary and voucher storage |
| Search engines are blocked | Remove the `robots` setting in `src/app/layout.tsx` |
| Sample rates, fees and taxes | Supplier rates and tax advice (`src/lib/pricing.ts`) |
| Placeholder policies and business details | Legal review, real registrations |

In live mode the browser's live price preview on the home and planner pages still uses `src/lib/pricing.ts`. Keep it aligned with the backend, or change those previews to call `/api/v1/quotes` backed by your pricing.
