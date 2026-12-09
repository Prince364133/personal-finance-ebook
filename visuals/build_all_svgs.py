"""Build all 28 colorblind-safe, print-ready 2D flat vector SVGs for THIR30."""

from __future__ import annotations

import csv
import html
from pathlib import Path
import sys
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "visuals"))

from build_week1_svgs import (
    PAL,
    build_v01_loan_loop,
    build_v02_money_flow,
    build_v03_money_laser,
    build_v04_emi_burden_gauge,
    build_v05_debt_stack_bars,
    build_v06_waterfall,
    build_v07_leak_grid,
    build_v16_amortisation_split,
    build_v18_mad_trap,
    wrap_svg,
)

SVG_DIR = ROOT / "visuals" / "svg"


def build_v08_subscription_cards() -> str:
    cols = [
        ("KEEP (Active Value)", "Used 3x+/week; essential work", "Retain cleanly", "₹0 wasted/mo", PAL["green_bg"], PAL["green"], "✓"),
        ("PAUSE (Seasonal)", "Idle gym/cloud this quarter", "Pause 90 days", "Free ~₹450/mo", PAL["amber_bg"], PAL["amber"], "II"),
        ("CANCEL TODAY", "Duplicate OTT / dormant app", "Revoke AutoPay:", "Save ₹15,588/yr", PAL["blush"], PAL["crimson"], "×"),
    ]
    cards = []
    for i, (head, desc, foot1, foot2, bg, stroke, mark) in enumerate(cols):
        x = 22 + i * 228
        cards.append(
            f'  <rect x="{x}" y="54" width="218" height="134" rx="6" fill="{bg}" stroke="{stroke}" stroke-width="1.5"/>\n'
            f'  <text x="{x+12}" y="76" font-size="11" font-family="Manrope,sans-serif" font-weight="800" fill="{stroke}">{html.escape(mark)} {html.escape(head)}</text>\n'
            f'  <text x="{x+12}" y="98" font-size="9.5" class="sub">{html.escape(desc)}</text>\n'
            f'  <line x1="{x+12}" y1="132" x2="{x+206}" y2="132" stroke="{stroke}" stroke-opacity="0.35"/>\n'
            f'  <text x="{x+12}" y="154" font-size="9.5" class="label">{html.escape(foot1)}</text>\n'
            f'  <text x="{x+12}" y="172" font-size="10" class="mono" fill="{PAL["ink"]}">{html.escape(foot2)}</text>'
        )
    body = f"""
  <text x="360" y="28" text-anchor="middle" font-size="14" class="title">SUBSCRIPTION KILL SWITCH — DECIDE IN 15 MINUTES</text>
  {''.join(cards)}
"""
    return wrap_svg(720, 206, "V-08 Subscription Audit Decision Cards", "Three-column decision triad: Keep active subscriptions, Pause seasonal items, and Cancel forgotten auto-debits.", body)


def build_v09_spending_trigger_loop() -> str:
    steps = [
        ("1. STOP", "24h (&lt;₹2k) pause", "72h (&gt;=₹2k) wait", PAL["crimson"], PAL["white"]),
        ("2. NAME", "Stress, fatigue,", "or FOMO trigger", PAL["blush"], PAL["ink"]),
        ("3. CHECK", "Does it delay", "Target #1 exit?", PAL["blush"], PAL["ink"]),
        ("4. CHOOSE", "True essential vs", "reducible want", PAL["amber_bg"], PAL["amber"]),
        ("5. ACT", "Route skipped ₹", "to Buffer / Loan", PAL["green_bg"], PAL["green"]),
    ]
    nodes = []
    for i, (t, s1, s2, bg, fg) in enumerate(steps):
        x = 18 + i * 140
        border = fg if bg != PAL["crimson"] else PAL["ink"]
        sub_col = PAL["blush"] if bg == PAL["crimson"] else PAL["slate"]
        nodes.append(
            f'  <rect x="{x}" y="62" width="124" height="90" rx="6" fill="{bg}" stroke="{border}" stroke-width="1.5"/>\n'
            f'  <text x="{x+62}" y="86" text-anchor="middle" font-size="11.5" font-family="Manrope,sans-serif" font-weight="800" fill="{fg}">{t}</text>\n'
            f'  <text x="{x+62}" y="110" text-anchor="middle" font-size="9.5" class="sub" style="fill:{sub_col};">{s1}</text>\n'
            f'  <text x="{x+62}" y="126" text-anchor="middle" font-size="9.5" class="sub" style="fill:{sub_col};">{s2}</text>'
        )
        if i < 4:
            nodes.append(f'  <text x="{x+132}" y="110" text-anchor="middle" font-size="14" class="mono" fill="{PAL["crimson"]}">→</text>')
    body = f"""
  <text x="360" y="28" text-anchor="middle" font-size="14" class="title">THE 5-STEP IMPULSE-BORROWING CIRCUIT BREAKER</text>
  <text x="360" y="45" text-anchor="middle" font-size="9.5" class="sub">Implementation Intention: &quot;IF I feel an urge for non-essential credit, THEN I run Steps 1–5.&quot;</text>
  {''.join(nodes)}
"""
    return wrap_svg(720, 174, "V-09 Five-Step Impulse Pause Sequence", "Five horizontal boxes showing Stop, Name, Check, Choose, and Act to break emotional borrowing.", body)


