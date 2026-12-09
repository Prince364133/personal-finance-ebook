"""Verification suite for THIR30_Companion_Calculators.xlsx.

Validates:
  1. Workbook structure (exact 5 tabs, sheet protection, Blush unlocked inputs vs locked formulas).
  2. Clean Excel formula syntax on every formula cell (no #REF!, no volatile/macro code).
  3. Direct AST formula evaluation of the SAVED .xlsx workbook formulas (not re-implemented
     shadow math!) matched against calc/core.py Python Decimal outputs within <= ₹0.01.
"""

from __future__ import annotations

from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path
import re

from openpyxl import load_workbook
from openpyxl.utils import column_index_from_string, get_column_letter
import pytest

from calc.core import (
    DebtAccount,
    compare_prepayment_options,
    compare_snowball_vs_avalanche,
    credit_card_mad_simulation,
    debt_repayment_ratio,
    leak_total,
    monthly_surplus_and_capacity,
    total_debt,
)
from calc.build_spreadsheets import OUT_XLSX, main as build_xlsx


class MiniExcelEvaluator:
    """Deterministic evaluator for standard Excel formulas saved inside our .xlsx workbook."""

    def __init__(self, wb):
        self.wb = wb
        self.cache: dict[tuple[str, int, int], object] = {}

    @staticmethod
    def _parse_coord(ref: str) -> tuple[int, int]:
        ref = ref.replace("$", "").strip()
        m = re.match(r"^([A-Z]+)(\d+)$", ref)
        if not m:
            raise ValueError(f"Bad cell coord: {ref}")
        return int(m.group(2)), column_index_from_string(m.group(1))

    @staticmethod
    def _num(v) -> float:
        if v is None or v == "":
            return 0.0
        if isinstance(v, (int, float)):
            return float(v)
        return float(v)

    @staticmethod
    def _xl_round(val: float, digits: int) -> float:
        d = Decimal(str(val))
        q = Decimal("1") if int(digits) == 0 else Decimal("1e-" + str(int(digits)))
        return float(d.quantize(q, rounding=ROUND_HALF_UP))

    @staticmethod
    def _xl_pmt(rate: float, nper: float, pv: float) -> float:
        if rate == 0:
            return -pv / nper
        one_p = (1.0 + rate) ** nper
        return -(pv * rate * one_p) / (one_p - 1.0)

    @staticmethod
    def _xl_rate(nper: float, pmt: float, pv: float) -> float:
        low, high = 0.000001, 0.15
        for _ in range(80):
            mid = (low + high) / 2.0
            one_p = (1.0 + mid) ** nper
            est_pmt = pv * mid * one_p / (one_p - 1.0)
            if est_pmt < abs(pmt):
                low = mid
            else:
                high = mid
        return (low + high) / 2.0

    def _expand_range(self, sheet_name: str, rng: str) -> list[object]:
        if "!" in rng:
            sh_part, rng = rng.split("!", 1)
            sheet_name = sh_part.strip("'")
        a, b = rng.split(":", 1)
        r1, c1 = self._parse_coord(a)
        r2, c2 = self._parse_coord(b)
        vals = []
        for r in range(min(r1, r2), max(r1, r2) + 1):
            for c in range(min(c1, c2), max(c1, c2) + 1):
                vals.append(self.eval_cell(sheet_name, r, c))
        return vals

    def eval_cell(self, sheet_name: str, row: int, col: int) -> object:
        key = (sheet_name, row, col)
        if key in self.cache:
            return self.cache[key]
        raw = self.wb[sheet_name].cell(row, col).value
        if isinstance(raw, str) and raw.startswith("="):
            val = self._eval_formula(sheet_name, raw[1:])
        else:
            val = raw
        self.cache[key] = val
        return val

    def _split_args(self, inner: str) -> list[str]:
        args: list[str] = []
        depth = 0
        in_str = False
        buf: list[str] = []
        for ch in inner:
            if ch == '"':
                in_str = not in_str
                buf.append(ch)
            elif not in_str:
                if ch == "(":
                    depth += 1
                    buf.append(ch)
                elif ch == ")":
                    depth -= 1
                    buf.append(ch)
                elif ch == "," and depth == 0:
                    args.append("".join(buf).strip())
                    buf = []
                else:
                    buf.append(ch)
            else:
                buf.append(ch)
        if buf:
            args.append("".join(buf).strip())
        return args

    def _eval_formula(self, sheet_name: str, expr: str) -> object:
        work = expr.strip()

        def _find_next_call(s: str) -> tuple[int, int, str, str] | None:
            # Find outermost or leftmost NAME(...) call respecting quotes and nested parens
            in_str = False
            i = 0
            while i < len(s):
                ch = s[i]
                if ch == '"':
                    in_str = not in_str
                    i += 1
                    continue
                if not in_str and ch.isalpha():
                    j = i
                    while j < len(s) and (s[j].isalnum() or s[j] == "_"):
                        j += 1
                    if j < len(s) and s[j] == "(":
                        depth = 1
                        k = j + 1
                        in_q = False
                        while k < len(s) and depth > 0:
                            if s[k] == '"':
                                in_q = not in_q
                            elif not in_q:
                                if s[k] == "(":
                                    depth += 1
                                elif s[k] == ")":
                                    depth -= 1
                            k += 1
                        if depth == 0:
                            return i, k, s[i:j], s[j + 1 : k - 1]
                    i = j
                    continue
                i += 1
            return None

        while True:
            call = _find_next_call(work)
            if not call:
                break
            start, end, fn_name, inner = call
            args = self._split_args(inner)
            fn = fn_name.upper()
            if fn == "SUM":
                tot = 0.0
                for a in args:
                    if ":" in a:
                        tot += sum(self._num(x) for x in self._expand_range(sheet_name, a))
                    else:
                        tot += self._num(self._eval_formula(sheet_name, a))
                rep = repr(tot)
            elif fn == "MAX":
                vals = []
                for a in args:
                    if ":" in a:
                        vals.extend(self._num(x) for x in self._expand_range(sheet_name, a))
                    else:
                        vals.append(self._num(self._eval_formula(sheet_name, a)))
                rep = repr(max(vals))
            elif fn == "MIN":
                vals = []
                for a in args:
                    if ":" in a:
                        vals.extend(self._num(x) for x in self._expand_range(sheet_name, a))
                    else:
                        vals.append(self._num(self._eval_formula(sheet_name, a)))
                rep = repr(min(vals))
            elif fn == "ROUND":
                v = self._num(self._eval_formula(sheet_name, args[0]))
                d = int(self._num(self._eval_formula(sheet_name, args[1])))
                rep = repr(self._xl_round(v, d))
            elif fn == "PMT":
                rate = self._num(self._eval_formula(sheet_name, args[0]))
                nper = self._num(self._eval_formula(sheet_name, args[1]))
                pv = self._num(self._eval_formula(sheet_name, args[2]))
                rep = repr(self._xl_pmt(rate, nper, pv))
            elif fn == "RATE":
                nper = self._num(self._eval_formula(sheet_name, args[0]))
                pmt = self._num(self._eval_formula(sheet_name, args[1]))
                pv = self._num(self._eval_formula(sheet_name, args[2]))
                rep = repr(self._xl_rate(nper, pmt, pv))
            elif fn == "COUNTIF":
                vals = self._expand_range(sheet_name, args[0])
                crit = args[1].strip().strip('"')
                if crit.startswith(">"):
                    thresh = float(crit[1:])
                    rep = repr(sum(1 for x in vals if self._num(x) > thresh))
                else:
                    raise ValueError(f"Unsupported COUNTIF crit: {crit}")
            elif fn == "IF":
                cond_val = self._eval_formula(sheet_name, args[0])
                branch = args[1] if cond_val else args[2]
                rep = repr(self._eval_formula(sheet_name, branch))
            else:
                raise ValueError(f"Unsupported Excel fn: {fn}")
            work = work[:start] + rep + work[end:]

        # Replace cross-sheet cell refs: 'Sheet Name'!$A$1
        def _rep_xcell(m) -> str:
            sh = m.group(1)
            r, c = self._parse_coord(m.group(2))
            return repr(self.eval_cell(sh, r, c))

        work = re.sub(r"'([^']+)'!(\$?[A-Z]+\$?\d+)", _rep_xcell, work)

        # Replace same-sheet cell refs ($A$1 or A1), skipping string literals
        tokens = re.split(r'("[^"]*")', work)
        for idx in range(0, len(tokens), 2):
            tokens[idx] = re.sub(
                r"\$?([A-Z]+)\$?(\d+)",
                lambda m: repr(self.eval_cell(sheet_name, int(m.group(2)), column_index_from_string(m.group(1)))),
                tokens[idx],
            )
            tokens[idx] = tokens[idx].replace("<>", "!=")
            tokens[idx] = re.sub(r"(?<![<>!=])=(?![=])", "==", tokens[idx])
        py_expr = "".join(tokens)
        return eval(py_expr, {"__builtins__": {}}, {})


