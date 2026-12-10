"""Generate crisp, colorblind-safe 2D flat SVG diagrams for THIR30 Front Matter + Week 1."""

from __future__ import annotations

import csv
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SVG_DIR = ROOT / "visuals" / "svg"
SVG_DIR.mkdir(parents=True, exist_ok=True)

PAL = {
    "crimson": "#A30F2D",
    "crimson_deep": "#6E1019",
    "red": "#E63B50",
    "blush": "#FDF1F2",
    "ink": "#211B1D",
    "ink_deep": "#1B1618",
    "slate": "#5C5257",
    "border": "#E3DCD8",
    "gold": "#B58A4A",
    "gold_light": "#E9D9B8",
    "paper": "#FDFBF7",
    "muted": "#F6F4F1",
    "green": "#166534",
    "green_bg": "#ECFDF3",
    "amber": "#92400E",
    "amber_bg": "#FEF3C7",
    "white": "#FFFFFF",
}


def wrap_svg(width: int, height: int, title: str, desc: str, body: str) -> str:
    has_footer = height >= 170
    footer_y = height - 12
    footer_html = ""
    if has_footer:
        footer_html = (
            f'  <line x1="18" y1="{footer_y - 4}" x2="{width - 18}" y2="{footer_y - 4}" stroke="{PAL["border"]}" stroke-width="0.8"/>\n'
            f'  <text x="18" y="{footer_y + 6}" class="eyebrow" font-size="7.5" fill="{PAL["slate"]}">THIR30 · BREAK THE DEBT CYCLE</text>\n'
            f'  <text x="{width - 18}" y="{footer_y + 6}" text-anchor="end" class="eyebrow" font-size="7.5" fill="{PAL["slate"]}">MONEY LASER WORKBOOK</text>\n'
        )
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" '
        f'width="100%" role="img" aria-label="{title}">\n'
        f"  <title>{title}</title>\n"
        f"  <desc>{desc}</desc>\n"
        f'  <defs>\n'
        f'    <linearGradient id="thir30-accent" x1="0" y1="0" x2="1" y2="0">\n'
        f'      <stop offset="0" stop-color="{PAL["crimson"]}"/>\n'
        f'      <stop offset="0.55" stop-color="{PAL["red"]}"/>\n'
        f'      <stop offset="1" stop-color="{PAL["gold"]}"/>\n'
        f'    </linearGradient>\n'
        f'    <pattern id="thir30-dots" width="14" height="14" patternUnits="userSpaceOnUse">\n'
        f'      <circle cx="2" cy="2" r="0.8" fill="{PAL["border"]}" opacity="0.5"/>\n'
        f'    </pattern>\n'
        f'  </defs>\n'
        f'  <style>\n'
        f'    .title {{ font-family: "Newsreader", "Manrope", Inter, sans-serif; font-weight: 700; fill: {PAL["ink"]}; }}\n'
        f'    .label {{ font-family: "Inter", "Plus Jakarta Sans", sans-serif; font-weight: 600; fill: {PAL["ink"]}; }}\n'
        f'    .sub {{ font-family: "Inter", "Plus Jakarta Sans", sans-serif; font-weight: 400; fill: {PAL["slate"]}; }}\n'
        f'    .mono {{ font-family: "IBM Plex Mono", "JetBrains Mono", monospace; font-weight: 700; }}\n'
        f'    .eyebrow {{ font-family: "Plus Jakarta Sans", sans-serif; font-weight: 700; letter-spacing: 0.12em; }}\n'
        f"  </style>\n"
        # Card body: paper fill + dot grid + gold hairline border
        f'  <rect x="0.75" y="0.75" width="{width - 1.5}" height="{height - 1.5}" rx="10" fill="{PAL["paper"]}"/>\n'
        f'  <rect x="0.75" y="0.75" width="{width - 1.5}" height="{height - 1.5}" rx="10" fill="url(#thir30-dots)" opacity="0.55"/>\n'
        f'  <rect x="0.75" y="0.75" width="{width - 1.5}" height="{height - 1.5}" rx="10" fill="none" stroke="{PAL["gold"]}" stroke-width="1" opacity="0.65"/>\n'
        # Top laser accent bar
        f'  <rect x="14" y="10" width="{width - 28}" height="2.4" rx="1.2" fill="url(#thir30-accent)"/>\n'
        # Brand eyebrow chip
        f'  <text x="18" y="30" class="eyebrow" font-size="8" fill="{PAL["crimson"]}">THIR30</text>\n'
        f'  <text x="{width - 18}" y="30" text-anchor="end" class="eyebrow" font-size="8" fill="{PAL["gold"]}">2D VISUAL BLUEPRINT</text>\n'
        f"{footer_html}"
        f"{body}\n"
        f"</svg>\n"
    )