def build_v10_14_day_challenge() -> str:
    cells = []
    for d in range(1, 15):
        col = (d - 1) % 7
        row = (d - 1) // 7
        x = 26 + col * 96
        y = 66 + row * 68
        cells.append(
            f'  <rect x="{x}" y="{y}" width="86" height="56" rx="6" fill="{PAL["blush"]}" stroke="{PAL["crimson"]}" stroke-width="1.3"/>\n'
            f'  <text x="{x+10}" y="{y+20}" font-size="10" class="mono" fill="{PAL["crimson"]}">DAY {d:02d}</text>\n'
            f'  <rect x="{x+58}" y="{y+10}" width="16" height="16" rx="3" fill="{PAL["white"]}" stroke="{PAL["ink"]}" stroke-width="1.2"/>\n'
            f'  <text x="{x+10}" y="{y+44}" font-size="8.5" class="mono" fill="{PAL["slate"]}">₹_____</text>'
        )
    body = f"""
  <text x="360" y="28" text-anchor="middle" font-size="14" class="title">14-DAY NO-EMOTIONAL-BORROWING STREAK GRID</text>
  <text x="360" y="45" text-anchor="middle" font-size="9.5" class="sub">Tick each day passed without BNPL, credit swipe, or unplanned app top-up (medical/food essentials exempt)</text>
  {''.join(cells)}
"""
    return wrap_svg(720, 214, "V-10 14-Day No-Emotional-Borrowing Challenge Grid", "Fourteen check-off boxes split across two rows of seven days with space to record rupees saved from paused impulses.", body)


def build_v11_emi_calendar() -> str:
    days = []
    highlights = {
        1: ("Salary In", PAL["green_bg"], PAL["green"]),
        3: ("BNPL Due", PAL["blush"], PAL["crimson"]),
        5: ("PL A EMI", PAL["blush"], PAL["crimson"]),
        10: ("Cushion Check", PAL["amber_bg"], PAL["amber"]),
        12: ("Card Due", PAL["blush"], PAL["crimson"]),
        15: ("PL C EMI", PAL["blush"], PAL["crimson"]),
    }
    for d in range(1, 29):
        col = (d - 1) % 7
        row = (d - 1) // 7
        x = 24 + col * 96
        y = 58 + row * 46
        lbl, bg, stroke = highlights.get(d, ("", PAL["white"], PAL["border"]))
        days.append(
            f'  <rect x="{x}" y="{y}" width="88" height="38" rx="4" fill="{bg}" stroke="{stroke}" stroke-width="1.2"/>\n'
            f'  <text x="{x+8}" y="{y+15}" font-size="9.5" class="mono" fill="{PAL["ink"]}">{d:02d}</text>\n'
            f'  <text x="{x+8}" y="{y+30}" font-size="8" class="label" style="fill:{stroke};">{lbl}</text>'
        )
    body = f"""
  <text x="360" y="26" text-anchor="middle" font-size="14" class="title">EMI PROTECTION CALENDAR [Sync Paydays &amp; NACH Auto-Debits]</text>
  <text x="360" y="42" text-anchor="middle" font-size="9" class="sub">Maintain 48-hour pre-EMI cash buffer so zero bounce penalties or bureau DPD flags trigger</text>
  {''.join(days)}
"""
    return wrap_svg(720, 254, "V-11 Monthly EMI Protection Calendar", "Monthly grid highlighting salary credit date, EMI auto-debit dates, and 48-hour cushion verification days.", body)


def build_v12_emergency_ladder() -> str:
    rungs = [
        (46, 134, 180, 56, "RUNG 1: STARTER MINI-BUFFER", "₹10,000 – ₹15,000 Target", "Stops minor medical/vehicle/utility emergencies from forcing a new app loan", PAL["amber_bg"], PAL["amber"]),
        (250, 94, 210, 96, "RUNG 2: 1-MONTH SHIELD", "1 × Essential + Min Dues", "Stabilizes variable/freelance cash swings cleanly", PAL["blush"], PAL["crimson"]),
        (484, 54, 210, 136, "RUNG 3: 3-MONTH STABILITY", "3 × Protected Baseline Floor", "Long-term resilience target once high-APR debt falls", PAL["green_bg"], PAL["green"]),
    ]
    steps_svg = []
    for x, y, w, h, title, amt, desc, bg, stroke in rungs:
        steps_svg.append(
            f'  <rect x="{x}" y="{y}" width="{w}" height="{h}" rx="6" fill="{bg}" stroke="{stroke}" stroke-width="1.5"/>\n'
            f'  <text x="{x+10}" y="{y+20}" font-size="9.5" font-family="Manrope,sans-serif" font-weight="800" fill="{stroke}">{title}</text>\n'
            f'  <text x="{x+10}" y="{y+37}" font-size="10.5" class="mono" fill="{PAL["ink"]}">{amt}</text>'
        )
    body = f"""
  <text x="360" y="26" text-anchor="middle" font-size="14" class="title">3-RUNG EMERGENCY BUFFER LADDER (Staged Target, Never Skip EMIs)</text>
  <text x="360" y="41" text-anchor="middle" font-size="9" class="sub">Funded strictly from leak cuts &amp; surplus — builds calm immunity against surprise expenses</text>
  {''.join(steps_svg)}
  <text x="360" y="208" text-anchor="middle" font-size="9" class="label">Rule S-01: Pay minimums first. Keep Starter Buffer intact unless genuine emergency strikes.</text>
"""
    return wrap_svg(720, 224, "V-12 Emergency Buffer Staged Ladder", "Ascending 3-step ladder showing Starter Mini-Buffer ₹10k-15k, 1-Month Shield, and 3-Month Stability target.", body)