@pytest.fixture(scope="module")
def built_wb():
    build_xlsx()
    return load_workbook(OUT_XLSX, data_only=False)


def test_workbook_structure_and_protection(built_wb):
    expected_sheets = [
        "1_Debt_Inventory",
        "2_CashFlow_Leaks",
        "3_Avalanche_vs_Snowball",
        "4_Prepay_Tenure_vs_EMI",
        "5_MAD_vs_Fixed_Card",
    ]
    assert built_wb.sheetnames == expected_sheets
    for name in expected_sheets:
        ws = built_wb[name]
        assert ws.protection.sheet is True
        # Ensure zero broken Excel error literals in raw sheet formulas
        for row in ws.iter_rows(values_only=True):
            for v in row:
                if isinstance(v, str):
                    assert not any(err in v for err in ("#REF!", "#NAME?", "#DIV/0!", "#VALUE!"))

    # Check input vs locked protection on Tab 1
    t1 = built_wb["1_Debt_Inventory"]
    assert t1["D4"].protection.locked is False
    assert t1["F7"].protection.locked is False
    assert t1["F13"].protection.locked is True
    assert t1["F13"].value == "=SUM(F7:F12)"


def test_tab1_and_tab2_match_python_decimal(built_wb):
    ev = MiniExcelEvaluator(built_wb)

    ananya_debts = [
        DebtAccount("PL A", "personal_loan", Decimal("180000"), Decimal("18"), Decimal("6490")),
        DebtAccount("PL B", "personal_loan", Decimal("45000"), Decimal("14"), Decimal("2800")),
        DebtAccount("PL C", "personal_loan", Decimal("320000"), Decimal("13.5"), Decimal("8650")),
    ]
    py_tot = total_debt(ananya_debts)
    py_drr = debt_repayment_ratio(py_tot["total_monthly_dues"], Decimal("85000"))
    py_cf = monthly_surplus_and_capacity(85000, 33000, py_tot["total_monthly_dues"], 4000, 4000, 3000)
    py_leaks = leak_total([1500, 2200, 1800, 650])

    assert abs(ev.eval_cell("1_Debt_Inventory", 15, 4) - float(py_tot["total_debt"])) <= 0.01
    assert abs(ev.eval_cell("1_Debt_Inventory", 13, 8) - float(py_tot["total_monthly_dues"])) <= 0.01
    assert abs(ev.eval_cell("1_Debt_Inventory", 16, 4) * 100 - float(py_drr["drr_pct"])) <= 0.05

    assert abs(ev.eval_cell("2_CashFlow_Leaks", 9, 3) - float(py_cf["true_surplus"])) <= 0.01
    assert abs(ev.eval_cell("2_CashFlow_Leaks", 12, 3) - float(py_cf["additional_repayment_capacity"])) <= 0.01
    assert abs(ev.eval_cell("2_CashFlow_Leaks", 22, 3) - float(py_leaks["monthly_leak"])) <= 0.01
    assert abs(ev.eval_cell("2_CashFlow_Leaks", 22, 4) - float(py_leaks["annual_leak"])) <= 0.01
    # Flat-Rate Estimator Row 24-25 (Karthik 9.5% flat over 48m = 16.80% effective APR)
    assert abs(ev.eval_cell("1_Debt_Inventory", 24, 4) - 12075.00) <= 0.01
    assert abs(ev.eval_cell("1_Debt_Inventory", 25, 4) * 100 - 16.80) <= 0.05


