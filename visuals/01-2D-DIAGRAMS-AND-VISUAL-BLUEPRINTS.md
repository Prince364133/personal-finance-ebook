# THIR30 — 2D Flat Vector Diagram & Visual Blueprint Specification (All 28 Diagrams)

> **Visual Standard:** 100% hand-authored flat 2D SVGs (`viewBox` scaled cleanly to `178mm` printable width or compact `84mm` inset cards). Zero stock photos, zero AI raster hallucinations inside chapters, zero cartoon mascots, zero 3D bevels. Every diagram teaches ONE clear idea in ≤ 5 seconds with large sans/mono labels and embedded accessible alt-text.

---

## 1. Visual Architecture Rules

1. **One Primary Visual Per Day + Front/Back Matter Anchors:** Every daily chapter has exactly one intentional diagram mapped cleanly to its lesson and formula.
2. **Structural Palette Only:** Uses Crimson (`#A30F2D`), Action Red (`#E63B50`), Blush (`#FFF2F3`), Ink (`#252126`), Neutral Greys (`#F6F5F7` / `#D7D2D9`), plus accessible Status Green (`#166534`) & Amber (`#92400E`).
3. **Greyscale & Colorblind Redundancy:** Differences between curves/series ALWAYS combine hue + stroke style (solid vs dashed vs dotted) + shape marker + inline text label.
4. **Typography Inside SVGs:** Labels ≥ `11px` at print size; numerals strictly monospace tabular.

---

## 2. Signature Visual Blueprints (Schematic Geometry)

### SVG-01: The Loan Loop (With Exact Intervention Breakpoint)
*Used in Front Matter, Day 01, & Sales Website Section 3*

```
   [ Unexpected Expense / Emotional Impulse ]
             │                    ▲
             ▼                    │ (Repeat cycle)
    [ Short on Cash Before ]      │
    [     Month End        ]      │
             │                    │
             ▼                    │
    [ Quick New Loan / BNPL ]     │
    [  / Credit Card Rollover ]   │
             │                    │
             ▼                    │
     [ Bigger Monthly EMI ] ──────┴──► [ Less Free Cash Next Month ]
                                             │
                 ─── X BREAKPOINT ───────────┘
                 (Day 10 Cooling Pause + Day 13 Starter Buffer)
```
- **Visual styling:** Circular 5-node clean vector loop (`stroke-width: 2.5px`) in Ink `#252126` & Crimson `#A30F2D`, with one crisp dashed gold/green shield badge marking the exact intervention breakpoint (`DAY 10–13`).

### SVG-03: The MONEY LASER System Funnel
*Used in Front Matter & Website Section 4*

```
  [ Scattered Money ]                  [ LASER BEAM ]              [ Focused Result ]
   ○ UPI Snacks   ○ Subscriptions ───┐
   ○ Random EMIs  ○ Impulse Spend ───┼──► [ DISCOVER -> CONTROL -> STRATEGISE -> EXECUTE ] ──► Target Debt Balance
   ○ Late Fees    ○ High-APR Card ───┘                                                       (Drops Rapidly)
```
- **Visual styling:** Left side shows 6 small unaligned rupee coins drifting outward in pale grey/red; center converging crimson trapezoid lens labeled with the 5 macro / 10 letter stages; right side concentrates one solid thick arrow `#A30F2D` hitting the single target debt bar.

### SVG-14: Decision Tree — "Where Should Your Next Rupee Go?"
*Used in Day 18 (Core Strategy Rule)*

```
                [ Rs. 1,000 Surplus Arrives ]
                             │
         Q1: Essentials (Food, Rent, Health, Utilities) paid?
             ├── NO  ──► Fund Essentials FIRST (Stop)
             ▼ YES
         Q2: Overdue EMI / Default / Collateral / Legal risk?
             ├── YES ──► Cure Arrears & Call Lender FIRST
             ▼ NO
         Q3: All contractual minimum EMIs current?
             ├── NO  ──► Pay Required Minimums FIRST
             ▼ YES
         Q4: Starter Emergency Mini-Buffer (< 1 month goal) built?
             ├── NO  ──► Route Share to Buffer Until Target Met
             ▼ YES
       [ DIRECT 100% EXTRA TO #1 PRIORITY TARGET DEBT (Avalanche vs Snowball) ]
```

