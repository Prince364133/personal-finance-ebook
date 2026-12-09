# THIR30 — Ebook Visual Design System & A4 Paged-Media Specification

> **Format Target:** Digital + Print-Ready **A4 Portrait (`210mm × 297mm`) PDF Workbook**, ~80–96 pages, designed in HTML + CSS `@page` and rendered via headless Chromium with embedded subsetted OFL fonts (`Manrope`, `Inter`, `IBM Plex Mono`).

---

## 1. Brand Color Tokens & Accessibility Matrix

### Core Palette
| Token | Hex | Role | Print / Greyscale Behavior |
|---|---|---|---|
| `--brand-crimson` | `#A30F2D` | Primary headers, Week stripes, major callout borders, primary SVG anchors | Renders as deep charcoal (~32% luminance) — crisp white inverse contrast |
| `--brand-action-red` | `#E63B50` | Highlight accents, alert dots, primary diagram flow arrows, key CTA badges | Distinct mid-dark ink value (~46% luminance); never used alone for body text on light blush |
| `--surface-blush` | `#FFF2F3` | Soft Watch-Out / Worked-Example / Lesson callout tint | Light 4% ink wash on paper (almost white; zero toner waste when home-printed) |
| `--ink-primary` | `#252126` | Headings & primary reading copy (`>14:1` contrast on white) | Pure crisp near-black for laser/inkjet home printers |
| `--ink-secondary` | `#554F57` | Secondary captions, table subtitles, form labels (`7.3:1` on white) | Medium-dark legible slate |
| `--surface-canvas` | `#FFFFFF` | Base A4 sheet background (print-first pure white!) | Saves home printer ink |
| `--surface-muted` | `#F6F5F7` | Alternate worksheet table zebra rows & example row fill | Clean subtle shading |
| `--border-rule` | `#D7D2D9` | Fill-in cell borders & table dividers (`1px`–`1.25px` solid) | Crisp printed handwriting guides |
| `--status-safe-green` | `#166534` (fill `#ECFDF3`) | Positive milestone / surplus / "Keep First" icon markers | Always paired with `✓` checkmark icon + text label |
| `--status-warn-amber` | `#92400E` (fill `#FEF3C7`) | Caution markers / Watch-Out border accents / >50% DRR flag | Always paired with `!` / triangle icon + text label |

### Color-Blind & Greyscale Print Rules
- **Never encode status or chart series by red vs green alone.** Always pair distinct shapes (solid vs dashed line, circle vs square markers, diagonal hatching pattern vs solid fill) AND direct numeric labels on bars/curves.
- Contrast floor: All body copy, table cells, and labels ≥ **4.5:1** (`WCAG 2.2 AA`); large headings ≥ **3:1**.
- Avoid saturated dark full-page fills on interior worksheet pages so buyers who print at home do not burn ink cartridges.

---

## 2. Typography Scale & Tabular Numerals

| Element | Font Family | Weight / Style | Size (A4 Print) | Line Height | Notes |
|---|---|---|---|---|---|
| Cover / Display | `Manrope` | ExtraBold (800) | `28pt–34pt` | `1.12` | Clean Swiss editorial authority; zero cursive or gimmicky display fonts |
| Chapter Title (`h1`) | `Manrope` | ExtraBold (800) | `20pt–22pt` | `1.18` | Always paired with Day/Week badge (`DAY 01 · WEEK 1`) |
| Section Header (`h2`) | `Manrope` | Bold (700) | `12.5pt–14pt` | `1.25` | Numbered `01`–`07` blocks per daily template |
| Body Copy | `Inter` | Regular (400) / SemiBold (600) | `10.5pt` | `1.50` | Minimum `10pt` everywhere (no 8pt fine print) |
| Worksheet Labels / Hints | `Inter` | Medium (500) | `9.5pt` | `1.35` | Clear prompts with unit prefixes (`₹`, `%`) |
| Numbers, Formulas & Fill Totals | `IBM Plex Mono` | Medium / Bold (500/700) | `10pt–12pt` | `1.35` | **Mandatory `font-variant-numeric: tabular-nums`** so every `₹` column aligns vertically |
| Big Day Callouts | `IBM Plex Mono` | Bold (700) | `22pt–26pt` | `1.05` | Highlight worked benchmarks (`40.0%`, `₹24,000`, `14 DAYS`) |

*(Font Licensing Note: `Manrope`, `Inter`, and `IBM Plex Mono` are published under the SIL Open Font License 1.1, permitting free commercial PDF embedding without per-copy royalties; license files stored in `/design/licenses/`.)*

---

## 3. A4 Grid Geometry & Ergonomics for Fill-In Worksheets

- **Trim Size:** A4 Portrait `210mm × 297mm`
- **Margins:** Top `16mm`, Bottom `16mm`, Left `16mm`, Right `16mm` (printable live width = `178mm`, height = `265mm`). Running header (`THIR30 · WEEK N · DAY NN`) + footer (`Break the Debt Cycle` · page `NN`).
- **Two-Page Spread Rhythm (Standard 2-Page Chapter):**
  - **Odd/Start Page (Concept & Visual):** Top Day Header bar (`18mm`) -> **1. The Lesson** (`≤ 200 words`, ~2 short paragraphs + key formula pill) -> **2. The 2D Visual** (`~85mm` crisp SVG container with caption & alt-text) -> **3. Today's Mission** (3–4 concrete numbered steps taking ≤ 20 minutes).
  - **Second Page (Action & Measurement):** **4. Your Worksheet** (Worked Example Row shaded `#FFF2F3` at top -> clean blank fill-in rows) -> **5. Today's Measurable Result** (Crimson-bordered signature KPI box: `₹ __________` / `____%` / `DD-MM-YYYY`) -> **6. Watch-Out Box** (amber/crimson edge safety caution) -> **7. One Reflection Question** (`2` ruled lines).
- **Heavy Days (3-Page Budget):** Applied ONLY to mathematically dense days (`Day 03`, `Day 16–21`, `Day 24`), preventing squashed tables while never breaking a single worksheet table mid-row (`break-inside: avoid` on tables & cards).
- **Handwriting & Tap-Friendly Cell Standards:**
  - Every printable fill-in row height ≥ **`8.5mm` (`~24pt`)**, column width for rupee inputs ≥ **`28mm`**, pre-printed `₹` prefix on left of money cells.
  - Interactive stretch goal (Phase 18b): PDF link anchors for Table of Contents -> Bookmarks (`Outline` panel), keeping zero external tracking URLs inside the PDF.

---

## 4. Page Budget Summary (~88 Pages Target)

| Book Section | Count | Pages Each | Total Pages |
|---|---|---|---|
| Title Page, Welcome, Scope, How to Use, Loan Loop Psychology, MONEY LASER, Starting Scorecard | 6 items | 1–2 pp | ~8 pp |
| Week 1: Days 01–07 | 7 chapters | 2 pp (+1 on Day 03) | ~15 pp |
| Week 2: Days 08–14 | 7 chapters | 2 pp | ~14 pp |
| Week 3: Days 15–21 | 7 chapters | 2–3 pp (Days 16, 17, 18, 19, 21) | ~19 pp |
| Week 4: Days 22–30 | 9 chapters | 2 pp (+1 on Day 24) | ~19 pp |
| Master Toolkit (14 tear-out / standalone workbooks + Indian resources + Disclaimer) | 14 items | 1–2 pp | ~16 pp |
| Bonus Chapter ("After the Last EMI") | 1 chapter | 2–3 pp | ~3 pp |
| **Estimated Total** | **40+ units** | — | **~94 A4 pages** *(within 75–100p target)* |