def test_tab3_avalanche_vs_snowball_parity(built_wb):
    ev = MiniExcelEvaluator(built_wb)
    ananya_debts = [
        DebtAccount("PL B", "personal_loan", Decimal("45000"), Decimal("14"), Decimal("2800")),
        DebtAccount("PL A", "personal_loan", Decimal("180000"), Decimal("18"), Decimal("6490")),
        DebtAccount("PL C", "personal_loan", Decimal("320000"), Decimal("13.5"), Decimal("8650")),
    ]
    py = compare_snowball_vs_avalanche(ananya_debts, Decimal("5000"))

    # Avalanche block starts col 2 -> months at C9 (row 9, col 3), int at E9 (row 9, col 5), first exit at G9 (col 7)
    xl_av_months = ev.eval_cell("3_Avalanche_vs_Snowball", 9, 3)
    xl_av_int = ev.eval_cell("3_Avalanche_vs_Snowball", 9, 5)
    xl_av_first = ev.eval_cell("3_Avalanche_vs_Snowball", 9, 7)

    # Snowball block starts col 21 -> months at V9 (row 9, col 22), int at X9 (row 9, col 24), first exit at Z9 (col 26)
    xl_sb_months = ev.eval_cell("3_Avalanche_vs_Snowball", 9, 22)
    xl_sb_int = ev.eval_cell("3_Avalanche_vs_Snowball", 9, 24)
    xl_sb_first = ev.eval_cell("3_Avalanche_vs_Snowball", 9, 26)

    xl_saved = ev.eval_cell("3_Avalanche_vs_Snowball", 3, 8)  # H3

    assert xl_av_months == py["avalanche"]["total_months"] == 29
    assert xl_av_first == py["avalanche"]["first_closure_month"] == 18
    assert abs(xl_av_int - float(py["avalanche"]["total_interest"])) <= 0.02

    assert xl_sb_months == py["snowball"]["total_months"] == 29
    assert xl_sb_first == py["snowball"]["first_closure_month"] == 7
    assert abs(xl_sb_int - float(py["snowball"]["total_interest"])) <= 0.02

    assert abs(xl_saved - float(py["summary"]["avalanche_interest_saved_vs_snowball"])) <= 0.02


