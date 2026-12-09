"""Build THIR30 Companion Calculators (.xlsx) with OpenPyXL.

Generates build/output/THIR30_Companion_Calculators.xlsx with 5 protected tabs:
  1_Debt_Inventory
  2_CashFlow_Leaks
  3_Avalanche_vs_Snowball
  4_Prepay_Tenure_vs_EMI
  5_MAD_vs_Fixed_Card

Input cells use THIR30 Blush (#FFF2F3) and are unlocked; formula cells are locked
to prevent accidental formula erasure while allowing readers to type freely in
designated input cells. All mathematical defaults come from verified personas.
"""

from __future__ import annotations

from pathlib import Path
from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Protection, Side
from openpyxl.utils import get_column_letter

ROOT = Path(__file__).resolve().parents[1]
OUT_XLSX = ROOT / "build" / "output" / "THIR30_Companion_Calculators.xlsx"

# Brand Styles
CRIMSON = "A30F2D"
ACTION_RED = "E63B50"
BLUSH = "FFF2F3"
SOFT_ROSE = "FBE5E8"
INK = "252126"
MUTED = "574F58"
GREEN_BG = "E8F5EE"
GREEN_FG = "116340"
WHITE = "FFFFFF"
LINE = "D9CFD3"

FILL_HEADER = PatternFill("solid", fgColor=CRIMSON)
FILL_SUBHDR = PatternFill("solid", fgColor=INK)
FILL_INPUT = PatternFill("solid", fgColor=BLUSH)
FILL_TOTAL = PatternFill("solid", fgColor=SOFT_ROSE)
FILL_WIN = PatternFill("solid", fgColor=GREEN_BG)
FILL_CALC = PatternFill("solid", fgColor="FAF9FA")

FONT_TITLE = Font(name="Calibri", size=14, bold=True, color=WHITE)
FONT_TH = Font(name="Calibri", size=10, bold=True, color=WHITE)
FONT_SUB = Font(name="Calibri", size=9.5, bold=True, color=INK)
FONT_BODY = Font(name="Calibri", size=10, bold=False, color=INK)
FONT_INPUT = Font(name="Calibri", size=10, bold=True, color=CRIMSON)
FONT_TOTAL = Font(name="Calibri", size=10.5, bold=True, color=INK)
FONT_WIN = Font(name="Calibri", size=10.5, bold=True, color=GREEN_FG)
FONT_NOTE = Font(name="Calibri", size=9, italic=True, color=MUTED)

THIN_BORDER = Border(
    left=Side(style="thin", color=LINE),
    right=Side(style="thin", color=LINE),
    top=Side(style="thin", color=LINE),
    bottom=Side(style="thin", color=LINE),
)
INPUT_BORDER = Border(
    left=Side(style="thin", color=ACTION_RED),
    right=Side(style="thin", color=ACTION_RED),
    top=Side(style="thin", color=ACTION_RED),
    bottom=Side(style="thin", color=ACTION_RED),
)

FMT_INR = '₹#,##,##0.00'
FMT_INT = '#,##0'
FMT_PCT = '0.0%'
FMT_PCT2 = '0.00%'


def style_banner(ws, max_col: int, title: str, subtitle: str) -> None:
    ws.merge_cells(start_row=1, start_column=1, end_row=1, end_column=max_col)
    c1 = ws.cell(1, 1, title)
    c1.fill = FILL_HEADER
    c1.font = FONT_TITLE
    c1.alignment = Alignment(horizontal="left", vertical="center", indent=1)
    ws.row_dimensions[1].height = 28

    ws.merge_cells(start_row=2, start_column=1, end_row=2, end_column=max_col)
    c2 = ws.cell(2, 1, subtitle)
    c2.fill = FILL_CALC
    c2.font = FONT_NOTE
    c2.alignment = Alignment(horizontal="left", vertical="center", indent=1)
    ws.row_dimensions[2].height = 20


def mark_input(cell, num_fmt: str | None = None) -> None:
    cell.fill = FILL_INPUT
    cell.font = FONT_INPUT
    cell.border = INPUT_BORDER
    cell.protection = Protection(locked=False)
    if num_fmt:
        cell.number_format = num_fmt


def mark_calc(cell, num_fmt: str | None = None, total: bool = False, win: bool = False) -> None:
    cell.fill = FILL_WIN if win else (FILL_TOTAL if total else FILL_CALC)
    cell.font = FONT_WIN if win else (FONT_TOTAL if total else FONT_BODY)
    cell.border = THIN_BORDER
    cell.protection = Protection(locked=True)
    if num_fmt:
        cell.number_format = num_fmt


def enable_sheet_protection(ws) -> None:
    ws.protection.sheet = True
    ws.protection.selectLockedCells = True
    ws.protection.selectUnlockedCells = True
    ws.views.sheetView[0].showGridLines = True


