"""Unit tests for THIR30 Decimal calculator engine covering formulas and edge cases."""

from decimal import Decimal
import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))

from calc.core import (
    DebtAccount,
    amortisation_schedule,
    compare_prepayment_options,
    compare_snowball_vs_avalanche,
    compute_emi,
    credit_card_mad_simulation,
    debt_repayment_ratio,
    flat_rate_to_effective_apr,
    format_inr,
    leak_total,
    monthly_surplus_and_capacity,
    principal_reduction,
    total_debt,
)


def test_format_inr_indian_grouping():
    assert format_inr(199) == "₹199"
    assert format_inr(24000) == "₹24,000"
    assert format_inr(150000) == "₹1,50,000"
    assert format_inr(2500000) == "₹25,00,000"
    assert format_inr(-4500.5, with_paise=True) == "-₹4,500.50"


def test_total_debt_separates_arrears():
    accounts = [
        DebtAccount("Card 1", "credit_card", Decimal("75000"), Decimal("42"), Decimal("4200"), Decimal("8400")),
        DebtAccount("Loan 1", "personal_loan", Decimal("120000"), Decimal("18"), Decimal("4400"), Decimal("0")),
    ]
    res = total_debt(accounts)
    assert res["regular_principal"] == Decimal("195000.00")
    assert res["overdue_arrears"] == Decimal("8400.00")
    assert res["total_debt"] == Decimal("203400.00")
    assert res["total_monthly_dues"] == Decimal("8600.00")


def test_drr_and_zero_income_guard():
    normal = debt_repayment_ratio(24000, 60000)
    assert normal["drr_pct"] == Decimal("40.0")
    assert normal["band"] == "moderate"
    assert normal["warning"] is False

    stressed = debt_repayment_ratio(35000, 60000)
    assert stressed["drr_pct"] == Decimal("58.3")
    assert stressed["band"] == "high_stress"
    assert stressed["warning"] is True

    zero_inc = debt_repayment_ratio(15000, 0)
    assert zero_inc["band"] == "crisis_zero_income"
    assert zero_inc["warning"] is True


def test_surplus_and_negative_deficit_floor():
    pos = monthly_surplus_and_capacity(85000, 33000, 17940, 4000, 4000, 3000)
    assert pos["true_surplus"] == Decimal("30060.00")
    assert pos["additional_repayment_capacity"] == Decimal("23060.00")
    assert pos["is_deficit"] is False

    neg = monthly_surplus_and_capacity(42000, 25000, 18300, 2000, 3000, 1000)
    assert neg["true_surplus"] == Decimal("-3300.00")
    assert neg["additional_repayment_capacity"] == Decimal("0.00")
    assert neg["is_deficit"] is True


def test_zero_interest_and_standard_emi():
    assert compute_emi(32000, 0, 8) == Decimal("4000.00")
    home_emi = compute_emi(2500000, Decimal("8.75"), 240)
    assert Decimal("22000") < home_emi < Decimal("22200")


def test_amortisation_convergence_and_negative_amort_flag():
    sched = amortisation_schedule(180000, 18, 36)
    assert sched.months == 36
    assert sched.schedule[-1]["closing_balance"] == Decimal("0.00")
    assert sched.negative_amortisation is False

    # Payment below monthly interest triggers negative amortisation warning cleanly
    bad = amortisation_schedule(100000, 36, 36, override_payment=1500, max_months=12)
    assert bad.negative_amortisation is True


def test_prepayment_tenure_reduction_beats_emi_reduction():
    res = compare_prepayment_options(
        principal=2500000,
        annual_rate_pct=Decimal("8.75"),
        remaining_months=216,
        lump_sum_prepayment=200000,
        prepayment_month=1,
        fee_pct=0,
    )
    assert res["months_saved"] > 20
    assert res["net_interest_saved_tenure"] > res["net_interest_saved_reduce_emi"] > Decimal("0")


def test_credit_card_mad_trap_vs_fixed():
    sim = credit_card_mad_simulation(balance=80000, monthly_rate_pct=Decimal("3.5"), fixed_payment=6000)
    assert sim["minimum_due_only"]["months"] > sim["fixed_payment"]["months"]
    assert sim["minimum_due_only"]["total_interest_and_gst"] > sim["fixed_payment"]["total_interest_and_gst"]


def test_flat_to_effective_apr_exceeds_quoted_rate():
    conv = flat_rate_to_effective_apr(420000, Decimal("9.5"), 48)
    assert conv["effective_reducing_apr_pct"] > Decimal("16.50")
    assert conv["multiplier_vs_flat"] >= Decimal("1.70")


def test_avalanche_saves_interest_vs_snowball_for_persona_2():
    debts = [
        DebtAccount("PL B", "personal_loan", Decimal("45000"), Decimal("14.0"), Decimal("2800")),
        DebtAccount("PL A", "personal_loan", Decimal("180000"), Decimal("18.0"), Decimal("6490")),
        DebtAccount("PL C", "personal_loan", Decimal("320000"), Decimal("13.5"), Decimal("8650")),
    ]
    res = compare_snowball_vs_avalanche(debts, extra_monthly_surplus=5000)
    assert res["summary"]["avalanche_interest_saved_vs_snowball"] > Decimal("0")
    assert res["snowball"]["first_closure_month"] < res["avalanche"]["first_closure_month"]


def test_all_seven_personas_verify_cleanly():
    personas_data = json.loads((ROOT / "data" / "personas.json").read_text(encoding="utf-8"))["personas"]
    assert len(personas_data) == 7
    for p in personas_data:
        debts = [
            DebtAccount(
                d["name"],
                d["category"],
                D_val := Decimal(str(d["principal"])),
                Decimal(str(d["annual_rate_pct"])),
                Decimal(str(d["monthly_due"])),
                Decimal(str(d["overdue_arrears"])),
            )
            for d in p["debts"]
        ]
        summary = total_debt(debts)
        drr = debt_repayment_ratio(summary["total_monthly_dues"], p["net_monthly_income"])
        surplus = monthly_surplus_and_capacity(
            p["net_monthly_income"],
            p["essentials"],
            summary["total_monthly_dues"],
            p["obligatory_other"],
            p["buffer_allocation"],
            p["living_cap"],
        )
        leaks = leak_total(p["monthly_leaks"])
        assert summary["total_debt"] > Decimal("0")
        assert drr["drr_pct"] > Decimal("0")
        assert leaks["annual_leak"] == leaks["monthly_leak"] * Decimal("12")
        if p["id"] == "P-7":
            assert summary["overdue_arrears"] > Decimal("0")
            assert surplus["is_deficit"] is True
        else:
            assert principal_reduction(100000, 95000) == Decimal("5000.00")