def build_v01_loan_loop() -> str:
    body = f"""
  <text x="360" y="28" text-anchor="middle" font-size="14" class="title">THE LOAN LOOP (A Cash-Flow System, Not a Character Flaw)</text>
  <!-- Cycle ring -->
  <circle cx="360" cy="175" r="110" fill="none" stroke="{PAL['blush']}" stroke-width="26"/>
  <circle cx="360" cy="175" r="110" fill="none" stroke="{PAL['crimson']}" stroke-width="2.5" stroke-dasharray="18 6"/>
  <!-- Center message -->
  <rect x="285" y="148" width="150" height="54" rx="8" fill="{PAL['crimson']}"/>
  <text x="360" y="172" text-anchor="middle" font-size="12" font-family="Manrope,sans-serif" font-weight="800" fill="{PAL['white']}">SYSTEM LOOP</text>
  <text x="360" y="190" text-anchor="middle" font-size="9.5" font-family="Inter,sans-serif" fill="{PAL['blush']}">Breaks Before Stage 03</text>

  <!-- Node 1: Top -->
  <rect x="255" y="46" width="210" height="42" rx="6" fill="{PAL['white']}" stroke="{PAL['ink']}" stroke-width="1.5"/>
  <text x="360" y="65" text-anchor="middle" font-size="11.5" class="label">1. Surprise Expense / Impulse</text>
  <text x="360" y="80" text-anchor="middle" font-size="9.5" class="sub">No starter buffer reserved</text>

  <!-- Node 2: Right -->
  <rect x="468" y="128" width="196" height="42" rx="6" fill="{PAL['white']}" stroke="{PAL['ink']}" stroke-width="1.5"/>
  <text x="566" y="147" text-anchor="middle" font-size="11.5" class="label">2. Short on Cash Mid-Month</text>
  <text x="566" y="162" text-anchor="middle" font-size="9.5" class="sub">Bank balance drops fast</text>

  <!-- Node 3: Bottom Right -->
  <rect x="422" y="246" width="210" height="44" rx="6" fill="{PAL['blush']}" stroke="{PAL['crimson']}" stroke-width="1.8"/>
  <text x="527" y="265" text-anchor="middle" font-size="11.5" class="label">3. Quick New Loan / Card Swipe</text>
  <text x="527" y="281" text-anchor="middle" font-size="9.5" class="sub">High APR / BNPL relief today</text>

  <!-- Node 4: Bottom Left -->
  <rect x="88" y="246" width="210" height="44" rx="6" fill="{PAL['blush']}" stroke="{PAL['crimson']}" stroke-width="1.8"/>
  <text x="193" y="265" text-anchor="middle" font-size="11.5" class="label">4. Bigger Monthly EMI Stack</text>
  <text x="193" y="281" text-anchor="middle" font-size="9.5" class="sub">Interest eats take-home pay</text>

  <!-- Node 5: Left -->
  <rect x="56" y="128" width="196" height="42" rx="6" fill="{PAL['white']}" stroke="{PAL['ink']}" stroke-width="1.5"/>
  <text x="154" y="147" text-anchor="middle" font-size="11.5" class="label">5. Less Free Cash Next Month</text>
  <text x="154" y="162" text-anchor="middle" font-size="9.5" class="sub">Cycle restarts automatically</text>

  <!-- Breakpoint Gate Banner -->
  <rect x="195" y="304" width="330" height="28" rx="14" fill="{PAL['green_bg']}" stroke="{PAL['green']}" stroke-width="1.6"/>
  <text x="360" y="322" text-anchor="middle" font-size="10.5" font-family="Manrope,sans-serif" font-weight="800" fill="{PAL['green']}">✓ INTERVENTION POINT: Days 10–13 Pause + Mini-Buffer</text>
"""
    return wrap_svg(
        720,
        345,
        "V-01 The 5-Stage Loan Loop with Intervention Point",
        "Circular 5-node diagram showing surprise expense leading to cash shortage, new credit, higher EMI, and lower free cash, with the intervention break marked at Days 10 to 13.",
        body,
    )