def build_tab1_inventory(wb: Workbook) -> None:
    ws = wb.active
    ws.title = "1_Debt_Inventory"
    style_banner(
        ws,
        8,
        "THIR30 — TAB 1: MASTER LOAN INVENTORY & EMI BURDEN (DRR)",
        "Edit ONLY Blush cells (#FFF2F3). Formula cells stay protected. Example loaded: Ananya (P-2).",
    )

    ws["B4"] = "Monthly Net Take-Home Income (I):"
    ws["B4"].font = FONT_SUB
    ws["D4"] = 85000
    mark_input(ws["D4"], FMT_INR)
    ws.merge_cells("E4:H4")
    ws["E4"] = "Use 6-month average if income is variable; never enter gross CTC."
    ws["E4"].font = FONT_NOTE

    headers = [
        "#",
        "Lender & Account Name",
        "Category",
        "Sanction >= Jan 2026 & Floating? (Y/N)",
        "Reducing APR (%)",
        "Regular Principal (₹)",
        "Overdue Arrears (₹)",
        "Monthly EMI / Due (₹)",
    ]
    for idx, h in enumerate(headers, start=1):
        c = ws.cell(6, idx, h)
        c.fill = FILL_SUBHDR
        c.font = FONT_TH
        c.alignment = Alignment(horizontal="center" if idx != 2 else "left", vertical="center", wrap_text=True)
    ws.row_dimensions[6].height = 28

    ananya_rows = [
        (1, "Personal Loan A (App Loan)", "Personal Loan", "N", 0.18, 180000, 0, 6490),
        (2, "Personal Loan B (Credit Line)", "Personal Loan", "N", 0.14, 45000, 0, 2800),
        (3, "Personal Loan C (Bank PL)", "Personal Loan", "N", 0.135, 320000, 0, 8650),
        (4, "", "", "", 0.0, 0, 0, 0),
        (5, "", "", "", 0.0, 0, 0, 0),
        (6, "", "", "", 0.0, 0, 0, 0),
    ]
    for offset, row_vals in enumerate(ananya_rows):
        r = 7 + offset
        ws.row_dimensions[r].height = 21
        for col_i, val in enumerate(row_vals, start=1):
            cell = ws.cell(r, col_i, val)
            if col_i == 1:
                mark_calc(cell, FMT_INT)
                cell.alignment = Alignment(horizontal="center", vertical="center")
            else:
                fmt = FMT_PCT2 if col_i == 5 else (FMT_INR if col_i >= 6 else None)
                mark_input(cell, fmt)
                if col_i >= 5:
                    cell.alignment = Alignment(horizontal="right", vertical="center")

    # Totals Row 13
    ws.row_dimensions[13].height = 24
    ws.cell(13, 2, "TOTAL PORTFOLIO").font = FONT_TOTAL
    for c in range(1, 9):
        mark_calc(ws.cell(13, c), total=True)
    ws.cell(13, 5, "=MAX(E7:E12)")
    ws.cell(13, 5).number_format = FMT_PCT2
    ws.cell(13, 6, "=SUM(F7:F12)")
    ws.cell(13, 6).number_format = FMT_INR
    ws.cell(13, 7, "=SUM(G7:G12)")
    ws.cell(13, 7).number_format = FMT_INR
    ws.cell(13, 8, "=SUM(H7:H12)")
    ws.cell(13, 8).number_format = FMT_INR

    # Summary Metrics Rows 15-18
    summary_items = [
        (15, "Combined Total Debt (Regular Principal + Overdue Arrears):", "=F13+G13", FMT_INR, False),
        (16, "Debt Repayment Ratio (DRR = Monthly Dues / Net Income):", "=IF(D4>0,ROUND(H13/D4,3),0)", FMT_PCT, False),
        (17, "DRR Tracking Band (Non-Statutory Personal Risk Indicator):",
         '=IF(D16>0.5,"HIGH STRESS (>50%) — Review Arrears & Lender Options",IF(D16>=0.35,"MODERATE (35-50%) — Tighten Leaks","COMFORTABLE (<35%)"))',
         None, True),
        (18, "Highest Borrowing Cost (Target APR Ceiling):", "=MAX(E7:E12)", FMT_PCT2, False),
    ]
    for r, label, formula, fmt, win in summary_items:
        ws.merge_cells(start_row=r, start_column=2, end_row=r, end_column=3)
        lc = ws.cell(r, 2, label)
        lc.font = FONT_SUB
        vc = ws.cell(r, 4, formula)
        mark_calc(vc, fmt, total=not win, win=win)
        if win:
            ws.merge_cells(start_row=r, start_column=4, end_row=r, end_column=8)
        ws.row_dimensions[r].height = 22

    # Flat-Rate to Effective Reducing APR Estimator (Day 03 / Karthik Check)
    ws.merge_cells("B20:H20")
    fh = ws.cell(20, 2, "DAY 03 FLAT-RATE TO EFFECTIVE REDUCING APR ESTIMATOR (Example: Karthik 9.5% Flat Car Loan)")
    fh.fill = FILL_SUBHDR
    fh.font = FONT_TH
    ws.row_dimensions[20].height = 24
    flat_inputs = [
        (21, "Sample / Quoted Principal (₹)", 420000, FMT_INR, True),
        (22, "Quoted Flat Annual Interest Rate (%)", 0.095, FMT_PCT2, True),
        (23, "Loan Tenure (Months)", 48, FMT_INT, True),
        (24, "Quoted Flat Monthly EMI (₹)", "=ROUND((D21+(D21*D22*(D23/12)))/D23,2)", FMT_INR, False),
        (25, "True Effective Reducing-Balance APR (%):", "=ROUND(RATE(D23,-D24,D21)*12,4)", FMT_PCT2, False),
    ]
    for r, lbl, val, fmt, is_inp in flat_inputs:
        ws.merge_cells(start_row=r, start_column=2, end_row=r, end_column=3)
        ws.cell(r, 2, lbl).font = FONT_SUB
        cell = ws.cell(r, 4, val)
        if is_inp:
            mark_input(cell, fmt)
        else:
            mark_calc(cell, fmt, win=(r == 25))
        ws.row_dimensions[r].height = 21

    widths = [6, 30, 18, 22, 16, 20, 18, 20]
    for i, w in enumerate(widths, start=1):
        ws.column_dimensions[get_column_letter(i)].width = w
    enable_sheet_protection(ws)


