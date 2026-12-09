# THIR30 — MASTER AGENT PROMPT
### Deep research swarm → 20-phase plan → full ebook build (text, worksheets, 2D visuals, PDF)

Paste everything below into your coding agent. Do not summarise it. Treat it as a binding specification.

---

## 0. ROLE AND MISSION

You are the **Lead Orchestrator** of a multi-agent production team. You will:

1. Launch parallel **research agents** (Section 4) and produce a verified research library.
2. Convert the research into a **20-phase production plan** (Section 6) that you write to disk *before* building.
3. Execute every phase in order, passing the exit gate of each phase before starting the next.
4. Deliver a finished, print-ready **PDF workbook** (A4, 75–100 pages) with all text, worksheets, calculators, and original 2D visuals, plus a companion spreadsheet pack and a source/claim ledger.

You are building for real readers who may be in financial distress. Accuracy and honesty outrank speed, style and word count.

---

## 1. THE PRODUCT (LOCKED DECISIONS — DO NOT CHANGE)

| Item | Decision |
|---|---|
| Brand / title | **THIR30: Break the Debt Cycle** |
| Subtitle | The 30-Day Money Laser System |
| Tagline | 30 days. 30 actions. One smarter repayment plan. |
| Price / format | ₹199 one-time, digital PDF workbook (printable, A4) |
| Market | **India.** All rupee figures, Indian lenders, RBI rules, UPI, EMIs, CIBIL |
| Audience | Indian households with personal loans, credit cards, home / vehicle / education / consumer-durable loans; secondary: small-business and self-employed borrowers |
| Tone | Direct, practical, reassuring, **non-judgmental**. Never shame the reader for having debt |
| Core promise | *In 30 days you will know exactly what you owe, where your money leaks, what to pay first, and have a 90-day repayment plan.* |
| Forbidden promise | **Never** promise "debt-free in 30 days." The 30 days builds control and starts the first repayment cycle. A ₹25 lakh home loan cannot vanish in a month |
| Signature framework | **MONEY LASER™** (Map, Observe leaks, Neutralise triggers, Establish priorities, Yield surplus, Lock budget, Attack strategically, Strengthen income, Evaluate weekly, Rebuild resilience). Trademark availability is unchecked; do not use the ™ symbol in the final book until cleared |
| Signature challenge | **The 14-Day No-Emotional-Borrowing Challenge** |
| Design tokens | Crimson `#A30F2D`, Action red `#E63B50`, Blush `#FFF2F3`, Ink `#252126`. Headlines Manrope ExtraBold, body Inter, calculations IBM Plex Mono, tabular numerals |
| Principle | Reduce decisions. Every day: read one lesson, do one task, record one number |

**What the reader must hold on Day 30:** (1) debt dashboard, (2) money map, (3) leak report, (4) repayment strategy, (5) lender action log, (6) 90-day roadmap, plus a Day-1 vs Day-30 financial statement with real recorded numbers.

---

## 2. NON-NEGOTIABLE RULES

### 2.1 Honesty and sourcing
- **Never fabricate** citations, statistics, RBI rules, lender policies, case studies, testimonials, or quotes. If you cannot verify it from a primary or authoritative source, it does not go in the book as fact.
- Every factual or regulatory claim gets an ID in the **Claim Ledger** (`/research/claim_ledger.csv`): claim text, source URL/DOI, retrieval date, source tier, verifier, status (`verified` / `needs-review` / `removed`).
- Source tiers: **T1** primary regulator or peer-reviewed paper; **T2** established institution (NCFE, SEBI, CIBIL, CFPB, SIDBI, World Bank); **T3** reputable news; **T4** blogs and others (never sufficient alone).
- **Indian regulatory claims must be backed by T1 RBI text.** International sources (CFPB, MoneyHelper, US/UK studies) may inspire worksheets and behavioural insight only. Never import foreign laws, remedies or statistics as if they apply to India.
- Do not quote more than a short phrase from any copyrighted source. Paraphrase. Cite.
- Where evidence is mixed (for example snowball vs avalanche), say so plainly.