def build_v02_money_flow() -> str:
    lanes = [
        ("1. PROTECT", "Essentials (E) + Obligatory Support (P)", "₹27,000", "41.5%", PAL["green_bg"], PAL["green"], 210),
        ("2. COMMITMENTS", "Contractual Minimum EMIs &amp; Cards", "₹8,750", "13.5%", PAL["blush"], PAL["crimson"], 100),
        ("3. STABILISE", "Starter Buffer (B) + Living Cap (C)", "₹5,500", "8.5%", PAL["amber_bg"], PAL["amber"], 75),
        ("4. DIRECT (LASER)", "Additional Repayment Surplus (A)", "₹23,750", "36.5%", PAL["crimson"], PAL["white"], 185),
    ]
    rows = []
    y = 74
    for title, desc, amt, pct, fill_bg, stroke_or_fg, bar_w in lanes:
        is_dark = fill_bg == PAL["crimson"]
        txt_col = PAL["white"] if is_dark else PAL["ink"]
        sub_col = PAL["blush"] if is_dark else PAL["slate"]
        stroke_col = PAL["ink"] if is_dark else stroke_or_fg
        rows.append(
            f'  <path d="M 178 165 C 235 165, 225 {y+22}, 275 {y+22}" fill="none" stroke="{PAL["border"]}" stroke-width="3"/>\n'
            f'  <rect x="275" y="{y}" width="415" height="44" rx="6" fill="{fill_bg}" stroke="{stroke_col}" stroke-width="1.5"/>\n'
            f'  <text x="289" y="{y+18}" font-size="11" font-family="Manrope,sans-serif" font-weight="800" fill="{txt_col}">{title}</text>\n'
            f'  <text x="289" y="{y+34}" font-size="9.5" font-family="Inter,sans-serif" fill="{sub_col}">{desc}</text>\n'
            f'  <text x="676" y="{y+20}" text-anchor="end" font-size="12" class="mono" fill="{txt_col}">{amt}</text>\n'
            f'  <text x="676" y="{y+35}" text-anchor="end" font-size="9.5" class="mono" fill="{sub_col}">{pct}</text>'
        )
        y += 56
    body = f"""
  <text x="360" y="28" text-anchor="middle" font-size="14" class="title">4-LANE MONEY-FLOW MAP [Illustrative: Rohan — ₹65,000/mo]</text>
  <text x="360" y="45" text-anchor="middle" font-size="10" class="sub">Every incoming rupee gets assigned one clear functional job before month start.</text>
  <rect x="30" y="128" width="148" height="74" rx="8" fill="{PAL['ink']}"/>
  <text x="104" y="156" text-anchor="middle" font-size="10" font-family="Inter,sans-serif" fill="{PAL['blush']}">NET TAKE-HOME PAY</text>
  <text x="104" y="180" text-anchor="middle" font-size="18" class="mono" fill="{PAL['white']}">₹65,000</text>
  {''.join(rows)}
"""
    return wrap_svg(
        720,
        320,
        "V-02 Four-Lane Money-Flow Map",
        "Horizontal flow diagram splitting ₹65,000 illustrative monthly income into four lanes: Protect ₹27,000, Commitments ₹8,750, Stabilise ₹5,500, and Direct Attack Surplus ₹23,750.",
        body,
    )