def build_v13_loan_matrix() -> str:
    rows = [
        ("Credit Card Revolver", "Unsecured", "36%–45% APR", "P1 — Urgent (if current)", PAL["blush"], PAL["crimson"]),
        ("App / Consumer BNPL / Flat", "Unsecured", "18%–36% Eff.", "P1/P2 — Check KFS APR", PAL["blush"], PAL["crimson"]),
        ("Unsecured Personal Loan", "Unsecured", "12%–22% APR", "P2 — High Priority", PAL["amber_bg"], PAL["amber"]),
        ("Vehicle / Business Loan", "Secured/Hybrid", "9%–18% APR", "P2/P3 — Protect Asset", PAL["muted"], PAL["ink"]),
        ("Education Loan", "Unsecured/Sec.", "8.5%–12% APR", "P3 — Check Sec 80E w/ CA", PAL["muted"], PAL["ink"]),
        ("Floating Home Loan", "Secured Asset", "8.2%–9.5% APR", "P4 — Steady Prepay After High APR", PAL["green_bg"], PAL["green"]),
        ("Informal / Overdue Arrears", "Legal/Social Risk", "Varies / Penalties", "TRIAGE FIRST (Safety Rule S-08)", PAL["blush"], PAL["crimson"]),
    ]
    r_svg = []
    y = 66
    for prod, sec, rate, prio, bg, fg in rows:
        r_svg.append(
            f'  <rect x="20" y="{y}" width="680" height="24" rx="3" fill="{bg}"/>\n'
            f'  <text x="28" y="{y+16}" font-size="9.5" class="label">{prod}</text>\n'
            f'  <text x="225" y="{y+16}" font-size="9" class="sub">{sec}</text>\n'
            f'  <text x="340" y="{y+16}" font-size="9.5" class="mono">{rate}</text>\n'
            f'  <text x="485" y="{y+16}" font-size="9" font-family="Manrope,sans-serif" font-weight="800" fill="{fg}">{prio}</text>'
        )
        y += 28
    body = f"""
  <text x="360" y="26" text-anchor="middle" font-size="14" class="title">INDIAN LOAN-TYPE RISK &amp; PRIORITY MATRIX (Not All Debt Is Equal)</text>
  <text x="28" y="52" font-size="9.5" class="label">Product Category</text>
  <text x="225" y="52" font-size="9.5" class="label">Collateral</text>
  <text x="340" y="52" font-size="9.5" class="label">Typical APR Band</text>
  <text x="485" y="52" font-size="9.5" class="label">Attack Order</text>
  {''.join(r_svg)}
"""
    return wrap_svg(720, 274, "V-13 Indian Loan Type Matrix", "Seven-row comparison showing collateral status, typical APR band, and attack order across Indian loan categories.", body)


def build_v14_decision_tree() -> str:
    boxes = [
        (30, 50, 440, 34, "SURPLUS ARRIVES — Q1: Survival Essentials (Food, Rent, Health) Paid?", PAL["ink"], PAL["white"], "NO -> Essentials FIRST"),
        (30, 102, 440, 34, "Q2: Any Overdue Arrears / Legal Notice / Secured Default Risk?", PAL["blush"], PAL["ink"], "YES -> Cure Arrears FIRST"),
        (30, 154, 440, 34, "Q3: All Contractual Minimum EMIs Paid Current This Month?", PAL["blush"], PAL["ink"], "NO -> Clear Minimums FIRST"),
        (30, 206, 440, 34, "Q4: Starter Emergency Buffer (₹10k–₹15k) Funded?", PAL["amber_bg"], PAL["ink"], "NO -> Split Buffer FIRST"),
        (30, 258, 660, 42, "YES TO ALL -> FIRE 100% EXTRA TO #1 PRIORITY TARGET LOAN (Avalanche or Justified Quick Win)", PAL["green_bg"], PAL["green"], ""),
    ]
    svg_nodes = []
    for i, (x, y, w, h, lbl, bg, fg, side_txt) in enumerate(boxes):
        stroke = PAL["crimson"] if bg == PAL["blush"] else (PAL["green"] if bg == PAL["green_bg"] else PAL["amber"])
        svg_nodes.append(
            f'  <rect x="{x}" y="{y}" width="{w}" height="{h}" rx="5" fill="{bg}" stroke="{stroke}" stroke-width="1.4"/>\n'
            f'  <text x="{x+w/2}" y="{y+21}" text-anchor="middle" font-size="9.5" font-family="Manrope,sans-serif" font-weight="800" fill="{fg}">{html.escape(lbl)}</text>'
        )
        if i < 4:
            svg_nodes.append(f'  <line x1="250" y1="{y+34}" x2="250" y2="{y+52}" stroke="{PAL["ink"]}" stroke-width="1.5"/>')
            if side_txt:
                svg_nodes.append(f'  <text x="486" y="{y+21}" font-size="9.5" class="mono" fill="{PAL["crimson"]}">{html.escape(side_txt)}</text>')
    body = f"""
  <text x="360" y="26" text-anchor="middle" font-size="14" class="title">PRIORITY DECISION TREE — WHERE DOES THE NEXT RUPEE GO?</text>
  {''.join(svg_nodes)}
"""
    return wrap_svg(720, 316, "V-14 Where Should Your Next Rupee Go Decision Tree", "Four-gate safety decision tree protecting essentials, overdue arrears cure, minimums, and starter buffer before extra loan attack.", body)


