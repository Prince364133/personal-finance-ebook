# THIR30 — Mathematical Engine Specification, Formulas & 7 Indian Personas

> **Code Truth Rule:** Zero arithmetic in the ebook, diagrams, sales site, or Excel packs is computed mentally. All values come from `/calc` Python `decimal.Decimal` modules (`ROUND_HALF_UP` at final display only) verified by `pytest`.

---

## 1. Core Financial Formulas & Edge-Case Rules

### F-01: Total Consolidated Debt (`D`)
$$D = \sum_{i=1}^{k} B_i$$
- Track **Unbilled/Regular Principal Balance** separately from **Overdue Arrears / Penal Interest / Late Fees** so consolidated totals never double-count accrued penalties against EMI schedules.

### F-02: Debt Repayment Ratio (`DRR` — Tracking Indicator)
$$\text{DRR (\%)} = \left(\frac{\sum \text{Required Monthly Debt Payments}}{I_{\text{net}}}\right) \times 100$$
- **Inputs:** Sum of all fixed monthly loan EMIs + minimum required monthly credit-card payments; `I_net` = monthly net take-home cash inflow (or trailing 3-month conservative baseline for variable earners).
- **Worked Illustrative Anchor:** `₹24,000 ÷ ₹60,000 × 100 = 40.0%`.
- **Edge Case:** If `I_net <= 0`, flag `"Immediate Income / Crisis Triage"` instead of dividing by zero. Frame explicitly as an internal tracking indicator (noting microfinance statutory 50% rule & bank 40%–50% underwriting FOIR norms).

### F-03: True Monthly Surplus (`S`) & Additional Repayment Capacity (`A`)
$$S = I_{\text{net}} - E_{\text{essential}} - D_{\text{min}} - P_{\text{obligatory}}$$
$$A = \max(0,\; S - R_{\text{buffer}} - B_{\text{living\_cap}})$$
- Where:
  - `E_essential`: Food, rent/utilities, health/medicine, school essentials, insurance protection, core commute.
  - `D_min`: All mandatory monthly EMIs and card minimums (NEVER zeroed out to divert cash!).
  - `P_obligatory`: Fixed family support / statutory taxes (`GST` / `TDS` reserves for self-employed).
  - `R_buffer`: Monthly transfer to starter emergency mini-buffer until target met.
  - `B_living_cap`: Modest guilt-free personal/discretionary sanity allowance (`0` in extreme crisis weeks, small cap normally to prevent binge relapses).
- **Edge Case:** If `S < 0` (structural deficit): `A = 0` cleanly; route directly to Day 09/12 leak cuts + Day 23 income expansion + Day 20 lender restructuring (`do NOT invent fake surplus`).

### F-04: Monthly Money-Leak Total (`L`)
$$L = \sum_{j=1}^{m} \text{Reducible\_Spend}_j$$
- Annualized Leak Impact Box: `L_annual = L × 12` (shown purely as opportunity cost saved for debt principal, e.g., `₹1,500/month` in idle subscriptions + food convenience = `₹18,000/year`).

### F-05: True Principal Reduction (`ΔP`)
$$\Delta P = P_{\text{opening}} - P_{\text{closing}}$$
- **Explicit Distinction:** Teach why `Total EMIs Paid` (`₹15,000 × 6 = ₹90,000`) ≠ `Principal Reduction` (`₹14,800` in early years of a 20-year home loan due to reducing-balance interest amortization).

### F-06: Standard Reducing-Balance EMI & Full Month-by-Month Amortization
$$\text{EMI} = \frac{P \cdot r \cdot (1+r)^n}{(1+r)^n - 1}$$
- Where `r = annual_rate / (12 × 100)` and `n` = remaining tenure months.
- **Zero-Rate Case (`r == 0`, e.g., genuine 0%-EMI consumer durable or family interest-free loan):** Handle cleanly via simple `P / n`.
- **Iteration Step (`t = 1..n`):**
  - `interest_t = balance_{t-1} * r`
  - `principal_t = min(balance_{t-1}, payment_t - interest_t)`
  - `balance_t = balance_{t-1} - principal_t`
- **Debt-Free Date Rule:** Compute exact payoff month index directly from loop termination when `balance_t <= 0` — **NEVER divide `Total_Debt / Current_EMI`**, which silently ignores compounding interest!
- **Negative Amortization Guard:** Check `if payment <= balance * r` (can happen with tiny minimum card payments + GST/penal charges): raise explicit warning flag `"Payment fails to cover monthly interest — balance grows."`

### F-07: Prepayment Comparison Engine (Reduce Tenure vs Reduce EMI)
- Simulate exact month `t = k` lump-sum or recurring extra principal payment (`P_prepay`):
  - Track **Path A (`Keep EMI constant -> Cut Tenure`)** vs **Path B (`Keep Tenure constant -> Lower EMI`)**.
  - Output exact rupee difference in remaining total interest paid + months shaved + pre-payment fee break-even if non-floating / pre-Jan-2026 contract penalty applies (`prepay_fee = P_prepay * penalty_pct * (1 + gst)`).