def build_v03_money_laser() -> str:
    body = f"""
  <text x="360" y="28" text-anchor="middle" font-size="14" class="title">THE MONEY LASER SYSTEM — Focus Beats Scattered Payments</text>
  <!-- Scattered inputs -->
  <rect x="22" y="64" width="160" height="32" rx="5" fill="{PAL['muted']}" stroke="{PAL['border']}" stroke-dasharray="4 3"/>
  <text x="102" y="84" text-anchor="middle" font-size="9.5" class="sub">Unaligned Extra EMI Spreads</text>
  <rect x="22" y="114" width="160" height="32" rx="5" fill="{PAL['muted']}" stroke="{PAL['border']}" stroke-dasharray="4 3"/>
  <text x="102" y="134" text-anchor="middle" font-size="9.5" class="sub">Silent UPI &amp; OTT Leaks</text>
  <rect x="22" y="164" width="160" height="32" rx="5" fill="{PAL['muted']}" stroke="{PAL['border']}" stroke-dasharray="4 3"/>
  <text x="102" y="184" text-anchor="middle" font-size="9.5" class="sub">Emotional Late-Night Buys</text>

  <!-- Converging lines -->
  <line x1="182" y1="80" x2="232" y2="122" stroke="{PAL['slate']}" stroke-width="2" stroke-dasharray="4 3"/>
  <line x1="182" y1="130" x2="232" y2="130" stroke="{PAL['slate']}" stroke-width="2" stroke-dasharray="4 3"/>
  <line x1="182" y1="180" x2="232" y2="138" stroke="{PAL['slate']}" stroke-width="2" stroke-dasharray="4 3"/>

  <!-- Focusing Prism -->
  <polygon points="232,58 432,86 432,174 232,202" fill="{PAL['crimson']}" stroke="{PAL['ink']}" stroke-width="1.5"/>
  <text x="332" y="106" text-anchor="middle" font-size="11.5" font-family="Manrope,sans-serif" font-weight="800" fill="{PAL['white']}">5-STAGE LASER ENGINE</text>
  <text x="332" y="125" text-anchor="middle" font-size="9.5" font-family="IBM Plex Mono,monospace" fill="{PAL['blush']}">1. DISCOVER · 2. CONTROL</text>
  <text x="332" y="141" text-anchor="middle" font-size="9.5" font-family="IBM Plex Mono,monospace" fill="{PAL['blush']}">3. STRATEGISE · 4. EXECUTE</text>
  <text x="332" y="157" text-anchor="middle" font-size="9.5" font-family="IBM Plex Mono,monospace" fill="{PAL['blush']}">5. STAY CONSISTENT</text>

  <!-- Laser Beam Output -->
  <rect x="432" y="114" width="54" height="32" fill="{PAL['red']}"/>
  <polygon points="486,105 508,130 486,155" fill="{PAL['red']}"/>
  <rect x="514" y="84" width="184" height="92" rx="8" fill="{PAL['green_bg']}" stroke="{PAL['green']}" stroke-width="1.8"/>
  <text x="606" y="110" text-anchor="middle" font-size="10.5" font-family="Manrope,sans-serif" font-weight="800" fill="{PAL['green']}">TARGET #1 DEBT</text>
  <text x="606" y="129" text-anchor="middle" font-size="9.5" class="label">Minimums Paid Everywhere</text>
  <text x="606" y="147" text-anchor="middle" font-size="9.5" class="mono" fill="{PAL['green']}">+100% Surplus Focused</text>
  <text x="606" y="164" text-anchor="middle" font-size="8.8" class="sub">Zero balance-matching waste</text>
"""
    return wrap_svg(
        720,
        232,
        "V-03 The MONEY LASER System Funnel",
        "Prism diagram converging scattered spending leaks and spread-out debt payments through five focused stages onto Priority Target Debt #1.",
        body,
    )