def build_v15_snowball_vs_avalanche() -> str:
    # Ananya +5000 extra verified figures: Avalanche 1,01,465 int (29 mo, closes M18) vs Snowball 1,02,676 int (29 mo, quick win M7)
    body = f"""
  <text x="360" y="26" text-anchor="middle" font-size="14" class="title">SNOWBALL vs. AVALANCHE [Illustrative: Ananya ₹5,45,000 + ₹5,000/mo Surplus]</text>
  <text x="360" y="42" text-anchor="middle" font-size="9.5" class="sub">Exact Decimal Schedule Comparison • Both retire all 3 Personal Loans cleanly in 29 months</text>

  <rect x="28" y="60" width="322" height="148" rx="6" fill="{PAL['blush']}" stroke="{PAL['crimson']}" stroke-width="1.6"/>
  <text x="42" y="84" font-size="11.5" font-family="Manrope,sans-serif" font-weight="800" fill="{PAL['crimson']}">OPTION 1: AVALANCHE (18% Rate First)</text>
  <text x="42" y="106" font-size="9.5" class="label">1st Account Closed: Month 18 (PL A + PL B)</text>
  <text x="42" y="126" font-size="9.5" class="label">Final Payoff Month: Month 29</text>
  <text x="42" y="150" font-size="11" class="mono" fill="{PAL['crimson']}">Total Interest: ₹1,01,465</text>
  <text x="42" y="172" font-size="9.5" class="mono" fill="{PAL['green']}">★ Saves ₹1,211 Highest-Math Winner</text>
  <text x="42" y="192" font-size="8.5" class="sub">Best when rate gap is huge (Cards 40% vs Loan 13%)</text>

  <rect x="370" y="60" width="322" height="148" rx="6" fill="{PAL['muted']}" stroke="{PAL['ink']}" stroke-width="1.6" stroke-dasharray="6 3"/>
  <text x="384" y="84" font-size="11.5" font-family="Manrope,sans-serif" font-weight="800" fill="{PAL['ink']}">OPTION 2: SNOWBALL (₹45k Balance First)</text>
  <text x="384" y="106" font-size="9.5" class="label">1st Account Closed: Month 07! (11 mo faster win)</text>
  <text x="384" y="126" font-size="9.5" class="label">Final Payoff Month: Month 29</text>
  <text x="384" y="150" font-size="11" class="mono" fill="{PAL['ink']}">Total Interest: ₹1,02,676</text>
  <text x="384" y="172" font-size="9.5" class="mono" fill="{PAL['amber']}">Costs +₹1,211 (~₹42/mo) for Early Momentum</text>
  <text x="384" y="192" font-size="8.5" class="sub">Best ONLY when small quick win stops dropout</text>
"""
    return wrap_svg(720, 224, "V-15 Snowball vs Avalanche Comparison", "Side-by-side comparison showing Avalanche saving ₹1,211 over Snowball on Ananya's ₹5,45,000 stack while Snowball closes Loan B in Month 7.", body)


def build_v17_prepayment_options() -> str:
    body = f"""
  <text x="360" y="26" text-anchor="middle" font-size="14" class="title">PREPAYMENT CHOICE: CUT TENURE vs. CUT EMI [₹2L on ₹25L Home Loan]</text>
  <text x="360" y="42" text-anchor="middle" font-size="9.5" class="sub">8.75% Floating • 216 mo remaining • 0% fee (post-Jan 2026 floating individual loan scope) • Baseline Interest: ₹24,72,808</text>

  <rect x="28" y="60" width="664" height="62" rx="6" fill="{PAL['green_bg']}" stroke="{PAL['green']}" stroke-width="1.6"/>
  <text x="42" y="81" font-size="11" font-family="Manrope,sans-serif" font-weight="800" fill="{PAL['green']}">PATH A: KEEP EMI AT ₹23,022 → REDUCE TENURE (180 Months Left)</text>
  <text x="42" y="103" font-size="10.5" class="mono" fill="{PAL['green']}">Shaves 36 Months (3 Years Free!)  |  Net Interest Saved: ₹6,36,376</text>

  <rect x="28" y="134" width="664" height="62" rx="6" fill="{PAL['amber_bg']}" stroke="{PAL['amber']}" stroke-width="1.6"/>
  <text x="42" y="155" font-size="11" font-family="Manrope,sans-serif" font-weight="800" fill="{PAL['amber']}">PATH B: KEEP 216 MONTHS → LOWER EMI TO ₹21,177</text>
  <text x="42" y="177" font-size="10.5" class="mono" fill="{PAL['amber']}">Monthly Cash Relief: +₹1,845/mo  |  Net Interest Saved: ₹1,96,743 (₹4.40L less saved)</text>
"""
    return wrap_svg(720, 212, "V-17 Prepayment Tenure Reduction vs EMI Reduction", "Bars comparing ₹2,00,000 prepayment saving ₹6,36,376 and 36 months via tenure reduction versus ₹1,96,743 via EMI reduction.", body)


def build_v19_escalation_ladder() -> str:
    rungs = [
        ("STEP 1: Lender Servicing Branch / Written Email", "Ask 10 contract questions; collect Ticket Reference # & dated proof", PAL["muted"], PAL["ink"]),
        ("STEP 2: Internal Nodal / Principal Grievance Officer", "Escalate unpaid/harassment/KFS dispute formally; wait up to 30 calendar days", PAL["amber_bg"], PAL["amber"]),
        ("STEP 3: RBI Integrated Ombudsman (RB-IOS 2026)", "Free filing via cms.rbi.org.in · Helpline 14448 · crpc@rbi.org.in (verify current scheme)", PAL["blush"], PAL["crimson"]),
        ("STEP 4: NALSA Legal Aid (15100) / RBI Sachet", "NALSA 15100 for court/legal notices · Sachet & 1930 for unauthorized extortion apps", PAL["green_bg"], PAL["green"]),
    ]
    out = []
    y = 54
    for title, desc, bg, fg in rungs:
        out.append(
            f'  <rect x="30" y="{y}" width="660" height="42" rx="5" fill="{bg}" stroke="{fg}" stroke-width="1.4"/>\n'
            f'  <text x="44" y="{y+17}" font-size="10.5" font-family="Manrope,sans-serif" font-weight="800" fill="{fg}">{html.escape(title)}</text>\n'
            f'  <text x="44" y="{y+33}" font-size="9.5" class="sub">{html.escape(desc)}</text>'
        )
        y += 50
    body = f"""
  <text x="360" y="28" text-anchor="middle" font-size="14" class="title">INDIAN LENDER GRIEVANCE &amp; HARASSMENT ESCALATION LADDER</text>
  {''.join(out)}
"""
    return wrap_svg(720, 260, "V-19 Lender Grievance Escalation Ladder", "Four-tier escalation ladder from servicing ticket to Nodal Officer (30 days), RBI Integrated Ombudsman 14448, and NALSA 15100 / Cybercrime 1930.", body)


