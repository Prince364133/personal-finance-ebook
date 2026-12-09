# THIR30 — Locked Architectural, Editorial & Compliance Decisions

> Decisions recorded here govern all subsequent research, ebook chapters, spreadsheets, visuals, website copy, and checkout engineering. Changes to any item below require explicit owner sign-off.

---

## D-01: Core Promise vs Forbidden Claim
- **Locked Promise:** *"In 30 days, you will know exactly what you owe, where your money leaks, what to pay first, and have a 90-day repayment plan."*
- **Forbidden Claim:** **Never** claim "become loan-free / debt-free in 30 days." Large secured loans (e.g., ₹25 lakh home loan) or multi-year debt stacks cannot vanish in one month from a ₹199 guide.

## D-02: Indian Context Only — Banned Foreign Statistics
- **Banned Item:** Do **NOT** use the US NEFE financial stress statistic (`55%` everyday costs / `31%` emergency savings from `New Text Document.txt`) anywhere on the Indian site, ad creatives, or workbook.
- **Replacement Policy:** Use verified **RBI Financial Stability Report (December 2025)** and **RBI NSFI 2025–30** household credit indicators instead, alongside verified RBI customer-protection circulars.
- **Dropped Unverified Item:** The unlocated "~47,000-respondent Indian present-bias study" noted in draft notes is **dropped** unless the exact paper title, authors, journal, and DOI are independently retrieved and audited.

## D-03: Signature Framework Naming & Trademark Guard
- Framework name locked: **`MONEY LASER`** (Map -> Observe leaks -> Neutralise triggers -> Establish priorities -> Yield surplus -> Lock budget -> Attack strategically -> Strengthen income -> Evaluate weekly -> Rebuild resilience).
- **Website 5-Stage Condensed Lens:** *Discover · Control · Strategise · Execute · Stay consistent* (used cleanly on the landing page while the 10-letter step-by-step system powers the workbook).
- **Trademark Guard:** Do **NOT** print `™` or `®` next to `MONEY LASER` or `THIR30` inside the PDF or website until an Indian trademark clearance check is completed.

## D-04: Habit Formation Claim Policy
- **Banned Myth:** **Never** claim "it takes 21 days to form a habit."
- **Evidence-Aligned Framing:** Cite **Lally et al. (2010)** (*European Journal of Social Psychology*) showing real-world automaticity ranged from **18 to 254 days** (median ~66 days). THIR30 positions the 30 days as an structured **control & ignition month** followed by a **90-day operating system** (totaling 120 days — comfortably inside the real habit curve).

## D-05: 50% EMI-to-Income ("FOIR") Presentation Rule
- **Verified Finding:** RBI imposes a strict **50% household repayment-to-income cap** specifically on regulated **microfinance loans** (*Master Direction – Reserve Bank of India (Regulatory Framework for Microfinance Loans) Directions*). For general retail personal/home/car loans, there is no universal statutory 50% RBI law — commercial banks & NBFCs use ~40%–50% FOIR as an internal underwriting benchmark.
- **Decision:** Present **Debt Repayment Ratio (`DRR`) = 50%** explicitly as a **practical tracking indicator / warning benchmark** (*not* a universal RBI mandate for all loan types).

## D-06: Pricing & Product Format
- **Locked Price:** **₹199** one-time payment (GST handling to be verified with Indian CA prior to launch).
- **Format:** Digital **A4 Portrait PDF Workbook** (`printable` + screen-friendly) bundled with optional companion Excel/Sheets calculators built from shared worksheet schemas.
- **Website Mockup Decision:** Render a **2D flat digital workbook & worksheet preview** on the sales website — **never** a fake 3D physical hardcover mockup.

## D-07: Strict Visual & Security Isolation Inside This Folder
- Work stays isolated inside `personal finance ebook/`.
- **Public Bucket Ban:** Paid `THIR30_Workbook.pdf` must **NEVER** live inside a Next.js `public/` directory or public `r2.dev` bucket. Fulfillment requires server-side payment webhook verification -> idempotent order row -> private object storage signed URL (`TTL ≤ 15 minutes`, capped download count) + email receipt backup.