def build_v04_emi_burden_gauge() -> str:
    body = f"""
  <text x="360" y="28" text-anchor="middle" font-size="14" class="title">DEBT REPAYMENT RATIO (DRR %) — TRACKING INDICATOR</text>
  <text x="360" y="45" text-anchor="middle" font-size="9.5" class="sub">Practical cash-flow gauge &amp; bank underwriting norm (NOT a universal RBI statutory prohibition)</text>

  <!-- Segmented Bar (width 600: x=60 to 660, i.e., 6px per 1%) -->
  <rect x="60" y="88" width="180" height="30" fill="{PAL['green_bg']}" stroke="{PAL['green']}" stroke-width="1.2"/>
  <rect x="240" y="88" width="60" height="30" fill="{PAL['muted']}" stroke="{PAL['slate']}" stroke-width="1.2"/>
  <rect x="300" y="88" width="60" height="30" fill="{PAL['amber_bg']}" stroke="{PAL['amber']}" stroke-width="1.2"/>
  <rect x="360" y="88" width="300" height="30" fill="{PAL['blush']}" stroke="{PAL['crimson']}" stroke-width="1.5"/>

  <text x="150" y="107" text-anchor="middle" font-size="10" class="mono" fill="{PAL['green']}">0–30% COMFORTABLE</text>
  <text x="270" y="107" text-anchor="middle" font-size="9" class="mono" fill="{PAL['ink']}">30–40%</text>
  <text x="330" y="107" text-anchor="middle" font-size="9" class="mono" fill="{PAL['amber']}">40–50%</text>
  <text x="510" y="107" text-anchor="middle" font-size="10" class="mono" fill="{PAL['crimson']}">&gt;50% HIGH CASH STRESS ZONE</text>

  <!-- Markers -->
  <!-- 13.5% -> x = 60 + 81 = 141 -->
  <line x1="141" y1="74" x2="141" y2="124" stroke="{PAL['green']}" stroke-width="2"/>
  <text x="141" y="68" text-anchor="middle" font-size="9.5" class="mono" fill="{PAL['green']}">Rohan 13.5%</text>
  <!-- 40% benchmark -> x = 300 -->
  <line x1="300" y1="122" x2="300" y2="148" stroke="{PAL['ink']}" stroke-width="1.5"/>
  <text x="292" y="162" text-anchor="end" font-size="9" class="mono">40% Baseline</text>
  <!-- 53.8% -> x = 60 + 322.8 = 383 -->
  <line x1="383" y1="70" x2="383" y2="126" stroke="{PAL['crimson']}" stroke-width="2.5"/>
  <text x="394" y="66" text-anchor="start" font-size="9.5" class="mono" fill="{PAL['crimson']}">Deepak 53.8% (Triage!)</text>
  <!-- 50% boundary -->
  <line x1="360" y1="122" x2="360" y2="176" stroke="{PAL['amber']}" stroke-width="1.5" stroke-dasharray="3 2"/>
  <text x="360" y="190" text-anchor="middle" font-size="9" class="sub">Typical Bank FOIR Cutoff (50% Cap Statutory for Microfinance Only)</text>
"""
    return wrap_svg(
        720,
        210,
        "V-04 Debt Repayment Ratio (DRR) Gauge",
        "Segmented horizontal stress gauge from 0 to 100 percent marking Rohan at 13.5 percent and Deepak at 53.8 percent.",
        body,
    )


def build_v05_debt_stack_bars() -> str:
    # Ananya: PL C 3,20,000 @ 13.5% | PL A 1,80,000 @ 18% | PL B 45,000 @ 14%
    rows = [
        ("Personal Loan C", "₹3,20,000", 160, "13.5%", 82, False),
        ("Personal Loan A (App)", "₹1,80,000", 90, "18.0% ★ Top APR", 112, True),
        ("Personal Loan B", "₹45,000", 24, "14.0%", 86, False),
    ]
    svg_rows = []
    y = 72
    for name, bal_lbl, bal_w, rate_lbl, rate_w, hot in rows:
        bar_col = PAL["crimson"] if hot else PAL["slate"]
        fill_bg = PAL["blush"] if hot else PAL["muted"]
        svg_rows.append(
            f'  <rect x="20" y="{y-4}" width="680" height="44" rx="5" fill="{fill_bg}"/>\n'
            f'  <text x="30" y="{y+22}" font-size="10.5" class="label">{name}</text>\n'
            f'  <rect x="180" y="{y+7}" width="{bal_w}" height="18" rx="3" fill="{PAL["ink"]}"/>\n'
            f'  <text x="{180+bal_w+8}" y="{y+20}" font-size="10" class="mono">{bal_lbl}</text>\n'
            f'  <rect x="442" y="{y+7}" width="{rate_w}" height="18" rx="3" fill="{bar_col}"/>\n'
            f'  <text x="{442+rate_w+8}" y="{y+20}" font-size="9.5" class="mono" fill="{bar_col}">{rate_lbl}</text>'
        )
        y += 54
    body = f"""
  <text x="360" y="26" text-anchor="middle" font-size="14" class="title">BALANCE SIZE vs. INTEREST RATE [Illustrative: Ananya — ₹5,45,000]</text>
  <text x="235" y="52" font-size="10" class="label">Principal Balance (Size)</text>
  <text x="485" y="52" font-size="10" class="label">Effective APR Cost (Target)</text>
  {''.join(svg_rows)}
"""
    return wrap_svg(
        720,
        245,
        "V-05 Debt Stack Comparison Bars (Balance vs APR)",
        "Paired horizontal bar chart comparing balance size versus interest rate across Ananya's three loans, highlighting Personal Loan A at 18 percent.",
        body,
    )