def build_v20_consolidation() -> str:
    body = f"""
  <text x="360" y="28" text-anchor="middle" font-size="14" class="title">CONSOLIDATION CHECKPOINT — NOT ALWAYS GOOD! (Rule S-05 &amp; S-06)</text>
  <rect x="26" y="54" width="322" height="148" rx="6" fill="{PAL['green_bg']}" stroke="{PAL['green']}" stroke-width="1.5"/>
  <text x="42" y="76" font-size="11" font-family="Manrope,sans-serif" font-weight="800" fill="{PAL['green']}">✓ ONLY HELPS WHEN ALL 3 HOLD:</text>
  <text x="42" y="98" font-size="9.2" class="label">1. Verified KFS APR drops substantially</text>
  <text x="42" y="118" font-size="9.2" class="label">2. Total Rupees (Principal+Fees) decreases</text>
  <text x="42" y="138" font-size="9.2" class="label">3. Old Credit Cards locked so debt doesn't double</text>
  <text x="42" y="176" font-size="8.5" class="mono" fill="{PAL['green']}">Compare Total Repayable Cash Before Signing</text>

  <rect x="372" y="54" width="322" height="148" rx="6" fill="{PAL['blush']}" stroke="{PAL['crimson']}" stroke-width="1.5"/>
  <text x="388" y="76" font-size="11" font-family="Manrope,sans-serif" font-weight="800" fill="{PAL['crimson']}">× HURTS WHEN ANY OF THESE HAPPEN:</text>
  <text x="388" y="98" font-size="9.2" class="label">1. Longer 5-yr tenure hides higher total interest</text>
  <text x="388" y="118" font-size="9.2" class="label">2. Processing/foreclosure fees eat APR gain</text>
  <text x="388" y="138" font-size="9.2" class="label">3. Zeroed cards get re-swiped within 6 months</text>
  <text x="388" y="176" font-size="8.5" class="mono" fill="{PAL['crimson']}">Lower EMI ≠ Cheaper Total Debt</text>
"""
    return wrap_svg(720, 218, "V-20 Debt Consolidation Decision Checkpoint", "Two-column comparison listing exact three conditions when consolidation helps versus three traps when it increases total cost.", body)


def build_v21_credit_report() -> str:
    blocks = [
        ("1. PERSONAL & KYC", "Check Name, PAN, DOB, Address & Employment mismatches"),
        ("2. ACCOUNT INVENTORY", "Verify every Paid-Off loan shows CLOSED + ₹0 Balance"),
        ("3. DPD PAYMENT GRID", "Audit '000' vs false late flags; note Settled ≠ Closed"),
        ("4. ENQUIRY LOG", "Spot unfamiliar hard enquiries from unauthorized apps"),
    ]
    b_svg = []
    for i, (h, d) in enumerate(blocks):
        col = i % 2
        row = i // 2
        x = 28 + col * 340
        y = 56 + row * 72
        b_svg.append(
            f'  <rect x="{x}" y="{y}" width="324" height="60" rx="5" fill="{PAL["muted"]}" stroke="{PAL["ink"]}" stroke-width="1.3"/>\n'
            f'  <text x="{x+12}" y="{y+22}" font-size="10.5" font-family="Manrope,sans-serif" font-weight="800" fill="{PAL["crimson"]}">{html.escape(h)}</text>\n'
            f'  <text x="{x+12}" y="{y+42}" font-size="9.5" class="label">{html.escape(d)}</text>'
        )
    body = f"""
  <text x="360" y="26" text-anchor="middle" font-size="14" class="title">INDIAN CREDIT REPORT ANATOMY (1 Free Full Report / Year per CIC)</text>
  <text x="360" y="42" text-anchor="middle" font-size="9" class="sub">Dispute errors in writing • Unresolved errors &gt;30 calendar days earn ₹100/day RBI compensation</text>
  {''.join(b_svg)}
"""
    return wrap_svg(720, 206, "V-21 Indian Credit Report Anatomy", "Four-quadrant diagram explaining Personal KYC, Closed Loan Status, Days Past Due grid, and Hard Enquiry checks plus ₹100/day dispute right.", body)


def build_v22_emergency_playbook() -> str:
    body = f"""
  <text x="360" y="26" text-anchor="middle" font-size="14" class="title">48-HOUR FINANCIAL EMERGENCY PLAYBOOK (Income Drop or Medical Shock)</text>
  <rect x="26" y="52" width="322" height="142" rx="6" fill="{PAL['blush']}" stroke="{PAL['crimson']}" stroke-width="1.5"/>
  <text x="42" y="74" font-size="11" font-family="Manrope,sans-serif" font-weight="800" fill="{PAL['crimson']}">SCENARIO A: INCOME DROP / LAYOFF</text>
  <text x="42" y="96" font-size="9" class="label">1. Pause optional prepayments immediately</text>
  <text x="42" y="114" font-size="9" class="label">2. Lock Food, Rent, Utilities, Insurance</text>
  <text x="42" y="132" font-size="9" class="label">3. Keep contractual minimums current if able</text>
  <text x="42" y="150" font-size="9" class="label">4. Contact Lender BEFORE missed due date</text>
  <text x="42" y="172" font-size="8.5" class="mono" fill="{PAL['crimson']}">Request temporary restructure/EMI step-down in writing</text>

  <rect x="372" y="52" width="322" height="142" rx="6" fill="{PAL['green_bg']}" stroke="{PAL['green']}" stroke-width="1.5"/>
  <text x="388" y="74" font-size="11" font-family="Manrope,sans-serif" font-weight="800" fill="{PAL['green']}">SCENARIO B: SUDDEN MEDICAL / FAMILY BILL</text>
  <text x="388" y="96" font-size="9" class="label">1. Check Health Insurance / Cashless Network</text>
  <text x="388" y="114" font-size="9" class="label">2. Use Day 13 Starter Emergency Buffer first</text>
  <text x="388" y="132" font-size="9" class="label">3. Ask hospital for itemized bill / zero-interest split</text>
  <text x="388" y="150" font-size="9" class="label">4. Avoid 40% card rollovers &amp; illegal app loans</text>
  <text x="388" y="172" font-size="8.5" class="mono" fill="{PAL['green']}">Refill Buffer slowly on recovery via Week 4 surplus</text>
"""
    return wrap_svg(720, 210, "V-22 Financial Emergency Contingency Playbook", "Two-branch action playbook for income drops and sudden medical bills prioritizing essentials, lender communication, and avoiding toxic app loans.", body)