def build_tab2_cashflow(wb: Workbook) -> None:
    ws = wb.create_sheet("2_CashFlow_Leaks")
    style_banner(
        ws,
        5,
        "THIR30 — TAB 2: PRIORITY CASH FLOW & LEAK TRACKER",
        "Auto-pulls Income & Dues from Tab 1. Protect Rent, Food & Health Cover BEFORE debt boost.",
    )

    rows = [
        (4, "Net Monthly Take-Home Income (I)", "='1_Debt_Inventory'!D4", False, FMT_INR, "Linked from Tab 1"),
        (5, "1. PROTECT — Essentials (E: Rent, Food, Utilities, Term/Health Insurance)", 33000, True, FMT_INR, "Never slash essential cover"),
        (6, "1b. PROTECT — Obligatory Family / Tax Support (P)", 4000, True, FMT_INR, "Dependants, school, advance tax"),
        (7, "2. COMMITMENTS — Contractual Minimum Dues (D_min)", "='1_Debt_Inventory'!H13", False, FMT_INR, "Always pay contractual EMIs first"),
        (8, "PROTECTED BASELINE FLOOR (E + P + D_min)", "=C5+C6+C7", False, FMT_INR, "First rupees allocated on payday"),
        (9, "TRUE MONTHLY SURPLUS / DEFICIT (S = I - Floor)", "=C4-C8", False, FMT_INR, "Positive = fuel; Negative = triage"),
        (10, "3. STABILISE — Starter Emergency Buffer Contribution (B)", 4000, True, FMT_INR, "Pause once Stage 1 reaches 100%"),
        (11, "4. DIRECT — Modest Guilt-Free Living Cap (C)", 3000, True, FMT_INR, "Prevents crash-budget bingeing"),
        (12, "ADDITIONAL REPAYMENT CAPACITY (A = MAX(0, S - B - C))", "=MAX(0,C9-C10-C11)", False, FMT_INR, "Maximum theoretical monthly attack"),
        (13, "Conservative Committed Monthly Attack Pool (Used on Tab 3)", 5000, True, FMT_INR, "Example: ₹5,000 starter push"),
    ]
    ws.cell(3, 2, "Cash-Flow Priority Step").font = FONT_TH
    ws.cell(3, 2).fill = FILL_SUBHDR
    ws.cell(3, 3, "Monthly Amount (₹)").font = FONT_TH
    ws.cell(3, 3).fill = FILL_SUBHDR
    ws.cell(3, 4, "Guidance Note").font = FONT_TH
    ws.cell(3, 4).fill = FILL_SUBHDR
    ws.merge_cells("D3:E3")

    for r, label, val, is_inp, fmt, note in rows:
        ws.row_dimensions[r].height = 22
        lc = ws.cell(r, 2, label)
        lc.font = FONT_TOTAL if not is_inp and r in (8, 9, 12) else FONT_BODY
        vc = ws.cell(r, 3, val)
        if is_inp:
            mark_input(vc, fmt)
        else:
            mark_calc(vc, fmt, total=(r in (8, 9)), win=(r == 12))
        ws.merge_cells(start_row=r, start_column=4, end_row=r, end_column=5)
        nc = ws.cell(r, 4, note)
        nc.font = FONT_NOTE

    # Leaks section rows 16-24
    ws.cell(15, 2, "Money-Leak Audit Category (Days 06, 09 & 12)").fill = FILL_SUBHDR
    ws.cell(15, 2).font = FONT_TH
    ws.cell(15, 3, "Monthly Leak (₹)").fill = FILL_SUBHDR
    ws.cell(15, 3).font = FONT_TH
    ws.cell(15, 4, "Annualized Cost (×12)").fill = FILL_SUBHDR
    ws.cell(15, 4).font = FONT_TH
    ws.cell(15, 5, "Kill Switch / Cap Rule").fill = FILL_SUBHDR
    ws.cell(15, 5).font = FONT_TH
    ws.row_dimensions[15].height = 24

    leaks = [
        ("Unused Subscriptions & UPI Mandates", 1500, "Cancel & revoke UPI AutoPay"),
        ("Cloud Kitchen / Delivery Markups", 2200, "Day 12: Cap ₹3,000 (Save ₹2,200)"),
        ("Quick-Commerce / App Additions", 1800, "Day 12: Unlink 1-click checkout"),
        ("Short Cab Hops & Convenience Fees", 650, "Metro / walk below 2 km"),
        ("Custom Leak #5", 0, ""),
        ("Custom Leak #6", 0, ""),
    ]
    for idx, (cat, amt, rule) in enumerate(leaks):
        r = 16 + idx
        ws.row_dimensions[r].height = 20
        mark_input(ws.cell(r, 2, cat))
        mark_input(ws.cell(r, 3, amt), FMT_INR)
        c_ann = ws.cell(r, 4, f"=C{r}*12")
        mark_calc(c_ann, FMT_INR)
        mark_input(ws.cell(r, 5, rule))

    ws.row_dimensions[22].height = 24
    mark_calc(ws.cell(22, 2, "TOTAL REDUCIBLE LEAKS"), total=True)
    c_ml = ws.cell(22, 3, "=SUM(C16:C21)")
    mark_calc(c_ml, FMT_INR, total=True)
    c_al = ws.cell(22, 4, "=SUM(D16:D21)")
    mark_calc(c_al, FMT_INR, win=True)
    mark_calc(ws.cell(22, 5, "Redirect leak cuts cleanly into Buffer B / Attack A"), total=True)

    widths = [4, 48, 20, 22, 32]
    for i, w in enumerate(widths, start=1):
        ws.column_dimensions[get_column_letter(i)].width = w
    enable_sheet_protection(ws)