### 2.2 Financial-safety rules (the book must never...)
1. Advise stopping contractual EMIs or minimum payments to save for something else.
2. Tell readers to ignore lender communication.
3. Claim loan settlement equals full repayment (it can harm credit reporting and future access to credit).
4. Promise any credit-score improvement, or say closing an account automatically improves a score.
5. Recommend a new loan without comparing total cost, fees, tenure and repayment capacity.
6. Present debt consolidation as automatically good (extending tenure can raise total interest).
7. Claim prepayment is free for every loan. Prepayment terms depend on lender, product, contract and regulation; the RBI prepayment-charge rules have a specific scope (see 4.R3). Teach the reader to check their own agreement.
8. Use one repayment strategy for every loan type. Teach the **decision tree** first (essentials, then overdue/secured/legally urgent items, then contractual minimums, then surplus, then strategy).
9. Say "put every rupee on the highest-interest loan." Essentials (food, rent, utilities, health, essential transport, insurance) and contractual obligations are protected first.
10. Recommend liquidating all savings, or taking informal/high-cost loans, to repay.
11. Present the "50% of income" figure as a universal safe/unsafe line. It is a tracking indicator and rule of thumb only (see R3 for verification).
12. Give personalised financial, legal, tax or insolvency advice. Include a clear general-education disclaimer and a route to qualified help (RBI Financial Literacy Centres, credit counselling, legal aid, the lender's grievance process, RBI Integrated Ombudsman — verify current scheme text).

### 2.3 Writing standard
- No generic motivational filler ("Stay positive", "Believe in yourself"). Every page must make the reader **do, calculate or decide** something.
- Plain language. Define every term once (APR, EMI, principal, foreclosure, amortisation, floating rate, minimum due).
- Reading level: Class 10–12 English; short sentences. Optionally flag where Hindi translation would help later (do not translate now).
- Every worked example uses clearly labelled **illustrative** numbers. Verify all arithmetic with code (Section 8), never by hand.

---

## 3. OPERATING PROCEDURE FOR THE ORCHESTRATOR

1. Create the repo structure in Section 10 first.
2. Maintain `/plan/STATUS.md` (phase, state, blockers, decisions) after every phase.
3. Launch research agents **in parallel**; each writes only to its own `/research/Rx_*` folder. You merge. Agents do not edit each other's files.
4. Every agent returns: (a) a findings memo (max 1,500 words), (b) a source table, (c) a "what NOT to claim" list, (d) open questions.
5. After research, write the 20-phase plan file, then **stop and print a 15-line summary** of key decisions, any conflicts between sources, and risks. Continue automatically unless a blocker needs the human (Section 11).
6. Use independent **reviewer agents** (Section 7) at defined gates. A phase is not done until its reviewer returns `PASS`. Fixes loop until pass (max 3 loops, then escalate to human).
7. Never overwrite approved files without versioning (`vX.Y` in filename or git commit).
8. If a tool, source or paywall blocks you, record it and substitute; never invent the content.

---

## 4. RESEARCH SWARM — LAUNCH THESE AGENTS IN PARALLEL

Each agent must find **additional** relevant papers beyond the seed list (target 10–20 sources each), prefer peer-reviewed or regulator sources, and note effect sizes, sample, country and limitations. Seed sources below are starting points: **verify every citation (title, authors, year, venue, DOI) before use.** Items marked ✔ were checked against the publisher or regulator page while preparing this prompt; items marked ◻ come from background knowledge and **must be verified**.

### R1 — Debt-repayment behaviour and strategy (snowball vs avalanche)
Seeds:
- ✔ Gathergood, Mahoney, Stewart & Weber (2019), "How Do Individuals Repay Their Debt? The Balance-Matching Heuristic," *American Economic Review* 109(3): 844–75 (NBER WP 24161). Finding: people split payments across cards in proportion to balances rather than prioritising the highest rate.
- ✔ Gal & McShane (2012), "Can Small Victories Help Win the War? Evidence from Consumer Debt Management," *Journal of Marketing Research* 49: 487–501. Finding: closing more accounts predicted debt elimination in a debt-settlement sample. **Limit:** a US debt-settlement population, observational; do not overstate.
- ◻ Amar, Ariely, Ayal, Cryder & Rick (2011), "Winning the Battle but Losing the War: The Psychology of Debt Management," *JMR*.
- ◻ Kettle, Trudel, Blanchard & Häubl (2016), "Repayment Concentration and Consumer Motivation to Get Out of Debt," *Journal of Consumer Research*.
- ◻ Studies on debt-account aversion and "debt aversion" in household finance.
Deliverable: an evidence-balanced box for Days 16–18: what the evidence supports, what it does not, and a decision rule readers can apply.

### R2 — Psychology of the loan loop (why people get stuck)
Seeds (all ◻ verify):
- Meier & Sprenger (2010), "Present-Biased Preferences and Credit Card Borrowing," *AEJ: Applied Economics*.
- Stango & Zinman (2009), "Exponential Growth Bias and Household Finance," *Journal of Finance*.
- Mani, Mullainathan, Shafir & Zhao (2013), "Poverty Impedes Cognitive Function," *Science*; Mullainathan & Shafir (2013), *Scarcity* (book).
- Thaler (1999), "Mental Accounting Matters," *Journal of Behavioral Decision Making*.
- Research on financial avoidance ("ostrich effect": Karlsson, Loewenstein & Seppi 2009) and debt-related anxiety, depression and stress. Treat mental-health links as associations; write non-clinically; add a "if you feel hopeless or unsafe, seek help now" note with India-appropriate helpline resources verified by R9.
- India-specific behavioural/present-bias evidence (find it; one Indian study using ~47,000 respondents was cited in my notes: **locate it, verify it, or drop it**).
- Emotional/impulse buying and social-comparison spending literature.
Deliverable: six mechanisms (present bias, avoidance, mental accounting, emotional borrowing, balance-matching, scarcity/overload), each with a research-backed intervention used in the book.

### R3 — Indian regulation and borrower rights (T1 sources only)
Verify directly on rbi.org.in and official sites:
- ✔ RBI (Pre-payment Charges on Loans) Directions, 2025 (issued 2 July 2025). Verified: applies to loans **sanctioned or renewed on or after 1 January 2026**; bars pre-payment charges on floating-rate loans to individuals for non-business purposes (and for individuals/MSEs for business purposes, subject to conditions, lender categories and limits). **Consequence for the book: older loans, fixed-rate loans and some categories are not automatically covered. Write the "check your contract and sanction date" checklist accordingly.**
- ◻ RBI Key Facts Statement (KFS) and APR disclosure requirements for retail and MSME loans.
- ◻ RBI rules on floating-rate resets, EMI vs tenure options and conversion to fixed.
- ◻ RBI credit-card directions: minimum-due warning, interest and charges disclosure.
- ◻ RBI Fair Practices Code / recovery-agent conduct, and rules on release of original documents and charge satisfaction after full repayment (confirm the timeline and scope).
- ◻ Credit-information rules: free annual credit report, dispute process, correction timelines (CIBIL and other bureaus).
- ◻ RBI Integrated Ombudsman Scheme (confirm the current version and eligibility; the lender's grievance process comes first).
- ◻ RBI National Strategy for Financial Inclusion 2025–30 and RBI Financial Stability Report: verify any figure on household debt before quoting it, and the "repayments above half of income" language before using it as a rule of thumb.
- ◻ NCFE, SEBI and RBI financial-education material and RBI Financial Literacy Centres for debt counselling.
- ◻ Tax interactions (home-loan interest, education-loan interest): list only what is verified; otherwise say "ask a qualified tax professional."
Deliverable: a **Regulatory Fact Sheet** where each rule has: plain-English rule, who it covers, effective date, what it does NOT cover, source link. Anything uncertain is flagged `needs-review`.

### R4 — Personal-finance interventions that work (budgeting, tracking, commitment, nudges)
Seeds (◻ verify): 
- A meta-analysis of financial self-control strategies (budgeting, account monitoring, automation, friction) — find the exact paper and its effect size.
- Fernandes, Lynch & Netemeyer (2014), "Financial Literacy, Financial Education, and Downstream Financial Behaviors," *Management Science* (education alone has small effects, which is why this book is a *workbook with tasks*).
- Lusardi & Mitchell (2014), "The Economic Importance of Financial Literacy," *Journal of Economic Literature*; Lusardi & Tufano (2015) on debt literacy.
- Kuchler & Pagel (2021), "Sticking to Your Plan: The Role of Present Bias for Credit Card Paydown," *Journal of Financial Economics*.
- Commitment devices: Ariely & Wertenbroch (2002); Thaler & Benartzi (2004) Save More Tomorrow.
- Implementation intentions (Gollwitzer 1999), habit-formation timelines (Lally et al. 2010: do not claim "21 days"), goal-gradient and fresh-start effects.
- CFPB "Your Money, Your Goals" toolkit and Debt/Budget worksheets (worksheet **design** inspiration only).
Deliverable: a table mapping each intervention to a specific day or worksheet, with an honest effect-size note.

### R5 — Business, self-employed and irregular-income finance
Seeds (◻ verify):
- Drexler, Fischer & Schoar (2014), "Keeping It Simple: Financial Literacy and Rules of Thumb," *AEJ: Applied Economics* (simple rules help small-business owners more than complex training).
- McKenzie & Woodruff (2014), "What Are We Learning from Business Training and Entrepreneurship Evaluations around the Developing World?" *World Bank Research Observer*.
- Karlan & Valdivia (2011), business training for microfinance clients.
- Banerjee, Duflo, Glennerster & Kinnan (2015), "The Miracle of Microfinance? Evidence from a Randomized Evaluation," *AEJ: Applied* (Hyderabad, India).
- Research on working-capital management, cash-conversion cycle, owner withdrawals vs business money, and income volatility (e.g., US Financial Diaries / Morduch & Schneider; look for Indian analogues).
- SIDBI, RBI and MSME-ministry materials on MSME finance and credit; verify MSE definitions and any prepayment or credit-guarantee rules.
Deliverable: the business cash-flow module (Day 24 and toolkit): separate business/personal money, receivables, inventory, taxes/GST dues, owner draw, debt-service coverage, and a variable-income budget method.

### R6 — Lender communication, hardship and restructuring in India
- Verify what hardship, restructuring, moratorium, EMI-reschedule, part-payment (EMI vs tenure) and foreclosure options exist, by loan type and lender category (bank, NBFC, HFC, co-operative). Do not claim any concession exists unless T1/T2 supported.
- Settlement: effects on credit reporting, how it is recorded, written settlement terms, "no-dues" documents.
- UK MoneyHelper "talking to creditors" as a **script-structure inspiration only**; adapt all legal content to India.
- Recovery harassment: what regulated entities may and may not do; where to complain.
Deliverable: lender question sheet (10 questions), 3 call/email scripts, a log template, and an escalation ladder (lender → nodal/grievance officer → RBI Ombudsman → legal aid).

### R7 — Loan mathematics and calculators
- Specify and **unit-test** these: total debt, debt-repayment ratio, true monthly surplus, additional repayment capacity, principal reduction, EMI formula `EMI = P·r·(1+r)^n / ((1+r)^n − 1)`, amortisation schedule, effect of part-payment (reduce tenure vs reduce EMI), minimum-due-only credit-card payoff time, snowball vs avalanche simulation, debt-free date from a schedule (never total/EMI), interest saved by prepayment.
- Document assumptions (monthly compounding, day-count, reducing-balance vs flat-rate; many Indian consumer loans quote flat rates, so teach conversion to an effective rate and warn it is an approximation).
- Build reference implementations in Python with tests (`/calc`), then mirror them in the spreadsheet pack and cross-check results.
Deliverable: validated numbers for every worked example in the book.

### R8 — Instructional design and visual communication
- Find evidence-based guidance on workbook design: worked examples, retrieval and reflection, spacing, cognitive load, signalling, 2D diagram design, accessibility (contrast, colour-blind safe, large fill-in space, print-friendly), and fill-in form ergonomics for A4.
- Benchmark 8–10 existing debt/budget workbooks (Indian and international) and list what to copy structurally and what to avoid.
Deliverable: the **Style & Layout Guide** (page grid, margins, component library, icon set, illustration rules).

### R9 — Support resources, ethics and risk
- Verified India resources: RBI Financial Literacy Centres, credit-bureau free-report access, grievance routes, legal-services authorities, consumer forums, **mental-health helplines** (verify numbers and availability on official sites).
- Ethical risks: shame, harassment-related distress, scams ("loan waiver"/"settlement" frauds, predatory instant-loan apps), data privacy of worksheets, and over-claiming.
- Draft the full **Disclaimer** and "When this book is not enough" section.
Deliverable: resource pages and a risk register.

### R10 — Competitive and market scan (light)
- Compare Indian debt/budget ebooks, courses and apps; note pricing, promises, weaknesses. Use only to sharpen positioning and avoid cloned claims. Do **not** copy text.
Deliverable: a one-page positioning memo.

---

## 5. THE BOOK — FULL BLUEPRINT TO BUILD

### 5.1 Front matter
Welcome · What this programme can and cannot do · How to use this workbook (15 minutes a day) · The psychology of the loan loop · The MONEY LASER system · Your starting scorecard

### 5.2 The 30 days (each = lesson + visual + mission + worksheet + one measurable result + reflection)

**Week 1 — The Financial Truth**
1. Face the Numbers (loan inventory) · 2. The Total Debt Reality · 3. The Cost of Borrowing (APR, charges, schedules) · 4. Your EMI Burden Score (repayment ratio) · 5. Follow the Money (30-day transaction map) · 6. Find Your Money Leaks · 7. The Financial X-Ray (master dashboard)

**Week 2 — The Money Reset**
8. Give Every Rupee a Job (zero-based plan) · 9. The Subscription Kill Switch · 10. The 14-Day No-Emotional-Borrowing Challenge · 11. The EMI Protection Calendar · 12. The Lifestyle Leak Detector · 13. Build Your Emergency Buffer · 14. Your New Monthly Cash Flow

**Week 3 — The Repayment Engine**
15. Understand Your Loan Types · 16. The Avalanche Attack · 17. The Snowball Momentum Method · 18. Choose Your Money Laser Strategy (decision tree) · 19. The Prepayment Intelligence Guide · 20. Talk to Your Lender · 21. Your Debt-Free Timeline (amortisation)

**Week 4 — The Execution System**
22. Find Your Repayment Surplus · 23. Increase Your Money Power · 24. Business and Irregular Income Control · 25. The New Loan Prevention Protocol · 26. Your Credit Report Health Check · 27. The Financial Emergency Playbook · 28. The 30-Day Results Audit · 29. Your Next 90-Day Money Mission · 30. Your Debt-Free Operating System (signed commitment)

### 5.3 Back matter / toolkit
Master loan inventory · Monthly budget planner · Money-leak audit · EMI calendar · Snowball vs avalanche comparison · Prepayment comparison · Lender scripts and log · Credit-report checklist · Emergency-fund tracker · Monthly debt-progress tracker · 90-day execution calendar · Personal commitment page · Indian resources and support · Financial and legal disclaimer · **Bonus chapter: After the Last EMI** (closure letter, no-dues, document/charge release, credit-report check, redirecting EMI money, avoiding lifestyle inflation)

### 5.4 Daily chapter template (use for all 30 days, exact order)
```
DAY NN · WEEK N · <WEEK THEME>
<Chapter title>            <one-line hook>
1. The lesson            (≤ 200 words, plain language, one idea)
2. The visual            (one primary 2D diagram — see Section 9)
3. Today's mission       (one concrete task, ≤ 20 minutes, with exact steps)
4. Your worksheet        (fill-in table/calculator with example row)
5. Today's measurable result   ₹______ / % / date / count — a number the reader writes
6. Watch-out box         (one safety/accuracy caution tied to Section 2.2)
7. Reflection            (one question)
```
A page budget of 2 pages per day (lesson+visual / mission+worksheet) is typical; heavier days (3, 16–21, 24) may take 3.

### 5.5 Recurring example households (all numbers illustrative, labelled, code-verified)
Build 7 personas and use them consistently: (1) credit-card borrower, (2) three personal loans, (3) home-loan borrower, (4) vehicle-finance borrower, (5) self-employed/irregular income, (6) small business with working-capital debt, (7) borrower already in arrears. Each lesson uses the persona whose problem it best illustrates, never a one-size-fits-all example. No fake testimonials.

### 5.6 Required formulas (with worked examples and blank fields)
Total debt `D = ΣBᵢ` (track overdue amounts and fees separately, avoid double counting) · Debt-repayment ratio `DRR = monthly required debt payments ÷ monthly take-home income × 100` (illustrative: ₹24,000 ÷ ₹60,000 = 40%; a tracking indicator, not a universal threshold) · True monthly surplus `S = I − E − D − P` · Additional repayment capacity `A = S − R − B`, floored at zero · Money-leak total `L = Σ reducible expenses` · Principal reduction `opening principal − closing principal` (**not** the same as EMIs paid) · EMI and amortisation schedule · Debt-free date from the schedule (never total ÷ EMI) · Credit-card minimum-due illustration: an **illustrative calculation** showing months and total interest if only the minimum is paid, versus a fixed higher payment.

---

## 6. THE 20-PHASE PRODUCTION PLAN (write this to `/plan/PLAN.md`, then execute)

Each phase lists its deliverable and **exit gate** (a testable pass condition). You may split or merge phases if research demands, but you must keep ≥ 15 and ≤ 25 phases and keep gates.

| # | Phase | Deliverable | Exit gate |
|---|---|---|---|
| 1 | Repo, tooling, environment | Repo structure, fonts, build pipeline smoke test | A blank branded A4 PDF builds from source |
| 2 | Research swarm launch (R1–R10) | Memos, source tables | All 10 agents report; ≥ 80 sources catalogued |
| 3 | Source verification | Verified citation library (DOI/URL checked) | Every cited source opened and details confirmed |
| 4 | Claim ledger and regulatory fact sheet | `claim_ledger.csv`, Regulatory Fact Sheet | Zero unverified Indian regulatory claims remain "verified" |
| 5 | Evidence synthesis | "What works" brief; rule-of-thumb decisions | Conflicts between sources resolved or flagged |
| 6 | Calculator engine and tests | `/calc` Python library, unit tests | 100% tests pass; edge cases (zero rate, negative surplus) handled |
| 7 | Persona and worked-example data | 7 personas, verified numbers | Every number reproducible by script |
| 8 | Information architecture | Final TOC, page budget, cross-reference map | Reviewer confirms every Day-30 output has a source worksheet |
| 9 | Style and layout guide | Grid, components, icon set, accessibility rules | Sample pages pass contrast and print checks |
| 10 | 2D visual system | SVG component library (Section 9) | All ~25–30 diagrams render and pass colour-blind check |
| 11 | Front matter and psychology chapters | Intro, loan-loop, MONEY LASER | Tone review passes (no shaming, no overpromising) |
| 12 | Week 1 manuscript (Days 1–7) | Text, worksheets, visuals | Writing + accuracy review pass; **human checkpoint** |
| 13 | Week 2 manuscript (Days 8–14) incl. 14-day challenge | Same | Same |
| 14 | Week 3 manuscript (Days 15–21) | Same, with strategy decision tree | Strategy evidence box matches R1; math verified |
| 15 | Week 4 manuscript (Days 22–30) incl. business module | Same | Business cash-flow module reviewed against R5 |
| 16 | Toolkit, trackers, scripts, resources, bonus chapter | All back-matter pages | Printable on A4 with usable fill space |
| 17 | Companion spreadsheet pack | .xlsx/Sheets calculators mirroring the book | Outputs match the Python engine to the paisa |
| 18 | Full-book assembly and print PDF | Paginated PDF 75–100 pp, bookmarks, page numbers | Layout QA: no overflow, widows, clipped tables |
| 19 | Compliance, accuracy, readability and accessibility audit | Audit report, redlined fixes | All Section 2.2 rules checked page-by-page; `PASS` from 3 reviewers |
| 20 | Release package and reader-test kit | Final PDF, spreadsheets, claim ledger, changelog, reader-test script for 10–15 users, optional landing-page copy | **Human sign-off**; note that independent Indian finance and legal review is still required before sale |

**Optional phases 21–23 (only if the human approves):** single-page sales site with sticky mobile CTA; secure checkout and PDF delivery (webhook-verified payment, signature validation, duplicate-webhook protection, unique order ID, private file storage, time-limited download links, failed-payment and refund handling); analytics (landing conversion, checkout completion, refund rate, download success, Day-7 and Day-30 completion).

---

## 7. REVIEWER AGENTS (independent; do not let the author review its own work)

- **Accuracy Reviewer** — checks every number (re-run the code), every claim against the ledger.
- **Compliance Reviewer** — checks each Section 2.2 rule, disclaimers, no misleading promises.
- **Psychology and Tone Reviewer** — non-shaming, autonomy-supportive, no clinical claims, safe distress language.
- **Instructional Design Reviewer** — can a stressed first-time reader finish each day in ≤ 20 minutes? Is there exactly one measurable output per day?
- **Layout/Accessibility Reviewer** — print, contrast, colour-blind safety, font sizes (≥ 10 pt body), fill-in space.
- **Red-team Reviewer** — tries to find harmful advice: "what would happen if a person in arrears followed this literally?" Tests all seven personas.

Reviewers output `PASS` or `FAIL` plus line-referenced issues.

---

## 8. TECH APPROACH (use unless you can justify a better one)

- **Source of truth:** Markdown + YAML front matter per chapter in `/manuscript`; worksheet definitions as data (JSON/YAML) so the PDF and the spreadsheet pack are generated from the same definitions.
- **Visuals:** hand-authored **SVG components** (parametric where useful, e.g., money-flow Sankey-style diagram, progress bars), no stock photos, no raster illustrations, no copyrighted characters or logos. Embed fonts. Provide alt-text for each.
- **PDF build:** HTML + CSS paged media rendered to PDF via Chromium (Playwright) or WeasyPrint/Typst; A4 portrait; bleed-free; print-safe margins; PDF bookmarks and page numbers; optional AcroForm fillable fields as a stretch goal (keep a print-first design either way).
- **Math:** Python (`decimal` for money; round only at presentation), `pytest`, snapshot tests of worked examples.
- **Spreadsheets:** generate with openpyxl; formulas live, inputs highlighted; protect formula cells.
- **Reproducibility:** one command (`make book`) rebuilds PDF, spreadsheet pack and claim-ledger report.
- **Privacy:** the PDF is offline and collects no data; no tracking links inside the book.

---

## 9. 2D VISUAL SYSTEM — WHAT TO DRAW

Palette: Crimson `#A30F2D`, Action red `#E63B50`, Blush `#FFF2F3`, Ink `#252126`, plus a neutral grey scale and **one** supportive green and **one** amber for status (check colour-blind contrast; never rely on colour alone, always add labels or patterns).

Mandatory diagrams (minimum set; add more where it aids learning):
1. **The Loan Loop** — circular diagram: expense/emotion → short of cash → new loan → bigger EMI → less cash → repeat, with the intervention point marked.
2. **Money-flow map** — income splitting into Protect / Commitments / Stabilise / Direct.
3. **MONEY LASER** — ten-letter system as a laser beam focusing scattered coins.
4. **EMI burden gauge** — horizontal meter for the repayment ratio (label: "tracking indicator").
5. **Debt-stack / balance bars** — loans by size and rate side-by-side (to show snowball vs avalanche order).
6. **Money-leak waterfall** — income reduced by essential, required debt, optional, leakage.
7. **Leak categories icon grid** — 8 categories.
8. **Subscription audit** card layout.
9. **Spending-trigger loop** — Stop · Name · Check · Choose · Act.
10. **14-Day challenge calendar** with check-off cells.
11. **EMI calendar** (month view, due dates, reminders).
12. **Emergency buffer ladder** (starter → one month → three months, framed as a target not a mandate).
13. **Loan-type comparison matrix** (credit card, personal, home, vehicle, education, consumer-durable, business term, working capital, informal).
14. **Decision tree: "Where should the next rupee go?"**
15. **Snowball vs avalanche timeline** — two payoff curves on the reader's example numbers, with interest totals.
16. **Amortisation chart** — principal vs interest share over time.
17. **Prepayment effect** — reduce tenure vs reduce EMI comparison.
18. **Minimum-due trap chart** — months and total cost under minimum-only vs fixed payment.
19. **Lender-conversation flow** and escalation ladder.
20. **Consolidation checkpoint** — "when it helps / when it hurts."
21. **Credit-report anatomy** (sections and what to check).
22. **Emergency playbook flowchart** (income drop / sudden expense).
23. **Progress meter** — Day-1 vs Day-30 balance.
24. **90-day roadmap** (three month columns with review dates).
25. **Weekly money-meeting checklist**.
26. **Debt-free future plan** — EMI money redirected (anti-lifestyle-inflation).
27. **Business cash cycle** — receivables → inventory → payables → debt service.
28. **Day-header system** — consistent graphic per day/week with progress dots.

Rules: one primary visual per day; large type; generous white space; fill-in boxes ≥ 8 mm tall; numbers in tabular monospace; consistent icon stroke; no decorative clutter; test greyscale print.

---

## 10. REPO STRUCTURE

```
/plan        PLAN.md, STATUS.md, decisions.md
/research    R1_..R10_ (memos, sources), claim_ledger.csv, citations.bib
/calc        engine + tests
/data        personas.yaml, worksheets/*.yaml
/manuscript  front/, day01..day30/, toolkit/, bonus/
/visuals     svg/ components, alt-text.csv
/design      style-guide.md, tokens, templates (HTML/CSS)
/build       scripts, Makefile, output/ (PDF, xlsx)
/reviews     accuracy, compliance, psychology, instructional, layout, redteam
/release     final PDF, spreadsheets, changelog, reader-test kit
```

---

## 11. WHEN TO STOP AND ASK THE HUMAN
- A regulatory fact cannot be verified, but a chapter depends on it.
- Two T1 sources conflict.
- A reviewer fails the same item 3 times.
- A trademark, licensing or font-licence question arises.
- You want to change anything in Section 1 or Section 2.
- At the phase 12 checkpoint (Week 1 sample) — present Days 1–7 PDF pages for style approval before writing Days 8–30.

---

## 12. DEFINITION OF DONE
1. A single PDF (75–100 pp) matching Section 5 with all ~25–30 diagrams, all worksheets and the bonus chapter.
2. Companion spreadsheet pack whose outputs equal the Python engine.
3. Claim Ledger with **no** unverified regulatory claim presented as fact, and a bibliography of verified sources.
4. Six reviewer `PASS` reports.
5. A reader-test kit for 10–15 users with a success criterion: ≥ 80% can finish the loan inventory (Day 1) and compute their repayment surplus (Day 22) without help.
6. A final message listing: what was built, what remains unverified, and the exact items requiring **independent review by an Indian personal-finance professional and a legal reviewer before commercial sale.**

**Begin now with Phase 1 and Phase 2 (launch the research agents in parallel). Report after Phase 5 with the 15-line summary, then continue.**