def build_v23_progress_meter() -> str:
    metrics = [
        ("Financial Visibility Score", "Fog / Guesses", "100% Mapped (Day 07 + 28)"),
        ("Recurring Leaks Stopped", "₹0/mo Trimmed", "₹_____/mo Freed"),
        ("Emergency Mini-Buffer", "₹0 Protected", "₹_____ Reserved"),
        ("Repayment Priority Rule", "Scattered Payments", "Target #1 + Rollover Locked"),
    ]
    rows = []
    y = 58
    for lbl, before, after in metrics:
        rows.append(
            f'  <text x="26" y="{y+16}" font-size="10" class="label">{lbl}</text>\n'
            f'  <rect x="210" y="{y}" width="210" height="24" rx="4" fill="{PAL["blush"]}" stroke="{PAL["crimson"]}" stroke-width="1"/>\n'
            f'  <text x="220" y="{y+16}" font-size="9" class="mono" fill="{PAL["crimson"]}">Day 01: {before}</text>\n'
            f'  <rect x="434" y="{y}" width="256" height="24" rx="4" fill="{PAL["green_bg"]}" stroke="{PAL["green"]}" stroke-width="1.2"/>\n'
            f'  <text x="444" y="{y+16}" font-size="9" class="mono" fill="{PAL["green"]}">Day 30: {after}</text>'
        )
        y += 34
    body = f"""
  <text x="360" y="28" text-anchor="middle" font-size="14" class="title">DAY 01 vs. DAY 30 VERIFICATION METER</text>
  {''.join(rows)}
"""
    return wrap_svg(720, 204, "V-23 Day 01 vs Day 30 Progress Meter", "Four-row comparison bars measuring visibility, stopped monthly leaks, emergency mini-buffer, and locked repayment target.", body)


def build_v24_90_day_roadmap() -> str:
    months = [
        ("DAYS 31–60 (MONTH 2)", "1. Payday + 2d transfer to Target #1", "2. Check Day 26 Bureau Dispute (30d)", "3. Confirm zero zombie auto-debits", PAL["blush"], PAL["crimson"]),
        ("DAYS 61–90 (MONTH 3)", "1. Repeat Target #1 attack transfer", "2. Fund / confirm Stage-1 Buffer", "3. Run mid-quarter KFS prepay check", PAL["amber_bg"], PAL["amber"]),
        ("DAYS 91–120 (MONTH 4)", "1. Review +Income booster execution", "2. Rollover EMI if Target #1 exits", "3. Set next 90-day transfer plan", PAL["green_bg"], PAL["green"]),
    ]
    cols = []
    for i, (h, l1, l2, l3, bg, fg) in enumerate(months):
        x = 24 + i * 228
        cols.append(
            f'  <rect x="{x}" y="54" width="216" height="146" rx="6" fill="{bg}" stroke="{fg}" stroke-width="1.5"/>\n'
            f'  <text x="{x+12}" y="76" font-size="10.5" font-family="Manrope,sans-serif" font-weight="800" fill="{fg}">{html.escape(h)}</text>\n'
            f'  <text x="{x+12}" y="104" font-size="9.2" class="label">{html.escape(l1)}</text>\n'
            f'  <text x="{x+12}" y="128" font-size="9.2" class="label">{html.escape(l2)}</text>\n'
            f'  <text x="{x+12}" y="152" font-size="9.2" class="label">{html.escape(l3)}</text>\n'
            f'  <text x="{x+12}" y="182" font-size="9.2" class="mono" fill="{PAL["ink"]}">Review Date: ___/___/202_</text>'
        )
    body = f"""
  <text x="360" y="26" text-anchor="middle" font-size="14" class="title">YOUR 90-DAY REPAYMENT EXECUTION ROADMAP (Days 31–120)</text>
  <text x="360" y="42" text-anchor="middle" font-size="9.5" class="sub">Sustains automaticity across the real 18–254 day habit curve (Lally et al., 2010)</text>
  {''.join(cols)}
"""
    return wrap_svg(720, 214, "V-24 Three-Month 90-Day Execution Roadmap", "Three-column 90-day action calendar spanning Months 2, 3, and 4 with monthly review checkpoints.", body)


def build_v25_weekly_meeting() -> str:
    quads = [
        ("01. CHECK BALANCES (3 min)", "Open primary bank & card app calmly"),
        ("02. UPCOMING 7-DAY EMIs (4 min)", "Confirm buffer cash sits ready 48h prior"),
        ("03. TAG LEAKS & TRIGGERS (4 min)", "Spot unplanned UPI spikes without guilt"),
        ("04. ROUTE SURPLUS (4 min)", "Push loose rupees to Target #1 / Buffer"),
    ]
    q_svg = []
    for i, (h, d) in enumerate(quads):
        col = i % 2
        row = i // 2
        x = 28 + col * 340
        y = 56 + row * 72
        q_svg.append(
            f'  <rect x="{x}" y="{y}" width="324" height="60" rx="5" fill="{PAL["blush"]}" stroke="{PAL["crimson"]}" stroke-width="1.3"/>\n'
            f'  <text x="{x+12}" y="{y+22}" font-size="10.5" font-family="Manrope,sans-serif" font-weight="800" fill="{PAL["crimson"]}">{html.escape(h)}</text>\n'
            f'  <text x="{x+12}" y="{y+42}" font-size="9.5" class="label">{html.escape(d)}</text>'
        )
    body = f"""
  <text x="360" y="28" text-anchor="middle" font-size="14" class="title">THE SUNDAY 15-MINUTE MONEY MEETING RITUAL (Debt-Free OS)</text>
  {''.join(q_svg)}
"""
    return wrap_svg(720, 206, "V-25 Weekly 15-Minute Money Meeting Card", "Four-step recurring Sunday routine covering balances, upcoming EMIs, leak tracking, and surplus routing in 15 minutes.", body)