def build_v06_waterfall() -> str:
    # Ananya: Income 85,000 -> -Essentials 33,000 -> -EMIs 17,940 -> -Family 4,000 -> -Buffer/Cap 7,000 -> Surplus 23,060
    bars = [
        ("Net Pay", "₹85,000", 0, 170, PAL["ink"]),
        ("-Essentials", "-₹33,000", 104, 66, PAL["slate"]),
        ("-Min EMIs", "-₹17,940", 68, 36, PAL["crimson"]),
        ("-Obligatory", "-₹4,000", 60, 8, PAL["slate"]),
        ("-Buffer/Cap", "-₹7,000", 46, 14, PAL["amber"]),
        ("Surplus (A)", "₹23,060", 0, 46, PAL["green"]),
    ]
    base_y = 228
    items = []
    x = 42
    for label, amt, y_off, h, color in bars:
        top_y = base_y - y_off - h
        items.append(
            f'  <rect x="{x}" y="{top_y}" width="82" height="{max(h, 6)}" rx="3" fill="{color}"/>\n'
            f'  <text x="{x+41}" y="{top_y-6}" text-anchor="middle" font-size="9.5" class="mono" fill="{color}">{amt}</text>\n'
            f'  <text x="{x+41}" y="{base_y+16}" text-anchor="middle" font-size="9.5" class="label">{label}</text>'
        )
        x += 108
    body = f"""
  <text x="360" y="24" text-anchor="middle" font-size="14" class="title">FINANCIAL X-RAY WATERFALL [Illustrative: Ananya]</text>
  <line x1="30" y1="{base_y}" x2="690" y2="{base_y}" stroke="{PAL['ink']}" stroke-width="1.5"/>
  {''.join(items)}
"""
    return wrap_svg(
        720,
        262,
        "V-06 Financial X-Ray Cash Waterfall",
        "Step-down waterfall chart deducting essentials, required EMIs, family support, and buffer from Ananya's ₹85,000 income to reveal ₹23,060 repayment surplus.",
        body,
    )


def build_v07_leak_grid() -> str:
    tiles = [
        ("01", "Convenience Delivery", "Frequent food/grocery delivery fees"),
        ("02", "Unused Subscriptions", "Idle OTT, cloud &amp; gym mandates"),
        ("03", "Late-Night Impulse", "1-tap BNPL / wardrobe buys"),
        ("04", "Penalty &amp; Bounce Fees", "Min-due interest &amp; NACH charges"),
        ("05", "Transport Bleed", "Surge cabs vs planned pass/metro"),
        ("06", "Household Over-Ordering", "Spoiled groceries &amp; extra runs"),
        ("07", "Social Comparison", "Obligatory gifts &amp; outings"),
        ("08", "Business Cash Mixing", "Using shop till for home bills"),
    ]
    cards = []
    for idx, (num, title, desc) in enumerate(tiles):
        col = idx % 4
        row = idx // 4
        x = 20 + col * 172
        y = 54 + row * 82
        cards.append(
            f'  <rect x="{x}" y="{y}" width="162" height="72" rx="6" fill="{PAL["blush"]}" stroke="{PAL["crimson"]}" stroke-width="1.2"/>\n'
            f'  <text x="{x+9}" y="{y+20}" font-size="10" class="mono" fill="{PAL["crimson"]}">#{num}</text>\n'
            f'  <text x="{x+9}" y="{y+38}" font-size="10" class="label">{title}</text>\n'
            f'  <text x="{x+9}" y="{y+54}" font-size="8" class="sub">{desc}</text>'
        )
    body = f"""
  <text x="360" y="28" text-anchor="middle" font-size="14" class="title">THE 8 INDIAN MONEY-LEAK CATEGORIES TO SCAN</text>
  {''.join(cards)}
"""
    return wrap_svg(
        720,
        228,
        "V-07 Eight Money Leak Categories",
        "Eight-card scanner grid covering food convenience, forgotten subscriptions, emotional UPI impulse, fees, transport, household waste, social pressure, and mixed business cash.",
        body,
    )