---

## 3. Complete Catalog of All 28 Mandatory SVG Diagrams

| ID | Filename | Placement | Diagram Type & Visual Encoding | Exact Learning Objective |
|---|---|---|---|---|
| **V-01** | `v01-loan-loop.svg` | Intro & Site | 5-node circular system diagram w/ highlighted break gate | Reader sees debt as a mechanical cash-flow loop, not personal failure |
| **V-02** | `v02-money-flow-map.svg` | Day 05 & Intro | 4-lane Sankey-style horizontal flow diagram (`Protect / Commitments / Stabilise / Direct`) | Shows total take-home income split by structural job |
| **V-03** | `v03-money-laser-funnel.svg` | Intro & Site | Converging prism diagram concentrating scattered coins into one beam | Visualizes why concentrated repayment beats random payments |
| **V-04** | `v04-emi-burden-gauge.svg` | Day 04 | Horizontal 0%–100% segmented meter (`<30% Comfortable`, `30–40% Moderate`, `40–50% Tight`, `>50% High Stress`) labeled *"Tracking Indicator — Not a Legal Rule"* | Turns raw `DRR%` into an instant stress temperature check |
| **V-05** | `v05-debt-stack-bars.svg` | Day 02 & Day 16 | Side-by-side paired horizontal bar chart (`Balance ₹` on left vs `APR %` on right for 4 debts) | Exposes high-rate small cards hiding inside larger balance stacks |
| **V-06** | `v06-money-leak-waterfall.svg` | Day 07 & Day 06 | Step-down waterfall chart subtracting Essentials -> EMIs -> Leaks -> True Remaining Surplus | Shows why ₹60,000 salary drops to negative before the 20th |
| **V-07** | `v07-leak-categories-grid.svg` | Day 06 | 8-tile geometric icon grid (`Convenience, Subscriptions, Impulse, Late Fees, Transport, Household, Social, Business Mixing`) | Helps readers scan 30 days of UPI history without forgetting categories |
| **V-08** | `v08-subscription-audit-cards.svg` | Day 09 | Compact Keep / Pause / Cancel triad card layout with yearly `× 12` multiplier badge | Shows ₹299/mo OTT leaks = ₹3,588/yr principal fuel |
| **V-09** | `v09-spending-trigger-loop.svg` | Day 10 | 5-step horizontal interrupt sequence: `STOP (24h/72h) · NAME · CHECK · CHOOSE · ACT` | Equips stressed buyers with an actionable pause sequence |
| **V-10** | `v10-14-day-challenge-grid.svg` | Day 10 | Crisp 2×7 (14-day) numbered checkbox matrix + streak rule badge | Provides tangible visual streak tracker for Day 10–23 |
| **V-11** | `v11-emi-calendar-layout.svg` | Day 11 | Clean 31-day monthly grid distinguishing Salary Credit Day (`Green Flag`), Auto-Debit EMI Days (`Crimson Shield`), Buffer Cushion Day (`+2 Days Prior`) | Eliminates accidental NSF / bounce charges by syncing paydays & EMIs |
| **V-12** | `v12-emergency-buffer-ladder.svg` | Day 13 | 3-rung ascending step diagram (`Step 1: Mini ₹10k–₹15k` -> `Step 2: 1-Month Essentials` -> `Step 3: 3-Month Stability`) | Frames emergency reserves calmly as staged targets, not overwhelming perfection |
| **V-13** | `v13-loan-type-matrix.svg` | Day 15 | 2D Comparison Grid across 9 Indian products (Card, PL, Home, Auto, Education, Consumer Durable, Business Term, Working Capital, Informal) by Secured status, Typical Rate Band, & Risk Priority | Stops readers treating a 9% home loan like a 40% credit card |
| **V-14** | `v14-next-rupee-decision-tree.svg` | Day 18 | Vertical YES/NO flowchart from Essentials -> Arrears -> Minimums -> Buffer -> Priority Strategy | Prevents premature overpayment at the expense of rent/EMIs |
| **V-15** | `v15-snowball-vs-avalanche-curves.svg` | Day 18 | Dual payoff curve comparing Persona 2's 3-loan payoff month & total rupee interest (`Solid Crimson = Avalanche` vs `Dashed Slate = Snowball`) | Makes interest cost vs quick-win trade-off 100% transparent |
| **V-16** | `v16-amortisation-split-bars.svg` | Day 03 & Day 21 | Stacked bar progression across Years 1, 5, 10, 15, 20 of an illustrative ₹25L home loan (`Interest Share` vs `Principal Share`) | Explains why early EMIs feel like principal barely moves |
| **V-17** | `v17-prepayment-tenure-vs-emi.svg` | Day 19 | Paired two-path visual comparing `1 extra EMI / yr -> Tenure Cut` vs `Reduce EMI` total interest difference | Shows why tenure reduction wins mathematically when cash flow allows |
| **V-18** | `v18-minimum-due-trap-chart.svg` | Day 03 | Curve comparing `Pay 5% Minimum Due Only` (multi-year plateau + exploding total paid) vs `Fixed Monthly Payment` | Visualizes RBI's credit-card Minimum Amount Due warning in rupees |
| **V-19** | `v19-lender-escalation-ladder.svg` | Day 20 | 4-tier upward escalation stairway: `Servicing Branch/Call` -> `Nodal Grievance Officer (30-day wait)` -> `RBI Ombudsman RB-IOS 2026 (cms.rbi.org.in / 14448)` -> `NALSA Legal Aid / Court` | Teaches legal escalation without hostility or avoidance |
| **V-20** | `v20-consolidation-checkpoint.svg` | Day 20 | Balanced scale diagram: `When Consolidation Helps (Lower APR + Closed Old Cards + Shorter/Equal Total Interest)` vs `When It Hurts (Fees + Longer Tenure + Re-Spending)` | Enforces Safety Rule S-05 & S-06 visually |
| **V-21** | `v21-credit-report-anatomy.svg` | Day 26 | 4-block annotated blueprint diagram of an Indian CIC report (`Personal/KYC · Active/Closed Accounts · DPD Grid · Enquiries`) + `₹100/day dispute badge` | Demystifies CIBIL/CIC reports cleanly without promising score jumps |
| **V-22** | `v22-emergency-playbook-flow.svg` | Day 27 | Two-branch contingency flowchart (`Branch A: Income Drop / Job Loss` vs `Branch B: Sudden Medical / Family Bill`) | Replaces panic borrowing with calm lender contact + expense triage |
| **V-23** | `v23-day1-vs-day30-meter.svg` | Day 28 | Before/After horizontal delta bars (`Clarity Score`, `Leaks Stopped ₹`, `DRR %`, `Buffer ₹`, `Priority Target Identified`) | Gives visible Day-30 verification of what reader actually accomplished |
| **V-24** | `v24-90-day-roadmap-columns.svg` | Day 29 | 3-column horizontal calendar grid (`Month 1: Stabilise · Month 2: Accelerate · Month 3: Review & Lock`) | Anchors Day 31–120 post-workbook consistency |
| **V-25** | `v25-weekly-money-meeting-card.svg` | Day 30 | 4-box Sunday 15-minute ritual card (`Check Balances · Verify Next Week EMIs · Log Leaks · Transfer Surplus`) | Visualizes the repeatable maintenance habit |
| **V-26** | `v26-after-last-emi-redirect.svg` | Bonus Ch. | Split fork arrow showing freed ₹15,000 EMI routed `70% -> Emergency / Goal Fund` + `30% -> Mindful Enjoyment` instead of `100% -> Lifestyle Inflation` | Protects hard-won debt freedom after closure |
| **V-27** | `v27-business-cash-cycle.svg` | Day 24 | Rectangular cycle for traders/freelancers: `Business Revenue -> Separate Business Buffer -> Receivables/Payables -> Owner Fixed Draw -> Personal Household EMIs` | Stops small-business/personal account mixing |
| **V-28** | `v28-day-header-progress-system.svg` | Global Layout | Compact top banner template (`Week 1..4` pill + 30-dot micro-progress bar + current Day highlight) | Spatial orientation anchor across all 30 days |

---

## 4. Alt-Text Inventory Policy
Every SVG in `/visuals/svg/` must pair with a descriptive entry in `/visuals/alt-text.csv` summarizing the concrete numbers, categories, and key takeaway shown — never generic alt text like `"Chart 1"`.