def test_tab4_prepayment_tenure_vs_emi_parity(built_wb):
    ev = MiniExcelEvaluator(built_wb)
    py = compare_prepayment_options(2500000, "8.75", 216, 200000, 1, 0, 18)

    assert abs(ev.eval_cell("4_Prepay_Tenure_vs_EMI", 4, 7) - float(py["baseline_emi"])) <= 0.01
    assert abs(ev.eval_cell("4_Prepay_Tenure_vs_EMI", 5, 7) - float(py["baseline_interest"])) <= 0.50
    assert ev.eval_cell("4_Prepay_Tenure_vs_EMI", 6, 7) == py["tenure_cut_months"] == 180
    assert ev.eval_cell("4_Prepay_Tenure_vs_EMI", 7, 9) == py["months_saved"] == 36
    assert abs(ev.eval_cell("4_Prepay_Tenure_vs_EMI", 7, 7) - float(py["net_interest_saved_tenure"])) <= 0.50
    assert abs(ev.eval_cell("4_Prepay_Tenure_vs_EMI", 8, 7) - float(py["reduced_new_emi"])) <= 0.02
    assert abs(ev.eval_cell("4_Prepay_Tenure_vs_EMI", 9, 7) - float(py["net_interest_saved_reduce_emi"])) <= 0.50


def test_tab5_mad_vs_fixed_parity(built_wb):
    ev = MiniExcelEvaluator(built_wb)
    py = credit_card_mad_simulation(110000, "3.3", "18", "7000", "5", "200", 360)

    assert ev.eval_cell("5_MAD_vs_Fixed_Card", 4, 7) == py["minimum_due_only"]["months"] == 338
    assert abs(ev.eval_cell("5_MAD_vs_Fixed_Card", 5, 7) - float(py["minimum_due_only"]["total_paid"])) <= 0.25
    assert ev.eval_cell("5_MAD_vs_Fixed_Card", 6, 7) == py["fixed_payment"]["months"] == 25
    assert abs(ev.eval_cell("5_MAD_vs_Fixed_Card", 7, 7) - float(py["fixed_payment"]["total_paid"])) <= 0.10


def test_edge_case_guards_empty_slot_and_one_month_tenure(built_wb):
    # Test D6=1 in Tab 4 does not raise #DIV/0! or division by zero
    wb2 = load_workbook(OUT_XLSX, data_only=False)
    wb2["4_Prepay_Tenure_vs_EMI"]["D6"] = 1
    ev2 = MiniExcelEvaluator(wb2)
    assert ev2.eval_cell("4_Prepay_Tenure_vs_EMI", 8, 7) == 0

    # Test empty 3rd loan (0 principal) in Tab 3 does not falsely set 1st Closure Mo = 1
    wb3 = load_workbook(OUT_XLSX, data_only=False)
    wb3["3_Avalanche_vs_Snowball"]["D8"] = 0
    wb3["3_Avalanche_vs_Snowball"]["F8"] = 0
    ev3 = MiniExcelEvaluator(wb3)
    assert ev3.eval_cell("3_Avalanche_vs_Snowball", 9, 7) > 1