def build_v26_after_last_emi() -> str:
    body = f"""
  <text x="360" y="26" text-anchor="middle" font-size="14" class="title">AFTER THE LAST EMI — REDIRECT CASH BEFORE LIFESTYLE CREEP</text>
  <rect x="26" y="84" width="166" height="66" rx="6" fill="{PAL['ink']}"/>
  <text x="109" y="110" text-anchor="middle" font-size="10" font-family="Inter,sans-serif" fill="{PAL['blush']}">FREED MONTHLY EMI</text>
  <text x="109" y="132" text-anchor="middle" font-size="14" class="mono" fill="{PAL['white']}">e.g. ₹15,000/mo</text>

  <line x1="192" y1="117" x2="262" y2="82" stroke="{PAL['green']}" stroke-width="3"/>
  <line x1="192" y1="117" x2="262" y2="152" stroke="{PAL['amber']}" stroke-width="2.5"/>

  <rect x="264" y="54" width="428" height="54" rx="6" fill="{PAL['green_bg']}" stroke="{PAL['green']}" stroke-width="1.6"/>
  <text x="278" y="76" font-size="11" font-family="Manrope,sans-serif" font-weight="800" fill="{PAL['green']}">70% -> WEALTH, FULL EMERGENCY FUND &amp; GOALS (₹10,500)</text>
  <text x="278" y="95" font-size="9" class="sub">Auto-transfer next morning on salary day — prevents old debt return</text>

  <rect x="264" y="122" width="428" height="54" rx="6" fill="{PAL['amber_bg']}" stroke="{PAL['amber']}" stroke-width="1.5"/>
  <text x="278" y="144" font-size="11" font-family="Manrope,sans-serif" font-weight="800" fill="{PAL['amber']}">30% -> MINDFUL QUALITY OF LIFE UPGRADE (₹4,500)</text>
  <text x="278" y="163" font-size="9" class="sub">Guilt-free upgrade paid ONLY in cash without restarting new EMIs</text>

  <text x="360" y="198" text-anchor="middle" font-size="9" class="mono" fill="{PAL['crimson']}">Closure Checklist: No-Dues Letter -> Original Papers (&lt;=30d RBI Rule) -> Bureau Status Audit</text>
"""
    return wrap_svg(720, 214, "V-26 After the Last EMI Cash Redirection", "Fork diagram redirecting a freed ₹15,000 EMI as 70 percent long-term goals and 30 percent guilt-free cash lifestyle.", body)


def build_v27_business_cycle() -> str:
    boxes = [
        ("1. BUSINESS RECEIPTS", "All client & shop sales", "hit Account A ONLY", PAL["ink"], PAL["white"]),
        ("2. TAX & SUPPLIERS", "Reserve statutory GST &", "vendor payables first", PAL["amber_bg"], PAL["amber"]),
        ("3. WORKING BUFFER", "Keep OD / MSE EMIs", "safe inside Account A", PAL["blush"], PAL["crimson"]),
        ("4. FIXED OWNER DRAW", "Fixed predictable transfer", "to Household Account B", PAL["green_bg"], PAL["green"]),
    ]
    nodes = []
    for i, (h, d1, d2, bg, fg) in enumerate(boxes):
        x = 20 + i * 172
        border = fg if bg != PAL["ink"] else PAL["ink"]
        sub_c = PAL["blush"] if bg == PAL["ink"] else PAL["slate"]
        nodes.append(
            f'  <rect x="{x}" y="62" width="158" height="92" rx="6" fill="{bg}" stroke="{border}" stroke-width="1.5"/>\n'
            f'  <text x="{x+10}" y="86" font-size="9.5" font-family="Manrope,sans-serif" font-weight="800" fill="{fg}">{html.escape(h)}</text>\n'
            f'  <text x="{x+10}" y="110" font-size="9.2" class="sub" style="fill:{sub_c};">{html.escape(d1)}</text>\n'
            f'  <text x="{x+10}" y="124" font-size="9.2" class="sub" style="fill:{sub_c};">{html.escape(d2)}</text>'
        )
        if i < 3:
            nodes.append(f'  <text x="{x+164}" y="112" text-anchor="middle" font-size="13" class="mono" fill="{PAL["crimson"]}">→</text>')
    body = f"""
  <text x="360" y="28" text-anchor="middle" font-size="14" class="title">TWO-ACCOUNT FIREWALL FOR BUSINESS &amp; FREELANCE INCOME</text>
  <text x="360" y="45" text-anchor="middle" font-size="9" class="sub">Never spend top-line gross shop turnover or tax cash as personal repayment surplus</text>
  {''.join(nodes)}
"""
    return wrap_svg(720, 174, "V-27 Business and Irregular Income Cash Cycle", "Four-stage pipeline separating Business Account A (receipts, GST/suppliers, working capital) from fixed Owner Draw to Household Account B.", body)


def build_v28_day_header_spec() -> str:
    dots = "".join(
        f'<circle cx="{536 + (i % 15) * 11}" cy="{64 + (i // 15) * 12}" r="4" fill="{"#252126" if i < 14 else ("#E63B50" if i == 14 else "#FFFFFF")}" stroke="#D7D2D9"/>'
        for i in range(30)
    )
    body = f"""
  <text x="360" y="24" text-anchor="middle" font-size="12" class="title">DAILY ORIENTATION HEADER SYSTEM (30-Day Progress Orientation)</text>
  <rect x="24" y="42" width="672" height="52" rx="4" fill="{PAL['muted']}" stroke="{PAL['crimson']}" stroke-width="1.5"/>
  <text x="38" y="60" font-size="9" class="mono" fill="{PAL['crimson']}">DAY 15 · WEEK 3 · REPAYMENT ENGINE</text>
  <text x="38" y="80" font-size="14" class="title">Understand Your Loan Types</text>
  {dots}
"""
    return wrap_svg(720, 112, "V-28 Daily Header and 30-Dot Orientation System", "Header strip component combining Week/Day badge, title, and a 30-dot visual milestone progress tracker.", body)