def _write_strategy_block(
    ws,
    start_col: int,
    header_label: str,
    loans: list[tuple[str, float, float, float]],
    extra_ref: str,
    max_months: int = 60,
) -> dict[str, str]:
    """Write a complete 60-month 3-loan cascade schedule starting at column `start_col`.

    Columns relative to start_col (0..11 = 12 columns per strategy):
      +0: Month (1..60)
      +1..+3: Opening Balances (L1, L2, L3)
      +4..+6: Monthly Interest Accrued (I1, I2, I3)
      +7: Total Interest Paid This Month
      +8..+10: Closing Balances (End1, End2, End3)
      +11: Portfolio Active? (1 if any opening > 0.005 else 0)
    Wait - keep all formula intermediate columns inside 15 clean columns so Excel stays zero-macro!
    Columns +0..+14 (15 cols):
      0: Month m
      1,2,3: Open Bal L1, L2, L3
      4,5,6: Int I1, I2, I3
      7,8,9: MinPaid M1, M2, M3 (hidden/compact calc cols)
      10,11,12: AttackPaid A1, A2, A3
      13,14,15: End Bal E1, E2, E3 (Total 16 cols + TotalInt + ActiveFlag)
    Wait: 18 columns cleanly handles L1, L2, L3 with zero approximation and matches calc/core.py!
    """
    c0 = start_col
    L = get_column_letter
    # Parameter rows 5..7 hold sorted Priority Order Loan 1, 2, 3 for this strategy
    # Header at row 4
    ws.merge_cells(start_row=4, start_column=c0, end_row=4, end_column=c0 + 5)
    hdr = ws.cell(4, c0, header_label)
    hdr.fill = FILL_SUBHDR
    hdr.font = FONT_TH

    sub_h = ["Order", "Loan Name", "Principal (₹)", "APR", "EMI (₹)", "First Exit Mo"]
    for j, sh in enumerate(sub_h):
        c = ws.cell(5, c0 + j, sh)
        c.fill = FILL_CALC
        c.font = FONT_SUB

    for idx, (nm, pr, apr, emi) in enumerate(loans):
        r = 6 + idx
        ws.cell(r, c0, f"#{idx+1}").font = FONT_SUB
        mark_input(ws.cell(r, c0 + 1, nm))
        mark_input(ws.cell(r, c0 + 2, pr), FMT_INR)
        mark_input(ws.cell(r, c0 + 3, apr), FMT_PCT2)
        mark_input(ws.cell(r, c0 + 4, emi), FMT_INR)
        # First exit month of this loan computed from its End Bal column (col c0 + 13 + idx)
        # First month where End == 0 AND Open > 0
        # Month 1..60 rows start at row 12 -> 12..71
        end_col = L(c0 + 13 + idx)
        prin_ref = f"${L(c0+2)}${r}"
        c_exit = ws.cell(r, c0 + 5, f'=IF({prin_ref}>0.005,COUNTIF({end_col}12:{end_col}71,">0.005")+1,999)')
        mark_calc(c_exit, FMT_INT)

    # Row 9: Strategy Summary Box
    ws.cell(9, c0, "Months to Debt Free:").font = FONT_SUB
    act_col = L(c0 + 17)
    int_col = L(c0 + 16)
    e1c, e2c, e3c = L(c0 + 13), L(c0 + 14), L(c0 + 15)
    c_tot_m = ws.cell(9, c0 + 1, f'=IF(MAX({e1c}71,{e2c}71,{e3c}71)>0.005,60,SUM({act_col}12:{act_col}71))')
    mark_calc(c_tot_m, FMT_INT, total=True)

    ws.cell(9, c0 + 2, "Total Interest Paid:").font = FONT_SUB
    c_tot_i = ws.cell(9, c0 + 3, f"=ROUND(SUM({int_col}12:{int_col}71),2)")
    mark_calc(c_tot_i, FMT_INR, total=True)

    ws.cell(9, c0 + 4, "1st Closure Mo:").font = FONT_SUB
    c_first = ws.cell(9, c0 + 5, f"=IF(MIN({L(c0+5)}6:{L(c0+5)}8)=999,0,MIN({L(c0+5)}6:{L(c0+5)}8))")
    mark_calc(c_first, FMT_INT, win=True)

    ws.cell(10, c0, "Horizon Check:").font = FONT_SUB
    ws.merge_cells(start_row=10, start_column=c0 + 1, end_row=10, end_column=c0 + 5)
    c_hor = ws.cell(
        10,
        c0 + 1,
        f'=IF(MAX({e1c}71,{e2c}71,{e3c}71)>0.005,"60+ mo remaining (Check Day 20 restructure / +Surplus)","Clears all active entered loans within 60 months")',
    )
    mark_calc(c_hor)

    # Table headers Row 11
    sched_headers = [
        "Mo",
        "Open 1", "Open 2", "Open 3",
        "Int 1", "Int 2", "Int 3",
        "Min 1", "Min 2", "Min 3",
        "Atk 1", "Atk 2", "Atk 3",
        "End 1", "End 2", "End 3",
        "Mo Interest", "Active?",
    ]
    for j, sh in enumerate(sched_headers):
        c = ws.cell(11, c0 + j, sh)
        c.fill = FILL_SUBHDR
        c.font = FONT_TH
        c.alignment = Alignment(horizontal="center", vertical="center")

    # References to fixed loan params (rows 6,7,8):
    # Principal cols: L(c0+2)6,7,8 | APR cols: L(c0+3)6,7,8 | EMI cols: L(c0+4)6,7,8
    p1_ref, p2_ref, p3_ref = f"${L(c0+2)}$6", f"${L(c0+2)}$7", f"${L(c0+2)}$8"
    r1_ref, r2_ref, r3_ref = f"${L(c0+3)}$6", f"${L(c0+3)}$7", f"${L(c0+3)}$8"
    e1_ref, e2_ref, e3_ref = f"${L(c0+4)}$6", f"${L(c0+4)}$7", f"${L(c0+4)}$8"
    pool_sum = f"({e1_ref}+{e2_ref}+{e3_ref}+{extra_ref})"

    for m in range(1, max_months + 1):
        row = 11 + m
        ws.cell(row, c0, m).alignment = Alignment(horizontal="center")
        mark_calc(ws.cell(row, c0), FMT_INT)

        o1, o2, o3 = L(c0 + 1), L(c0 + 2), L(c0 + 3)
        i1, i2, i3 = L(c0 + 4), L(c0 + 5), L(c0 + 6)
        m1, m2, m3 = L(c0 + 7), L(c0 + 8), L(c0 + 9)
        a1, a2, a3 = L(c0 + 10), L(c0 + 11), L(c0 + 12)
        d1, d2, d3 = L(c0 + 13), L(c0 + 14), L(c0 + 15)

        if m == 1:
            ws.cell(row, c0 + 1, f"={p1_ref}")
            ws.cell(row, c0 + 2, f"={p2_ref}")
            ws.cell(row, c0 + 3, f"={p3_ref}")
        else:
            ws.cell(row, c0 + 1, f"={d1}{row-1}")
            ws.cell(row, c0 + 2, f"={d2}{row-1}")
            ws.cell(row, c0 + 3, f"={d3}{row-1}")

        ws.cell(row, c0 + 4, f"=IF({o1}{row}>0.005,ROUND({o1}{row}*{r1_ref}/12,2),0)")
        ws.cell(row, c0 + 5, f"=IF({o2}{row}>0.005,ROUND({o2}{row}*{r2_ref}/12,2),0)")
        ws.cell(row, c0 + 6, f"=IF({o3}{row}>0.005,ROUND({o3}{row}*{r3_ref}/12,2),0)")

        ws.cell(row, c0 + 7, f"=IF({o1}{row}>0.005,MIN({o1}{row}+{i1}{row},{e1_ref}),0)")
        ws.cell(row, c0 + 8, f"=IF({o2}{row}>0.005,MIN({o2}{row}+{i2}{row},{e2_ref}),0)")
        ws.cell(row, c0 + 9, f"=IF({o3}{row}>0.005,MIN({o3}{row}+{i3}{row},{e3_ref}),0)")

        # Pool left after minimums: MAX(0, PoolSum - (M1+M2+M3)) when any loan is active
        spill_expr = f"MAX(0,IF(MAX({o1}{row},{o2}{row},{o3}{row})>0.005,{pool_sum},0)-({m1}{row}+{m2}{row}+{m3}{row}))"
        rem1 = f"MAX(0,{o1}{row}+{i1}{row}-{m1}{row})"
        rem2 = f"MAX(0,{o2}{row}+{i2}{row}-{m2}{row})"
        rem3 = f"MAX(0,{o3}{row}+{i3}{row}-{m3}{row})"

        ws.cell(row, c0 + 10, f"=MIN({rem1},{spill_expr})")
        ws.cell(row, c0 + 11, f"=MIN({rem2},MAX(0,{spill_expr}-{a1}{row}))")
        ws.cell(row, c0 + 12, f"=MIN({rem3},MAX(0,{spill_expr}-{a1}{row}-{a2}{row}))")

        ws.cell(row, c0 + 13, f"=IF({o1}{row}+{i1}{row}-{m1}{row}-{a1}{row}<=0.005,0,ROUND({o1}{row}+{i1}{row}-{m1}{row}-{a1}{row},2))")
        ws.cell(row, c0 + 14, f"=IF({o2}{row}+{i2}{row}-{m2}{row}-{a2}{row}<=0.005,0,ROUND({o2}{row}+{i2}{row}-{m2}{row}-{a2}{row},2))")
        ws.cell(row, c0 + 15, f"=IF({o3}{row}+{i3}{row}-{m3}{row}-{a3}{row}<=0.005,0,ROUND({o3}{row}+{i3}{row}-{m3}{row}-{a3}{row},2))")

        ws.cell(row, c0 + 16, f"={i1}{row}+{i2}{row}+{i3}{row}")
        ws.cell(row, c0 + 17, f"=IF(MAX({o1}{row},{o2}{row},{o3}{row})>0.005,1,0)")

        for col_offset in range(1, 17):
            mark_calc(ws.cell(row, c0 + col_offset), FMT_INR)
        mark_calc(ws.cell(row, c0 + 17), FMT_INT)

    # Collapse helper columns (Min & Atk) slightly narrower for crisp display while keeping visible
    for offset in range(7, 13):
        ws.column_dimensions[L(c0 + offset)].width = 11
    for offset in (1, 2, 3, 13, 14, 15, 16):
        ws.column_dimensions[L(c0 + offset)].width = 13
    for offset in (4, 5, 6):
        ws.column_dimensions[L(c0 + offset)].width = 11
    ws.column_dimensions[L(c0)].width = 6
    ws.column_dimensions[L(c0 + 17)].width = 9

    return {
        "months_cell": f"{L(c0+1)}9",
        "interest_cell": f"{L(c0+3)}9",
        "first_exit_cell": f"{L(c0+5)}9",
    }


