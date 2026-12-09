# THIR30 — 20-Phase Production Plan & Exit Gates

This production plan expands the Phase 1–20 specification into enforceable engineering, research, design, editorial, and compliance exit gates inside `personal finance ebook/`.

---

## Pre-Production Architecture Phase (Current Gate: Phases 0–2 Foundation)

| # | Phase | Primary Deliverable | Enforced Exit Gate |
|---|---|---|---|
| **0** | **Research & Planning Spec Suite** *(Current)* | 14 `.md` blueprint, research, design, diagram, formula, curriculum, site, delivery & QA docs + `claim_ledger.csv` | Every RBI claim & behavioral paper verified via primary source; zero fabricated stats; human approves blueprint before prose begins |
| **1** | **Repo, Fonts & Build Smoke Test** | Directory scaffold (`/calc`, `/manuscript`, `/visuals`, `/design`, `/build`, `/reviews`), embedded fonts (`Manrope`, `Inter`, `IBM Plex Mono`), Chromium/Typst A4 HTML-to-PDF pipeline | A blank, bleed-free branded A4 PDF renders from source with embedded fonts & tabular numerals |
| **2** | **Deep Research Memos (R1–R10)** | Verified memos & full bibliography (`/research/citations.bib`) covering debt behavior, psychology, RBI law, interventions, SMEs, lender negotiation, math, pedagogy, crisis resources, competition | ≥ 80 verified sources catalogued across Tiers T1–T4; all unverified claims marked `needs-review` or `removed` |
| **3** | **Source Audit & Link Validation** | Audited citation table (`author, title, year, journal/circular, DOI/URL, date checked, limitation`) | 100% of cited T1/T2 sources opened directly and publication details confirmed |
| **4** | **Claim Ledger & Regulatory Fact Sheet** | `research/claim_ledger.csv` + `research/01-INDIAN-REGULATORY-RBI-FACT-SHEET.md` | Zero unverified Indian regulatory claims remain marked `verified` |
| **5** | **Evidence Synthesis & Decision Rules** | Behavioral conflict resolution brief (Snowball vs Avalanche hybrid rule; 50% FOIR rule framing; 18–254 day habit framing) | Every evidence tension explicitly resolved with transparent reader rule |

---

## Core Computation & Visual Engineering Phases (Phases 6–10)

| # | Phase | Primary Deliverable | Enforced Exit Gate |
|---|---|---|---|
| **6** | **Python Loan Calculator Engine (`/calc`)** | Pure `decimal.Decimal` library: DRR, Surplus, Additional Capacity, Amortization, Part-Payment (Tenure vs EMI), Snowball vs Avalanche, Credit Card MAD trap, Flat-to-APR approx | 100% `pytest` coverage; handles edge cases (0% interest, negative surplus, arrears, zero remaining months) with paisa precision |
| **7** | **7 Reader Personas & Worked-Example Data** | `/data/personas.yaml` covering 7 authentic Indian households (CC, stacked PL, ₹25L home loan, car loan, freelance/irregular, MSME, arrears) | Every rupee figure in sample worksheets & text reproducible bit-for-bit by `/calc` script |
| **8** | **Information Architecture & Cross-Map** | Page budget tracker (`~80–96` A4 pages) mapping Front Matter, Days 01–30, 14 Toolkit sheets, Bonus Chapter | Independent IA check confirms all 6 Day-30 deliverables trace cleanly back to specific day worksheets |
| **9** | **Print/Screen Design System & Templates** | `/design/tokens.css`, HTML/CSS `@page` A4 layout templates, contrast table, print-greyscale stylesheet | Sample Lesson + Worksheet pages pass WCAG AA contrast (`≥4.5:1`), ≥10pt body text, ≥8mm fill-in cells, zero overflow |
| **10** | **2D Vector Diagram Library (`/visuals`)** | 28 hand-authored responsive SVG diagrams + `alt-text.csv` | All 28 SVGs render cleanly in A4 PDF & greyscale print without clipped labels; pass colorblind contrast check |

---

## Manuscript & Workbook Creation Phases (Phases 11–16)