def main() -> None:
    all_specs = {
        "v01-loan-loop.svg": (build_v01_loan_loop(), "Front Matter / Day 01", "Circular 5-node Loan Loop diagram marking Days 10-13 intervention point."),
        "v02-money-flow-map.svg": (build_v02_money_flow(), "Front Matter / Day 05 / Day 08", "4-lane money-flow split routing ₹65,000 pay cleanly."),
        "v03-money-laser-funnel.svg": (build_v03_money_laser(), "Front Matter / Day 23", "Prism funnel focusing scattered leaks onto Priority Debt #1."),
        "v04-emi-burden-gauge.svg": (build_v04_emi_burden_gauge(), "Day 04", "Segmented 0-100% DRR stress meter marking Rohan 13.5% and Deepak 53.8%."),
        "v05-debt-stack-bars.svg": (build_v05_debt_stack_bars(), "Day 02 / Day 16", "Balance vs APR comparison bars across Ananya's ₹5,45,000 debt stack."),
        "v06-money-leak-waterfall.svg": (build_v06_waterfall(), "Day 07 / Day 14 / Day 22", "Cash waterfall deducting essentials, EMIs, and buffer from ₹85,000 pay."),
        "v07-leak-categories-grid.svg": (build_v07_leak_grid(), "Day 06 / Day 12", "8-tile Indian UPI and lifestyle leak scanner grid."),
        "v08-subscription-audit-cards.svg": (build_v08_subscription_cards(), "Day 09", "Keep, Pause, and Cancel triad decision cards for recurring auto-debits."),
        "v09-spending-trigger-loop.svg": (build_v09_spending_trigger_loop(), "Day 10 / Day 25", "5-step circuit breaker (Stop, Name, Check, Choose, Act)."),
        "v10-14-day-challenge-grid.svg": (build_v10_14_day_challenge(), "Day 10", "14-day no-emotional-borrowing grid with check-off and ₹ saved fields."),
        "v11-emi-calendar-layout.svg": (build_v11_emi_calendar(), "Day 11", "Monthly calendar aligning salary credit dates and EMI NACH debits."),
        "v12-emergency-buffer-ladder.svg": (build_v12_emergency_ladder(), "Day 13", "3-rung staged emergency reserve ladder starting with ₹10k-15k mini-buffer."),
        "v13-loan-type-matrix.svg": (build_v13_loan_matrix(), "Day 15", "7-row comparison matrix across Indian loan classes by rate band and priority."),
        "v14-next-rupee-decision-tree.svg": (build_v14_decision_tree(), "Day 18", "4-gate priority decision tree protecting essentials and minimums before debt attack."),
        "v15-snowball-vs-avalanche-curves.svg": (build_v15_snowball_vs_avalanche(), "Day 17", "Avalanche vs Snowball verified comparison on Ananya's ₹5,45,000 debt."),
        "v16-amortisation-split-bars.svg": (build_v16_amortisation_split(), "Day 03 / Day 21", "Interest vs Principal share bars over 18 years of an illustrative ₹25L home loan."),
        "v17-prepayment-tenure-vs-emi.svg": (build_v17_prepayment_options(), "Day 19", "Tenure Reduction vs EMI Reduction bar comparison saving ₹6,36,376 vs ₹1,96,743."),
        "v18-minimum-due-trap-chart.svg": (build_v18_mad_trap(), "Day 03", "Credit card 5% Minimum Due trap (338 mo) vs fixed ₹7,000/mo payoff (25 mo)."),
        "v19-lender-escalation-ladder.svg": (build_v19_escalation_ladder(), "Day 20", "4-step Indian grievance ladder culminating at RB-IOS 14448 and NALSA 15100."),
        "v20-consolidation-checkpoint.svg": (build_v20_consolidation(), "Day 20", "Balanced checkpoint contrasting genuine APR drop vs longer-tenure cost traps."),
        "v21-credit-report-anatomy.svg": (build_v21_credit_report(), "Day 26", "Four sections of an Indian CIC credit report plus ₹100/day error compensation right."),
        "v22-emergency-playbook-flow.svg": (build_v22_emergency_playbook(), "Day 27", "Contingency playbook for sudden layoffs and hospital emergencies."),
        "v23-day1-vs-day30-meter.svg": (build_v23_progress_meter(), "Day 28", "Before-and-after verification meter for Day 1 vs Day 30 metrics."),
        "v24-90-day-roadmap-columns.svg": (build_v24_90_day_roadmap(), "Day 29", "Three-month execution swimlane covering Days 31-120."),
        "v25-weekly-money-meeting-card.svg": (build_v25_weekly_meeting(), "Day 30", "15-minute Sunday money-meeting four-box ritual card."),
        "v26-after-last-emi-redirect.svg": (build_v26_after_last_emi(), "Bonus Chapter", "Post-debt cash redirection splitting freed EMI 70% goals / 30% lifestyle."),
        "v27-business-cash-cycle.svg": (build_v27_business_cycle(), "Day 24", "Two-account firewall separating MSME/freelance cash flow from household budget."),
        "v28-day-header-progress-system.svg": (build_v28_day_header_spec(), "Global Header", "Day header bar with 30-dot visual milestone progress indicator."),
    }

    alt_rows = []
    for fname, (svg_xml, place, alt) in sorted(all_specs.items()):
        # Enforce strict XML well-formedness across all 28 SVGs
        ET.fromstring(svg_xml)
        (SVG_DIR / fname).write_text(svg_xml, encoding="utf-8")
        alt_rows.append((fname, place, alt))

    with (ROOT / "visuals" / "alt-text.csv").open("w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh)
        w.writerow(["svg_file", "chapter_placement", "alt_text"])
        w.writerows(alt_rows)

    print(f"Built ALL {len(all_specs)} 2D SVGs + updated alt-text.csv cleanly.")


if __name__ == "__main__":
    main()
