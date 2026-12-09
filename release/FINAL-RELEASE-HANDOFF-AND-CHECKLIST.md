# THIR30 Complete Deliverables & Pre-Sale Release Checklist

> Everything inside `c:\Users\saavi\Desktop\Ebook selfhelp\personal finance ebook\` built reproducibly via `python build/build_all.py`.

---

## 1. Primary Deliverables Ready for Pre-Sale Review
| Deliverable | Path | Verified Output Spec |
|---|---|---|
| **Full Print-Ready A4 Digital Workbook** | `build/output/THIR30_Workbook.pdf` | **93 A4 pages**, `/Outlines` bookmarks, embedded OFL `Manrope / Inter / IBM Plex Mono` fonts (`₹` glyph verified), clickable TOC, Front Matter (`Day 00`), **Days 01–30**, **14 Toolkit Items**, & **Bonus Chapter (*After the Last EMI*)** |
| **Companion Spreadsheet Pack** | `build/output/THIR30_Companion_Calculators.xlsx` | **5 protected sheets** (`1_Debt_Inventory`, `2_CashFlow_Leaks`, `3_Avalanche_vs_Snowball`, `4_Prepay_Tenure_vs_EMI`, `5_MAD_vs_Fixed_Card`) with Blush `#FFF2F3` unlocked inputs & locked formula engines matching `calc/core.py` |
| **Week 1 Reader Pilot PDF & Kit** | `build/output/THIR30_Week1_Pilot.pdf` + `release/Week1_Beta_Reader_Test_Kit.md` | Standalone `Days 01–07 + Front Matter` sample for 10–15 reader style testing |
| **All 28 2D Flat Diagrams + Alt Text** | `visuals/svg/v01..v28*.svg` + `visuals/alt-text.csv` | Colorblind-safe vector SVGs, all `28/28` embedded cleanly with zero clipped labels |
| **Audit & Math Test Reports** | `reviews/` + `calc/tests/` | Automated 6-gate release reports (`PASS`, `33` checks, `0` warnings) + `17/17` unit, `.xlsx` AST formula parity & edge-case tests |
| **Standalone 12-Section Website & Delivery (`web/`)** | `web/` | Next.js 16 storefront (`₹199`), HMAC-SHA256 webhook, idempotent order store, 120s private R2 presigned links, `purchase_<orderId>` Pixel dedup (`6/6` Vitest + Playwright E2E passing) |

---

## 2. Verification Scope Note (Honest Constraints)
- **Calculation & Formula Verification:** Python `Decimal` ground truth (`test_core.py`) and saved Excel AST formula evaluation (`test_spreadsheets.py`) both pass `16/16`. Note that desktop MS Excel / LibreOffice headless `.xlsx` UI rendering was not installed on the build host, so spreadsheet recalculation parity was checked via a deterministic Python formula evaluator directly against the formula strings stored inside the `.xlsx` XML cells; opening once in desktop Excel / Google Sheets on release check is recommended as a visual sanity check.
- **Regulatory & Legal Pre-Sale Gate (Open):** Before commercial launch, an independent practising Indian Chartered Accountant and advocate must sign off on regulatory references in `research/claim_ledger.csv`—specifically `CLM-08` (**RBI Integrated Ombudsman Scheme, 2026** effective July 1, 2026), **RBI Pre-payment Charges Directions, 2025** (effective January 1, 2026 scope caveats), **`RBI/2023-24/60`** property-document rule, and tax/recovery wording across Days 15–26 & Toolkit Item 14.

---

## 3. Website & Checkout Security Reminders (`docs/01` & `docs/02`)
1. **Never host `THIR30_Workbook.pdf` or `.xlsx` inside `public/`.** Serve via private Cloudflare R2 / server route issuing short-lived HMAC signed URLs ONLY after **Razorpay `payment.captured` HMAC-SHA256 webhook verification**.
2. **Hero Promise Check:** Sell *"In 30 days you'll know what you owe, where your money leaks, what to pay first, and hold a clear 90-day repayment plan"* (`₹199`)—never promise *"debt-free in 30 days"* or fabricate testimonials.