def build_v16_amortisation_split() -> str:
    # Vikram & Priya ₹25,00,000 @ 8.75% / 216 mo: Year 1 Interest = 2,16,386 vs Principal = 59,881 (EMI 23,022.26)
    body = f"""
  <text x="360" y="26" text-anchor="middle" font-size="14" class="title">WHY YEAR-1 EMIs BARELY DENT PRINCIPAL [Illustrative: ₹25L Home Loan @ 8.75%]</text>
  <text x="360" y="42" text-anchor="middle" font-size="9.5" class="sub">Monthly EMI = ₹23,022 • Annual Cash Paid = ₹2,76,267/year • Interest calculates monthly on remaining balance</text>

  <!-- Year 1 Bar: 78.3% Interest, 21.7% Principal (total bar width 520px at x=160) -->
  <text x="28" y="88" font-size="11" class="label">Year 1 (Months 1–12)</text>
  <rect x="175" y="70" width="407" height="28" fill="{PAL['crimson']}"/>
  <rect x="582" y="70" width="113" height="28" fill="{PAL['green']}"/>
  <text x="378" y="88" text-anchor="middle" font-size="10" class="mono" fill="{PAL['white']}">Interest: ₹2,16,386 (78.3%)</text>
  <text x="638" y="88" text-anchor="middle" font-size="9.5" class="mono" fill="{PAL['white']}">Principal 21.7%</text>

  <!-- Year 10 Illustrative Midpoint (~46% Interest, 54% Principal) -->
  <text x="28" y="138" font-size="11" class="label">Year 10 (Mid-Tenure)</text>
  <rect x="175" y="120" width="239" height="28" fill="{PAL['crimson']}"/>
  <rect x="414" y="120" width="281" height="28" fill="{PAL['green']}"/>
  <text x="294" y="138" text-anchor="middle" font-size="10" class="mono" fill="{PAL['white']}">Interest Drops (~46%)</text>
  <text x="554" y="138" text-anchor="middle" font-size="10" class="mono" fill="{PAL['white']}">Principal Rises (~54%)</text>

  <!-- Final Year (~5% Interest, 95% Principal) -->
  <text x="28" y="188" font-size="11" class="label">Year 18 (Final Year)</text>
  <rect x="175" y="170" width="26" height="28" fill="{PAL['crimson']}"/>
  <rect x="201" y="170" width="494" height="28" fill="{PAL['green']}"/>
  <text x="448" y="188" text-anchor="middle" font-size="10" class="mono" fill="{PAL['white']}">Principal: ~95% of Every Rupee Retires Loan</text>

  <text x="360" y="220" text-anchor="middle" font-size="9.5" class="mono" fill="{PAL['ink']}">Key Rule: True Principal Reduction = Opening Balance − Closing Balance (NOT Sum of EMIs Paid)</text>
"""
    return wrap_svg(
        720,
        238,
        "V-16 Home Loan Amortisation Interest vs Principal Split",
        "Stacked bars comparing Year 1 where 78.3 percent of EMIs go to interest versus mid and final years where principal dominates.",
        body,
    )


def build_v18_mad_trap() -> str:
    body = f"""
  <text x="360" y="26" text-anchor="middle" font-size="14" class="title">THE MINIMUM-DUE TRAP [Illustrative: Rohan — ₹1,10,000 Card]</text>
  <text x="360" y="42" text-anchor="middle" font-size="9.5" class="sub">Calculated @ 3.3%/mo + 18% GST on interest • Shows why RBI mandates warning statements</text>

  <!-- Path A: MAD Only -->
  <rect x="28" y="64" width="664" height="68" rx="6" fill="{PAL['blush']}" stroke="{PAL['crimson']}" stroke-width="1.6"/>
  <text x="42" y="86" font-size="11.5" font-family="Manrope,sans-serif" font-weight="800" fill="{PAL['crimson']}">OPTION A: PAYING ONLY 5% MINIMUM AMOUNT DUE (Min ₹200)</text>
  <rect x="42" y="96" width="450" height="20" rx="4" fill="{PAL['crimson']}"/>
  <text x="502" y="110" font-size="10.5" class="mono" fill="{PAL['crimson']}">338 Months (28.2 Yrs)</text>
  <text x="42" y="127" font-size="9.5" class="mono" fill="{PAL['ink']}">Interest + GST Paid: ₹3,77,104  |  Total Cash Drained: ₹4,87,104</text>

  <!-- Path B: Fixed ₹7,000/mo -->
  <rect x="28" y="144" width="664" height="68" rx="6" fill="{PAL['green_bg']}" stroke="{PAL['green']}" stroke-width="1.6"/>
  <text x="42" y="166" font-size="11.5" font-family="Manrope,sans-serif" font-weight="800" fill="{PAL['green']}">OPTION B: COMMITTING A FIXED ₹7,000/MONTH PAYMENT</text>
  <rect x="42" y="176" width="44" height="20" rx="4" fill="{PAL['green']}"/>
  <text x="96" y="190" font-size="10.5" class="mono" fill="{PAL['green']}">25 Months (~2.1 Yrs) — SAVES ₹3,13,637!</text>
  <text x="42" y="207" font-size="9.5" class="mono" fill="{PAL['ink']}">Interest + GST Paid: ₹63,466   |  Total Cash Paid: ₹1,73,466</text>
"""
    return wrap_svg(
        720,
        228,
        "V-18 Credit Card Minimum Due Trap Chart",
        "Bar comparison showing ₹1,10,000 credit card balance taking 338 months and ₹4,87,104 total under 5 percent minimum due versus 25 months and ₹1,73,466 at a fixed ₹7,000 payment.",
        body,
    )