def build_tab3_strategy(wb: Workbook) -> None:
    ws = wb.create_sheet("3_Avalanche_vs_Snowball")
    style_banner(
        ws,
        38,
        "THIR30 — TAB 3: AVALANCHE VS. SNOWBALL 60-MONTH CASCADE SIMULATOR",
        "Enter up to 3 active loans sorted High-to-Low APR (Left) & Small-to-Large Balance (Right). Note: Borrowers with 4+ loans or arrears triage Day 20 first.",
    )

    ws["B3"] = "Committed Monthly Attack Pool (A):"
    ws["B3"].font = FONT_SUB
    ws["D3"] = "='2_CashFlow_Leaks'!C13"
    mark_calc(ws["D3"], FMT_INR, total=True)

    av_refs = _write_strategy_block(
        ws,
        start_col=2,
        header_label="STRATEGY A: DEBT AVALANCHE (Highest APR First)",
        loans=[
            ("Personal Loan A (App)", 180000, 0.18, 6490),
            ("Personal Loan B (Line)", 45000, 0.14, 2800),
            ("Personal Loan C (Bank)", 320000, 0.135, 8650),
        ],
        extra_ref="$D$3",
        max_months=60,
    )

    sb_refs = _write_strategy_block(
        ws,
        start_col=21,
        header_label="STRATEGY B: DEBT SNOWBALL (Smallest Balance First)",
        loans=[
            ("Personal Loan B (Line)", 45000, 0.14, 2800),
            ("Personal Loan A (App)", 180000, 0.18, 6490),
            ("Personal Loan C (Bank)", 320000, 0.135, 8650),
        ],
        extra_ref="$D$3",
        max_months=60,
    )

    ws["F3"] = "Avalanche Interest Saved vs. Snowball:"
    ws["F3"].font = FONT_SUB
    ws["H3"] = f"=ROUND({sb_refs['interest_cell']}-{av_refs['interest_cell']},2)"
    mark_calc(ws["H3"], FMT_INR, win=True)

    enable_sheet_protection(ws)