### F-08: Credit Card Minimum-Amount-Due (`MAD`) Compounding Illustration
- Show **fixed Indian card balance example** (e.g., `₹80,000` at `3.5%/month` ≈ `42% nominal APR` + illustrative `18% GST` on interest if modeled transparently, stating exact assumptions!):
  - Track **Minimum-only (`max(5% of balance, ₹200)`)** vs **Fixed ₹6,000/month** payment (showing total months to ₹0 and total interest paid in ₹). Note losing interest-free grace period on any new swipes while balance carries over!

### F-09: Effective Reducing Rate Approximation for "Flat-Rate" Quotes
- Teach Day 03 & Day 15 caution: many Indian two-wheeler / gold / consumer loans quote a **"10% flat rate"**, meaning interest is charged on initial `P` throughout tenure even as principal declines. Provide exact IRR / effective APR calculation (`scipy`/binary-search exact rate `r_eff` from `P, EMI, n`) in `/calc`, plus a simple workbook warning ratio (`Effective reducing APR ≈ 1.8×–1.95× quoted flat rate for 1–3 yr loans`, explicitly labeled **approximation — always request KFS APR**).

---

## 2. Companion Spreadsheet Parity Rule (`.xlsx`)
- Generated programmatically via `openpyxl` from the SAME YAML/JSON schemas as the workbook worksheets:
  1. `01_Loan_Inventory_DRR.xlsx`
  2. `02_Money_Flow_and_Leaks.xlsx`
  3. `03_Snowball_vs_Avalanche_Simulator.xlsx`
  4. `04_Prepayment_and_Credit_Card_Trap.xlsx`
  5. `05_90_Day_Execution_and_Emergency_Tracker.xlsx`
- **Rule:** Editable input cells shaded Blush (`#FFF2F3`), formula output cells protected/locked (`tabular` ₹ currency formatting), cross-tested in `pytest` against Python `Decimal` outputs to `₹0.01`.

---

## 3. Seven Authentic Indian Personas (Recurring Across Days 01–30)

All persona scenarios are clearly tagged **`[Illustrative Persona]`** — zero fake customer testimonials.

| # | Name & Profile | Net Income | Debt Mix & Key Pressure | Teaching Moment Used In |
|---|---|---|---|---|
| **P-1** | **Rohan (29, Pune IT Analyst)** | `₹65,000/mo` | Credit Card revolving `₹1,10,000` (~`39.6%` APR) + BNPL `₹18,000` | Credit card MAD trap (Day 03), 14-day impulse pause (Day 10), Avalanche high-APR win |
| **P-2** | **Ananya (33, Bengaluru Marketing Lead)** | `₹85,000/mo` | 3 Personal Loans (`₹45,000 @ 14%`, `₹1,80,000 @ 16%`, `₹3,20,000 @ 13.5%`) | Gathering messy EMIs (Day 01), Avoiding Balance-Matching, Snowball vs Avalanche (`Day 16–18`) |
| **P-3** | **Vikram & Priya (38, Ahmedabad Salaried Couple)** | `₹1,40,000/mo` | `₹25,00,000` Floating Home Loan (`@ 8.75%`, 18 yrs left) + `₹1,50,000` top-up | Why you can't clear ₹25L in 30 days; Amortization split (Day 03/21); Prepayment tenure-cut + Jan 2026 RBI rules (Day 19) + Closing Docs Bonus Ch. |
| **P-4** | **Karthik (31, Chennai Logistics Supervisor)** | `₹52,000/mo` | Vehicle Loan (`₹4,20,000`, quoted *"9.5% flat rate"*) + Consumer Durable `₹32,000` | Flat-rate vs Effective KFS APR trap (Day 03/15), EMI Calendar vs payday bounce protection (Day 11) |
| **P-5** | **Neha (27, Freelance UX Designer, Mumbai)** | Irregular (`₹35k–₹95k/mo`) | Education Loan `₹3,50,000` + Credit Card `₹60,000` | Baseline conservative income budgeting, Buffer first (`Day 13`), Variable income allocation (`Day 24`) |
| **P-6** | **Suresh (41, Surat Textile Trader — MSME)** | `₹1,10,000` avg cash draw | Overdraft `₹4,00,000` + Machinery Term Loan `₹6,50,000` | Separating business cash flow vs household draw (`Day 24`), MSE floating prepayment eligibility (Day 19) |
| **P-7** | **Deepak (36, Jaipur Sales Executive — In Arrears)** | `₹42,000/mo` | `2` Personal Loans + `2` Cards with 45-day missed EMIs & recovery calls | **Safety Red-Team Persona:** Immediate Triage (`Day 01/04/20/27`), Lender Hardship Scripts, RBI Recovery Conduct + `RB-IOS` escalation, `FLC` & `NALSA 15100` routing |