def main() -> None:
    specs = {
        "v01-loan-loop.svg": (
            build_v01_loan_loop(),
            "Front Matter / Day 01",
            "Circular 5-node diagram showing how unexpected expenses, mid-month shortages, and fresh borrowing compound EMIs, with an intervention break marked at Days 10–13.",
        ),
        "v02-money-flow-map.svg": (
            build_v02_money_flow(),
            "Front Matter / Day 05",
            "Four-lane horizontal money-flow split routing ₹65,000 monthly pay into Protect ₹27,000, Commitments ₹8,750, Stabilise ₹5,500, and Direct Attack ₹23,750.",
        ),
        "v03-money-laser-funnel.svg": (
            build_v03_money_laser(),
            "Front Matter",
            "Prism diagram channeling scattered spending leaks and unfocused payments through the 5 MONEY LASER stages onto Priority Target Debt #1.",
        ),
        "v04-emi-burden-gauge.svg": (
            build_v04_emi_burden_gauge(),
            "Day 04",
            "0 to 100 percent horizontal Debt Repayment Ratio meter showing Rohan at 13.5 percent and Deepak at 53.8 percent high stress.",
        ),
        "v05-debt-stack-bars.svg": (
            build_v05_debt_stack_bars(),
            "Day 02",
            "Paired horizontal bar chart comparing balance size vs effective APR across three personal loans for Ananya (₹5,45,000 total).",
        ),
        "v06-money-leak-waterfall.svg": (
            build_v06_waterfall(),
            "Day 07",
            "Waterfall chart subtracting essentials, EMIs, obligations, and buffer from Ananya's ₹85,000 pay to reveal ₹23,060 attack surplus.",
        ),
        "v07-leak-categories-grid.svg": (
            build_v07_leak_grid(),
            "Day 06",
            "Eight-category leak scanner covering food delivery, unused subscriptions, impulse UPI, fees, transport, household bloat, social spending, and mixed business cash.",
        ),
        "v16-amortisation-split-bars.svg": (
            build_v16_amortisation_split(),
            "Day 03 / Day 21",
            "Stacked bars showing Year 1 of an illustrative ₹25 lakh home loan where ₹2,16,386 (78.3%) goes to interest and ₹59,881 (21.7%) to principal.",
        ),
        "v18-minimum-due-trap-chart.svg": (
            build_v18_mad_trap(),
            "Day 03",
            "Comparison bars demonstrating how paying 5 percent minimum due on ₹1,10,000 card debt costs ₹4,87,104 over 338 months versus ₹1,73,466 over 25 months at ₹7,000 fixed.",
        ),
    }

    alt_rows = []
    for fname, (content, day, alt_text) in specs.items():
        (SVG_DIR / fname).write_text(content, encoding="utf-8")
        alt_rows.append((fname, day, alt_text))

    with (ROOT / "visuals" / "alt-text.csv").open("w", newline="", encoding="utf-8") as fh:
        writer = csv.writer(fh)
        writer.writerow(["svg_file", "chapter_placement", "alt_text"])
        writer.writerows(alt_rows)

    print(f"Generated {len(specs)} 2D SVG diagrams + alt-text.csv cleanly.")


if __name__ == "__main__":
    main()