def build_tab4_prepay(wb: Workbook) -> None:
    ws = wb.create_sheet("4_Prepay_Tenure_vs_EMI")
    style_banner(
        ws,
        12,
        "THIR30 — TAB 4: PREPAYMENT INTELLIGENCE (TENURE CUT VS. EMI CUT)",
        "Check Sanction Date (>= Jan 1, 2026) & Floating/Individual/MSE Scope in KFS! Example loaded: Vikram & Priya ₹25L Home Loan.",
    )

    inputs = [
        (4, "Outstanding Loan Principal (₹)", 2500000, FMT_INR),
        (5, "Annual Reducing Interest Rate (%)", 0.0875, FMT_PCT2),
        (6, "Remaining Tenure (Months, <= 360)", 216, FMT_INT),
        (7, "Month-1 Lump-Sum Prepayment (₹)", 200000, FMT_INR),
        (8, "Prepayment Penalty % Per KFS (0% if Jan 2026 eligible)", 0.0, FMT_PCT2),
        (9, "GST on Fee (%)", 0.18, FMT_PCT),
    ]
    for r, lbl, val, fmt in inputs:
        ws.merge_cells(start_row=r, start_column=2, end_row=r, end_column=3)
        ws.cell(r, 2, lbl).font = FONT_SUB
        mark_input(ws.cell(r, 4, val), fmt)
        ws.row_dimensions[r].height = 20

    # Summary Block F4:I9
    summary = [
        (4, "Current Baseline Monthly EMI:", "=ROUND(PMT(D5/12,D6,-D4),2)", FMT_INR, False),
        (5, "Baseline Total Interest (No Prepay):", "=ROUND(SUM(E13:E372),2)", FMT_INR, False),
        (6, "Tenure-Cut Exit Month (Keep EMI):", '=IF(SUM(G13:G372)=0,1,COUNTIF(H13:H372,">0.005")+1)', FMT_INT, False),
        (7, "Tenure-Cut Net Interest Saved (After Fee+GST):", "=ROUND(G5-SUM(G13:G372)-(MIN(D7,D4)*D8*(1+D9)),2)", FMT_INR, True),
        (8, "EMI-Cut New Monthly EMI:", "=IF(D6<=1,0,ROUND(PMT(D5/12,D6-1,-(MAX(0,ROUND(D4+ROUND(D4*D5/12,2)-G4,2)-MIN(D4,D7)))),2))", FMT_INR, False),
        (9, "EMI-Cut Net Interest Saved (After Fee+GST):", "=ROUND(G5-SUM(J13:J372)-(MIN(D7,D4)*D8*(1+D9)),2)", FMT_INR, False),
    ]
    for r, lbl, formula, fmt, win in summary:
        ws.merge_cells(start_row=r, start_column=5, end_row=r, end_column=6)
        ws.cell(r, 5, lbl).font = FONT_SUB
        mark_calc(ws.cell(r, 7, formula), fmt, total=not win, win=win)

    ws.cell(4, 9, "TENURE CUT EXTRA GAIN vs EMI CUT:").font = FONT_SUB
    ws.cell(5, 9, "=ROUND(G7-G9,2)")
    mark_calc(ws.cell(5, 9), FMT_INR, win=True)
    ws.cell(6, 9, "Months Saved Under Tenure Cut:").font = FONT_SUB
    ws.cell(7, 9, "=D6-G6")
    mark_calc(ws.cell(7, 9), FMT_INT, win=True)

    # Amortization table rows 13..372 (360 months)
    # B: Month | C: Base Open | D: Base EMI | E: Base Int | F: Base End
    # G: TenureCut Int | H: TenureCut End | I: EMICut Open | J: EMICut Int | K: EMICut End
    hdrs = [
        "Mo", "Base Open", "Base Pay", "Base Int", "Base End",
        "TenureCut Int", "TenureCut End",
        "EMICut Open", "EMICut Int", "EMICut End",
    ]
    for j, h in enumerate(hdrs, start=2):
        c = ws.cell(12, j, h)
        c.fill = FILL_SUBHDR
        c.font = FONT_TH
        c.alignment = Alignment(horizontal="center")

    for m in range(1, 361):
        r = 12 + m
        ws.cell(r, 2, m)
        mark_calc(ws.cell(r, 2), FMT_INT)
        # Baseline (C..F -> cols 3..6)
        ws.cell(r, 3, f"=IF({m}>$D$6,0,{'$D$4' if m==1 else f'F{r-1}'})")
        ws.cell(r, 4, f"=IF(C{r}>0.005,MIN(C{r}+E{r},$G$4),0)")
        ws.cell(r, 5, f"=IF(C{r}>0.005,ROUND(C{r}*$D$5/12,2),0)")
        ws.cell(r, 6, f"=MAX(0,ROUND(C{r}+E{r}-D{r},2))")

        # Tenure Cut (cols 7..8 -> Int in G, End in H; opens from $D$4 if m=1 else H{r-1})
        open_t = "$D$4" if m == 1 else f"H{r-1}"
        ws.cell(r, 7, f"=IF({open_t}>0.005,ROUND({open_t}*$D$5/12,2),0)")
        prepay_m = "$D$7" if m == 1 else "0"
        ws.cell(r, 8, f"=IF({open_t}>0.005,IF({open_t}+G{r}-MIN({open_t}+G{r},$G$4)-{prepay_m}<=0.005,0,ROUND(MAX(0,{open_t}+G{r}-MIN({open_t}+G{r},$G$4)-{prepay_m}),2)),0)")

        # EMI Cut (cols 9..11 -> I=Open, J=Int, K=End)
        ws.cell(r, 9, f"=IF({m}>$D$6,0,{'$D$4' if m==1 else f'K{r-1}'})")
        ws.cell(r, 10, f"=IF(I{r}>0.005,ROUND(I{r}*$D$5/12,2),0)")
        if m == 1:
            ws.cell(r, 11, f"=MAX(0,ROUND(I{r}+J{r}-MIN(I{r}+J{r},$G$4)-$D$7,2))")
        else:
            ws.cell(r, 11, f"=MAX(0,ROUND(I{r}+J{r}-MIN(I{r}+J{r},$G$8),2))")

        for col_i in range(3, 12):
            mark_calc(ws.cell(r, col_i), FMT_INR)

    for j, w in enumerate([4, 7, 16, 15, 15, 16, 15, 16, 16, 15, 16], start=1):
        ws.column_dimensions[get_column_letter(j)].width = w
    enable_sheet_protection(ws)


