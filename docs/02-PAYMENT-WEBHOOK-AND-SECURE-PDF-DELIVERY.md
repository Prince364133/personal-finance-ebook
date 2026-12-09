# THIR30 — Payment, Webhook Verification & Secure Time-Limited PDF Delivery Architecture

> **Cardinal Rule:** The paid deliverable (`THIR30_Workbook.pdf` and `.xlsx` pack) **MUST NEVER** be stored inside Next.js `public/` or any open `r2.dev` bucket. Every download link must require verified backend payment settlement first.

---

## 1. End-to-End Fulfillment State Machine

```
  [ Visitor Clicks "Get my 30-day plan — ₹199" ]
                        │
                        ▼
  [ POST /api/checkout/create-session ]
    - Server sets fixed INR 19900 paise amount (never trust client price!)
    - Generates idempotent internal `order_id` (`thir30_<uuid>`)
    - Persists `orders` row with status = `CREATED`
                        │
                        ▼
  [ Hosted Checkout / Gateway Sheet (e.g. 180 Pay / Razorpay) ]
                        │
          ┌─────────────┴─────────────┐
          │ (Redirect to /success)    │ (Async Server Webhook)
          ▼                           ▼
  [ Pending Verification UI ]   [ POST /api/webhooks/payment ]
    - Frontend NEVER trusts       1. Read raw body bytes
      URL query params alone      2. Verify HMAC-SHA256 signature + timestamp
    - Polls `/api/orders/status`  3. Enforce idempotency (skip if already PAID)
      for webhook truth           4. Check currency === 'INR' & amount === 19900
                                  5. Update `orders` -> status = `PAID`
                                  6. Mint short-lived signed download token
                                  7. Dispatch backup email w/ secure portal link
                        │
                        ▼
  [ Confirmed Order View (/success?order_id=...) ]
    - Receives `order_id` confirmed via database (`status === 'PAID'`)
    - Displays direct `Download PDF` + `Download Spreadsheet Pack` CTA
    - Triggers `GET /api/download?token=<signed_jwt_or_hmac>`
                        │
                        ▼
  [ GET /api/download ]
    - Validates signature, expiry (e.g., 15-min signed R2 URL OR 7-day portal token w/ download counter cap e.g. max 10 downloads)
    - Verifies `order.status === 'PAID'` (blocks refunded / disputed / unpaid orders immediately!)
    - Issues 302 redirect to freshly generated 120-second **Private Cloudflare R2 Presigned GET URL** (`Content-Disposition: attachment; filename="THIR30-Break-The-Debt-Cycle.pdf"`)
```

---

## 2. Hard Security & Abuse Protections

1. **Zero Client-Trusted Pricing:** Checkout session creation ignores any client-submitted `amount` or `currency`; server hardcodes `₹199.00` (`19900` paise) from server config.
2. **Webhook-First Authority (Never Redirect-Only):**
   - Spoofing `/checkout/success?status=paid&order_id=...` returns a **`402 / Pending Verification`** UI unless the server database confirms webhook-verified `PAID` status (or server-to-server gateway status re-query confirms captured settlement as fallback if webhook delivery lags).
   - Verify HMAC signature using `crypto.timingSafeEqual` over raw request bytes (`await req.text()`). Reject invalid signatures with `401`.
3. **Private Storage Isolation:**
   - Paid files reside in a **separate private R2 bucket** (`thir30-private-deliveries`) with **`domains/managed` DISABLED (`r2.dev` off)** and **zero public read policy**.
   - Download endpoint mints an AWS SigV4 **Presigned S3 GET URL** expiring in **`120 seconds`**, with `ResponseContentDisposition=attachment`. Even if shared accidentally, a presigned link expires in 2 minutes and the main portal token honors download caps / revocations on refunds!
4. **Idempotent Order & Webhook Handling:**
   - Store `gateway_event_id` / `payment_id` with a SQL `UNIQUE` constraint so duplicate webhook retries never double-send emails or crash state transitions.
5. **Failed-Payment & Refund Lifecycle:**
   - `PAYMENT_FAILED` webhook logs failure without granting tokens; lets buyer retry cleanly using the same email/session.
   - `REFUNDED` / `CHARGEBACK` webhook sets `orders.status = 'REFUNDED'`, immediately revoking any remaining download tokens.
6. **Email Backup Reliability:**
   - On `CREATED -> PAID` transition, send transactional email containing the buyer's unique `order_id` and link back to `/checkout/success?access=<signed_token>` (so users who close the browser tab after UPI confirmation never lose their download!). Keep email template domain SPF/DKIM aligned cleanly (`verify before launch`).

---

## 3. Telemetry Events (Privacy-First Funnel Diagnostics)
Track non-PII operational reliability once approved in Phase 23:
- `landing_view` -> `checkout_initiated` -> `webhook_paid_confirmed` -> `download_succeeded` (ensuring download failures are caught within minutes!) -> `refund_rate`.
- Store zero card/bank PII locally; log hashed or minimal order IDs only.