| # | Phase | Primary Deliverable | Enforced Exit Gate |
|---|---|---|---|
| **11** | **Front Matter & Signature Framework** | Welcome, Honest Scope, How to Use (15 min/day), Loan Loop Psychology, MONEY LASER System, Starting Scorecard | Psychology/Tone & Compliance reviewers return `PASS` (non-shaming, no over-claiming) |
| **12** | **Week 1 Manuscript (Days 01–07) — HUMAN CHECKPOINT** | 7 chapters + worksheets + Week 1 PDF sample for pilot | Accuracy, Compliance, Tone, Instructional & Red-Team reviewers return `PASS`; **human approves before writing Days 08–30** |
| **13** | **Week 2 Manuscript (Days 08–14) + 14-Day Hook** | Days 08–14 including Subscription Kill Switch, 14-Day No-Emotional-Borrowing Challenge, EMI Calendar & Mini-Buffer | All 6 independent reviewer checks return `PASS` |
| **14** | **Week 3 Manuscript (Days 15–21)** | Days 15–21 including Snowball/Avalanche decision tree, Jan 2026 Prepayment guide, Lender scripts & Debt-Free Timeline | Strategy evidence box matches `R1`; KFS/prepayment rules match `R3`; math verified via `/calc` |
| **15** | **Week 4 Manuscript (Days 22–30)** | Days 22–30 including Business/Irregular cash flow module, Credit Report check, Emergency Playbook & 90-Day Mission | Business cash cycle matches `R5`; severe-arrears routing verified by Red-Team reviewer |
| **16** | **Toolkit (14 Sheets), Resources & Bonus Chapter** | Master Toolkit worksheets, Indian help resources (`Tele-MANAS 14416`, `RB-IOS 2026`, `NALSA 15100`, `FLC`), Legal Disclaimer, Bonus Chapter ("After the Last EMI") | Printable A4 check passes with generous handwriting space (`≥8 mm` height) and offline-privacy audit (`0` trackers) |

---

## Packaging, Audit & Release Phases (Phases 17–20)

| # | Phase | Primary Deliverable | Enforced Exit Gate |
|---|---|---|---|
| **17** | **Companion Spreadsheet Pack** | `.xlsx` workbook via `openpyxl` (unlocked input cells, protected formula cells) mirroring all core book calculators | Spreadsheet outputs match Python `/calc` engine to `₹0.01` across all 7 test personas |
| **18** | **Full-Book Assembly & PDF Build** | `make book` reproducible build generating complete 75–100p A4 PDF (`THIR30_Workbook.pdf`) with PDF bookmarks & page numbers | Page-by-page visual QA: zero orphan headers, zero split worksheets, zero clipped tables |
| **19** | **6-Reviewer Final Page Audit** | Written `PASS` audit reports from Accuracy, Compliance, Psychology, Instructional, Layout/A11y, and Red-Team reviewers | All Section 2.2 safety rules & `claim_ledger.csv` verified cleanly across final compiled PDF; `PASS` from all reviewers |
| **20** | **Beta Pilot Kit & Pre-Sale Legal Gate** | Release bundle + 10–15 Indian target reader beta kit + mandatory independent Indian financial & legal review brief | **Pilot metric:** ≥80% finish Day 1 Inventory & Day 22 Surplus unassisted; **Commercial launch blocked until CA/finance & legal sign-off** |

---

## Gated Post-Approval Phases (Phases 21–23 — Execute Only After Book Sign-Off)

- **Phase 21:** Single-page sales site matching `docs/01-WEBSITE-PSYCHOLOGY-AND-12-SECTION-SPEC.md` (crimson `#A30F2D`, `Manrope`/`Inter`/`IBM Plex Mono`, 2D digital book mockup, honest FAQ, sticky mobile CTA).
- **Phase 22:** Secure backend checkout + signed webhook verification + idempotent order table + private R2 signed URLs + email delivery backup (matching `docs/02-PAYMENT-WEBHOOK-AND-SECURE-PDF-DELIVERY.md`).
- **Phase 23:** Privacy-respecting funnel telemetry & reader completion tracking (checkout conversion, webhook success, download delivery rate, refund rate, Day-7/Day-30 opt-in completion).