def build_tab5_mad(wb: Workbook) -> None:
    ws = wb.create_sheet("5_MAD_vs_Fixed_Card")
    style_banner(
        ws,
        11,
        "THIR30 — TAB 5: CREDIT CARD MINIMUM DUE (MAD) TRAP VS. FIXED PAYDOWN",
        "Shows exact compounding with 18% GST on card finance charges. Example loaded: Rohan (P-1) ₹1,10,000 Card.",
    )

    inputs = [
        (4, "Current Revolving Card Balance (₹)", 110000, FMT_INR),
        (5, "Monthly Interest Rate (% / month)", 0.033, FMT_PCT2),
        (6, "GST on Finance Charges (%)", 0.18, FMT_PCT),
        (7, "Minimum Amount Due % (MAD %)", 0.05, FMT_PCT),
        (8, "Minimum Floor Due (₹)", 200, FMT_INR),
        (9, "Chosen Fixed Monthly Paydown (₹)", 7000, FMT_INR),
    ]
    for r, lbl, val, fmt in inputs:
        ws.merge_cells(start_row=r, start_column=2, end_row=r, end_column=3)
        ws.cell(r, 2, lbl).font = FONT_SUB
        mark_input(ws.cell(r, 4, val), fmt)
        ws.row_dimensions[r].height = 20

    summary = [
        (4, "MAD-Only Months to Clear (<=360 mo):", '=COUNTIF(E13:E372,">0.50")+1', FMT_INT, False),
        (5, "MAD-Only Total Paid (Incl. Interest + GST):", "=ROUND(SUM(F13:F372),2)", FMT_INR, False),
        (6, "Fixed Paydown Months to Clear:", '=COUNTIF(I13:I372,">0.50")+1', FMT_INT, True),
        (7, "Fixed Paydown Total Paid:", "=ROUND(SUM(J13:J372),2)", FMT_INR, True),
        (8, "NET CASH SAVED BY PAYING FIXED AMOUNT:", "=ROUND(G5-G7,2)", FMT_INR, True),
    ]
    for r, lbl, formula, fmt, win in summary:
        ws.merge_cells(start_row=r, start_column=5, end_row=r, end_column=6)
        ws.cell(r, 5, lbl).font = FONT_SUB
        mark_calc(ws.cell(r, 7, formula), fmt, total=not win, win=win)

    hdrs = ["Mo", "MAD Open", "MAD Int+GST", "MAD Paid", "MAD End", "Fix Open", "Fix Int+GST", "Fix Paid", "Fix End"]
    for j, h in enumerate(hdrs, start=2):
        c = ws.cell(12, j, h)
        c.fill = FILL_SUBHDR
        c.font = FONT_TH
        c.alignment = Alignment(horizontal="center")

    # Columns: 2=Mo, 3=MAD_Open(C), 4=MAD_Fin(D), 5=MAD_Pay(E)... wait: check summary letters!
    # Look at summary above: E13:E372 vs F13:F372 -> let's map columns carefully:
    # Col 2 (B)=Mo, Col 3 (C)=MAD_Open, Col 4 (D)=MAD_Fin, Col 5 (E)=MAD_End, Col 6 (F)=MAD_Paid
    # Col 7 (G)=Fix_Open, Col 8 (H)=Fix_Fin, Col 9 (I)=Fix_End, Col 10 (J)=Fix_Paid
    hdrs2 = ["Mo", "MAD Open", "MAD Int+GST", "MAD End", "MAD Paid", "Fix Open", "Fix Int+GST", "Fix End", "Fix Paid"]
    for j, h in enumerate(hdrs2, start=2):
        ws.cell(12, j, h)

    for m in range(1, 361):
        r = 12 + m
        ws.cell(r, 2, m)
        mark_calc(ws.cell(r, 2), FMT_INT)

        # MAD Track: C=Open, D=Fin, E=End, F=Paid
        ws.cell(r, 3, "=$D$4" if m == 1 else f"=E{r-1}")
        ws.cell(r, 4, f"=IF(C{r}>0.50,ROUND(C{r}*$D$5*(1+$D$6),2),0)")
        ws.cell(r, 6, f"=IF(C{r}>0.50,MIN(C{r}+D{r},MAX($D$8,ROUND(C{r}*$D$7,2))),0)")
        ws.cell(r, 5, f"=MAX(0,ROUND(C{r}+D{r}-F{r},2))")

        # Fixed Track: G=Open, H=Fin, I=End, J=Paid
        ws.cell(r, 7, "=$D$4" if m == 1 else f"=I{r-1}")
        ws.cell(r, 8, f"=IF(G{r}>0.50,ROUND(G{r}*$D$5*(1+$D$6),2),0)")
        ws.cell(r, 10, f"=IF(G{r}>0.50,MIN(G{r}+H{r},MAX($D$9,H{r}+100)),0)")
        ws.cell(r, 9, f"=MAX(0,ROUND(G{r}+H{r}-J{r},2))")

        for col_i in range(3, 11):
            mark_calc(ws.cell(r, col_i), FMT_INR)

    # Note MAD count = COUNTIF(E13:E372, ">0.50") + 1 ONLY works if loop finished <360; exact months active = COUNTIF(C13:C372, ">0.50")!
    ws["G4"] = '=COUNTIF(C13:C372,">0.50")'
    ws["G6"] = '=COUNTIF(G13:G372,">0.50")'
    ws.cell(9, 5, "MAD Horizon Flag:")
    ws.merge_cells("E9:F9")
    ws.cell(9, 5).font = FONT_SUB
    ws["G9"] = '=IF(E372>0.5,"360+ Months (Still In Debt After 30 Yrs)","Clears within 360 months")'
    mark_calc(ws["G9"])

    for j, w in enumerate([4, 7, 15, 15, 15, 15, 15, 15, 15, 15], start=1):
        ws.column_dimensions[get_column_letter(j)].width = w
    enable_sheet_protection(ws)


def main() -> None:
    OUT_XLSX.parent.mkdir(parents=True, exist_ok=True)
    wb = Workbook()
    build_tab1_inventory(wb)
    build_tab2_cashflow(wb)
    build_tab3_strategy(wb)
    build_tab4_prepay(wb)
    build_tab5_mad(wb)
    wb.save(OUT_XLSX)
    print(f"Built {OUT_XLSX} ({OUT_XLSX.stat().st_size:,} bytes, {len(wb.sheetnames)} tabs)")


if __name__ == "__main__":
    main()
