# THIR30: Break the Debt Cycle — Complete Ebook & Dedicated Web Storefront

Dedicated Next.js storefront, 93-page interactive swipe flipbook reader, companion Excel & browser debt calculators, lead pipeline CRM integration (`180 Traffic Director`), and webhook-verified private digital fulfillment (`180 Pay` + Cloudflare R2) inside `personal finance ebook`.

## Project Structure

- `src/` — Standalone Next.js App Router storefront (`/`), interactive 3D swipe flipbook reader w/ Web Audio sound & bottom-sheet tools drawer (`/reader`), Indian debt calculator (`/calculator`), payment-gated device download portal (`/thank-you`), and API routes (`/api/checkout/session`, `/api/webhooks/180`, `/api/delivery`, `/api/download`, `/api/page`, `/api/leads`).
- `manuscript/` — Complete Front Matter, Days 01–30 chapters, 14-Sheet Toolkit markdown, and Bonus Chapter (*After the Last EMI*).
- `calc/` — Decimal-verified Python math core (`core.py`), Excel builder (`build_spreadsheets.py`), and pytest suite (`calc/tests/`).
- `visuals/` & `public/diagrams/` — 28 clean 2D vector diagrams rendered crisp for print and web.
- `research/` & `reviews/` — RBI regulatory ledger (`claim_ledger.csv`), psychological citations (`citations.bib`), and 6-gate audit suite.
- `docs/` — Website spec, webhook delivery design, CA/Advocate review brief (`docs/03-CA-AND-LEGAL-REVIEW-BRIEF.md`), and compliant Meta Ads / retention email flows (`docs/04-META-ADS-AND-30-DAY-EMAIL-FLOW.md`).
- `release/` & `private-assets/` — Compiled `THIR30_Workbook.pdf` (93p A4), `THIR30_Companion_Calculators.xlsx` (5 tabs), Beta Test Kit, and rendered private WebP pages (synced cleanly in private Cloudflare R2 `thir30-private-deliveries`; excluded from public Git commits).

## Local Development & Verification

```bash
npm install
npm test
npm run type-check
npm run build
npm run start
```

Python math & PDF verification:
```bash
python -m pytest "calc/tests" -v
```

## Vercel & Production Environment Variables

Configure these environment secrets cleanly inside your Vercel Project Settings (copy placeholder list from `.env.example` — never commit real secrets to Git):

- `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPPORT_EMAIL`, `NEXT_PUBLIC_CHECKOUT_ENABLED=true`, `NEXT_PUBLIC_META_PIXEL_ID=1134798476127191`
- `NEXT_PUBLIC_180_CLIENT_ID`, `ONE_EIGHTY_API_BASE_URL`, `ONE_EIGHTY_CLIENT_ID`, `ONE_EIGHTY_CLIENT_SECRET`, `ONE_EIGHTY_WEBHOOK_SECRET`
- `TD_FORM_API_BASE_URL=https://api.180trafficdirector.pro`, `TD_FORM_SLUG=ftdvvb9zh4`, `TD_FORM_API_KEY`
- `THIR30_R2_ACCOUNT_ID`, `THIR30_R2_ACCESS_KEY_ID`, `THIR30_R2_SECRET_ACCESS_KEY`, `THIR30_R2_PRIVATE_BUCKET=thir30-private-deliveries`, `THIR30_DOWNLOAD_SIGNING_SECRET`
