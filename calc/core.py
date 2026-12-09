"""Exact Decimal financial calculations for THIR30: Break the Debt Cycle.

Uses exact Decimal arithmetic internally and applies ROUND_HALF_UP only when
rounding currency displays to two decimal places or whole rupees.
"""

from __future__ import annotations

from dataclasses import dataclass
from decimal import Decimal, ROUND_HALF_UP, getcontext
from typing import Iterable, Literal, Mapping, Sequence

getcontext().prec = 28

CENT = Decimal("0.01")
RUPEE = Decimal("1")
ZERO = Decimal("0")
HUNDRED = Decimal("100")
TWELVE = Decimal("12")


def D(value: int | float | str | Decimal) -> Decimal:
    """Safely convert numeric or string values to Decimal."""
    if isinstance(value, Decimal):
        return value
    return Decimal(str(value))


def round_paise(amount: Decimal) -> Decimal:
    return amount.quantize(CENT, rounding=ROUND_HALF_UP)


def round_rupee(amount: Decimal) -> Decimal:
    return amount.quantize(RUPEE, rounding=ROUND_HALF_UP)


def format_inr(amount: int | float | str | Decimal, with_paise: bool = False) -> str:
    """Format a rupee amount using Indian lakh/crore comma grouping."""
    val = D(amount)
    sign = "-" if val < ZERO else ""
    val = abs(val)
    quantized = round_paise(val) if with_paise else round_rupee(val)
    parts = f"{quantized:.2f}".split(".") if with_paise else [str(int(quantized)), ""]
    integer_part = parts[0]

    if len(integer_part) <= 3:
        grouped = integer_part
    else:
        last_three = integer_part[-3:]
        rest = integer_part[:-3]
        chunks = []
        while len(rest) > 2:
            chunks.append(rest[-2:])
            rest = rest[:-2]
        if rest:
            chunks.append(rest)
        grouped = ",".join(reversed(chunks)) + "," + last_three

    if with_paise:
        return f"{sign}₹{grouped}.{parts[1]}"
    return f"{sign}₹{grouped}"


@dataclass(frozen=True)
class DebtAccount:
    name: str
    category: str
    principal: Decimal
    annual_rate_pct: Decimal
    monthly_due: Decimal
    overdue_arrears: Decimal = ZERO
    sanction_after_jan_2026: bool = False
    is_floating_rate: bool = False
    remaining_months: int = 12


def total_debt(accounts: Iterable[DebtAccount]) -> dict[str, Decimal]:
    """Sum regular principal and separated overdue arrears without double-counting."""
    regular = ZERO
    arrears = ZERO
    monthly_dues = ZERO
    for acc in accounts:
        regular += max(ZERO, D(acc.principal))
        arrears += max(ZERO, D(acc.overdue_arrears))
        monthly_dues += max(ZERO, D(acc.monthly_due))
    combined = regular + arrears
    return {
        "regular_principal": round_paise(regular),
        "overdue_arrears": round_paise(arrears),
        "total_debt": round_paise(combined),
        "total_monthly_dues": round_paise(monthly_dues),
    }


def debt_repayment_ratio(
    monthly_debt_dues: Decimal | int | float | str,
    net_monthly_income: Decimal | int | float | str,
) -> dict[str, Decimal | str | bool]:
    """Compute Debt Repayment Ratio (DRR %) as a non-statutory tracking indicator."""
    dues = max(ZERO, D(monthly_debt_dues))
    income = D(net_monthly_income)
    if income <= ZERO:
        return {
            "drr_pct": ZERO,
            "band": "crisis_zero_income",
            "warning": True,
        }
    pct = ((dues / income) * HUNDRED).quantize(Decimal("0.1"), rounding=ROUND_HALF_UP)
    if pct < Decimal("30"):
        band = "comfortable"
    elif pct <= Decimal("40"):
        band = "moderate"
    elif pct <= Decimal("50"):
        band = "tight"
    else:
        band = "high_stress"
    return {
        "drr_pct": pct,
        "band": band,
        "warning": pct > Decimal("50"),
    }


def monthly_surplus_and_capacity(
    net_income: Decimal | int | str,
    essentials: Decimal | int | str,
    min_debt_payments: Decimal | int | str,
    obligatory_other: Decimal | int | str = ZERO,
    buffer_allocation: Decimal | int | str = ZERO,
    living_cap: Decimal | int | str = ZERO,
) -> dict[str, Decimal | bool]:
    """Compute true monthly surplus S = I - E - D - P and additional capacity A = max(0, S - R - B)."""
    s = D(net_income) - D(essentials) - D(min_debt_payments) - D(obligatory_other)
    a = max(ZERO, s - D(buffer_allocation) - D(living_cap))
    return {
        "true_surplus": round_paise(s),
        "additional_repayment_capacity": round_paise(a),
        "is_deficit": s < ZERO,
    }


def leak_total(reducible_items: Sequence[Decimal | int | str]) -> dict[str, Decimal]:
    monthly = sum((max(ZERO, D(x)) for x in reducible_items), ZERO)
    return {
        "monthly_leak": round_paise(monthly),
        "annual_leak": round_paise(monthly * TWELVE),
    }


def principal_reduction(
    opening_principal: Decimal | int | str,
    closing_principal: Decimal | int | str,
) -> Decimal:
    return round_paise(D(opening_principal) - D(closing_principal))


def compute_emi(
    principal: Decimal | int | str,
    annual_rate_pct: Decimal | int | str,
    tenure_months: int,
) -> Decimal:
    """Exact reducing-balance EMI formula; handles 0% rate cleanly."""
    p = D(principal)
    if p <= ZERO or tenure_months <= 0:
        return ZERO
    annual = D(annual_rate_pct)
    if annual <= ZERO:
        return round_paise(p / D(tenure_months))
    r = annual / TWELVE / HUNDRED
    one_plus_r_n = (Decimal("1") + r) ** tenure_months
    emi_exact = p * r * one_plus_r_n / (one_plus_r_n - Decimal("1"))
    return round_paise(emi_exact)


@dataclass(frozen=True)
class AmortisationSummary:
    emi: Decimal
    months: int
    total_interest: Decimal
    total_paid: Decimal
    negative_amortisation: bool
    schedule: tuple[dict[str, Decimal | int], ...]


def amortisation_schedule(
    principal: Decimal | int | str,
    annual_rate_pct: Decimal | int | str,
    tenure_months: int,
    extra_monthly: Decimal | int | str = ZERO,
    one_time_prepayments: Mapping[int, Decimal | int | str] | None = None,
    override_payment: Decimal | int | str | None = None,
    max_months: int = 600,
) -> AmortisationSummary:
    """Simulate exact month-by-month loan amortisation until balance reaches zero."""
    balance = D(principal)
    annual = D(annual_rate_pct)
    r = ZERO if annual <= ZERO else annual / TWELVE / HUNDRED
    base_emi = D(override_payment) if override_payment is not None else compute_emi(balance, annual, tenure_months)
    extra = max(ZERO, D(extra_monthly))
    prepay_map = {int(k): max(ZERO, D(v)) for k, v in (one_time_prepayments or {}).items()}

    if balance <= ZERO:
        return AmortisationSummary(ZERO, 0, ZERO, ZERO, False, ())

    rows: list[dict[str, Decimal | int]] = []
    total_interest = ZERO
    total_paid = ZERO
    neg_amort = False
    month = 0

    while balance > Decimal("0.005") and month < max_months:
        month += 1
        interest = round_paise(balance * r)
        planned_regular = base_emi + extra
        lump = prepay_map.get(month, ZERO)
        if planned_regular + lump <= interest and annual > ZERO:
            neg_amort = True

        pay_needed = balance + interest
        if (
            override_payment is None
            and extra == ZERO
            and not prepay_map
            and month == tenure_months
            and abs(pay_needed - (base_emi)) <= Decimal("1.00")
        ):
            actual_payment = pay_needed
        else:
            actual_payment = min(pay_needed, planned_regular + lump)
        principal_paid = actual_payment - interest
        closing = max(ZERO, round_paise(balance - principal_paid))

        total_interest += interest
        total_paid += actual_payment
        rows.append(
            {
                "month": month,
                "opening_balance": round_paise(balance),
                "emi_plus_extra": round_paise(actual_payment),
                "interest": interest,
                "principal": round_paise(principal_paid),
                "closing_balance": round_paise(closing),
            }
        )
        balance = closing
        if neg_amort and month >= 120:
            break

    return AmortisationSummary(
        emi=round_paise(base_emi),
        months=month,
        total_interest=round_paise(total_interest),
        total_paid=round_paise(total_paid),
        negative_amortisation=neg_amort,
        schedule=tuple(rows),
    )


def compare_prepayment_options(
    principal: Decimal | int | str,
    annual_rate_pct: Decimal | int | str,
    remaining_months: int,
    lump_sum_prepayment: Decimal | int | str,
    prepayment_month: int = 1,
    fee_pct: Decimal | int | str = ZERO,
    fee_gst_pct: Decimal | int | str = Decimal("18"),
) -> dict[str, Decimal | int]:
    """Compare Baseline vs Reduce Tenure vs Reduce EMI after optional contractual fee."""
    p = D(principal)
    lump = max(ZERO, D(lump_sum_prepayment))
    fee = round_paise(lump * (D(fee_pct) / HUNDRED) * (Decimal("1") + D(fee_gst_pct) / HUNDRED))

    baseline = amortisation_schedule(p, annual_rate_pct, remaining_months)
    reduce_tenure = amortisation_schedule(
        p,
        annual_rate_pct,
        remaining_months,
        one_time_prepayments={prepayment_month: lump},
    )

    # Reduce EMI path: advance to prepayment_month, apply lump sum, recalculate lower EMI over remaining tenure
    if prepayment_month <= len(baseline.schedule):
        bal_after_prepay = max(
            ZERO,
            D(baseline.schedule[prepayment_month - 1]["closing_balance"]) - lump,
        )
        rem_after = max(1, remaining_months - prepayment_month)
        pre_interest = sum((D(r["interest"]) for r in baseline.schedule[:prepayment_month]), ZERO)
        lower_emi = compute_emi(bal_after_prepay, annual_rate_pct, rem_after)
        tail = amortisation_schedule(bal_after_prepay, annual_rate_pct, rem_after, override_payment=lower_emi)
        reduce_emi_interest = round_paise(pre_interest + tail.total_interest)
    else:
        lower_emi = baseline.emi
        reduce_emi_interest = baseline.total_interest

    gross_saved_tenure = round_paise(baseline.total_interest - reduce_tenure.total_interest)
    net_saved_tenure = round_paise(gross_saved_tenure - fee)
    net_saved_emi = round_paise((baseline.total_interest - reduce_emi_interest) - fee)

    return {
        "baseline_emi": baseline.emi,
        "baseline_months": baseline.months,
        "baseline_interest": baseline.total_interest,
        "tenure_cut_months": reduce_tenure.months,
        "months_saved": baseline.months - reduce_tenure.months,
        "tenure_cut_interest": reduce_tenure.total_interest,
        "gross_interest_saved_tenure": gross_saved_tenure,
        "prepayment_fee_incl_gst": fee,
        "net_interest_saved_tenure": net_saved_tenure,
        "reduced_new_emi": lower_emi,
        "reduce_emi_interest": reduce_emi_interest,
        "net_interest_saved_reduce_emi": net_saved_emi,
    }


def credit_card_mad_simulation(
    balance: Decimal | int | str,
    monthly_rate_pct: Decimal | int | str = Decimal("3.5"),
    gst_on_interest_pct: Decimal | int | str = Decimal("18"),
    fixed_payment: Decimal | int | str = Decimal("6000"),
    min_due_pct: Decimal | int | str = Decimal("5"),
    min_floor: Decimal | int | str = Decimal("200"),
    max_months: int = 360,
) -> dict[str, dict[str, Decimal | int | bool]]:
    """Compare Minimum Amount Due (MAD) trap vs fixed monthly paydown with GST on interest."""
    start_bal = D(balance)
    monthly_rate = D(monthly_rate_pct) / HUNDRED
    gst_mult = Decimal("1") + (D(gst_on_interest_pct) / HUNDRED)

    def _run(use_fixed: bool) -> dict[str, Decimal | int | bool]:
        bal = start_bal
        months = 0
        interest_and_gst_total = ZERO
        total_paid = ZERO
        while bal > Decimal("0.50") and months < max_months:
            months += 1
            finance_charge = round_paise(bal * monthly_rate * gst_mult)
            total_due = bal + finance_charge
            if use_fixed:
                pay = min(total_due, max(D(fixed_payment), finance_charge + D("100")))
            else:
                computed_mad = round_paise(bal * (D(min_due_pct) / HUNDRED))
                pay = min(total_due, max(D(min_floor), computed_mad))
            interest_and_gst_total += finance_charge
            total_paid += pay
            bal = max(ZERO, total_due - pay)
        return {
            "months": months,
            "capped_at_max": months >= max_months and bal > Decimal("0.50"),
            "ending_balance": round_paise(bal),
            "total_interest_and_gst": round_paise(interest_and_gst_total),
            "total_paid": round_paise(total_paid),
        }

    mad_res = _run(use_fixed=False)
    fixed_res = _run(use_fixed=True)
    return {
        "minimum_due_only": mad_res,
        "fixed_payment": fixed_res,
    }


def flat_rate_to_effective_apr(
    principal: Decimal | int | str,
    flat_annual_rate_pct: Decimal | int | str,
    tenure_months: int,
) -> dict[str, Decimal]:
    """Convert an Indian consumer/auto 'flat rate' quote into true reducing-balance EMI & APR."""
    p = D(principal)
    flat = D(flat_annual_rate_pct) / HUNDRED
    years = D(tenure_months) / TWELVE
    total_interest = p * flat * years
    flat_emi = round_paise((p + total_interest) / D(tenure_months))

    # Binary search monthly reducing rate r_m such that EMI(P, r_m, n) == flat_emi
    low = Decimal("0.000001")
    high = Decimal("0.10")
    for _ in range(80):
        mid = (low + high) / Decimal("2")
        one_plus = (Decimal("1") + mid) ** tenure_months
        est_emi = p * mid * one_plus / (one_plus - Decimal("1"))
        if est_emi < flat_emi:
            low = mid
        else:
            high = mid

    effective_apr = (((low + high) / Decimal("2")) * TWELVE * HUNDRED).quantize(
        Decimal("0.01"), rounding=ROUND_HALF_UP
    )
    return {
        "quoted_flat_emi": flat_emi,
        "effective_reducing_apr_pct": effective_apr,
        "multiplier_vs_flat": (effective_apr / D(flat_annual_rate_pct)).quantize(
            Decimal("0.01"), rounding=ROUND_HALF_UP
        ),
    }


def compare_snowball_vs_avalanche(
    debts: Sequence[DebtAccount],
    extra_monthly_surplus: Decimal | int | str,
    max_months: int = 360,
) -> dict[str, dict[str, object]]:
    """Simulate Snowball vs Avalanche month-by-month with automatic EMI rollover."""
    extra = max(ZERO, D(extra_monthly_surplus))

    def _simulate(strategy: Literal["avalanche", "snowball"]) -> dict[str, object]:
        state = [
            {
                "name": d.name,
                "bal": D(d.principal),
                "rate_m": D(d.annual_rate_pct) / TWELVE / HUNDRED,
                "min_emi": D(d.monthly_due),
                "rate_pct": D(d.annual_rate_pct),
                "closed_month": None,
            }
            for d in debts
            if D(d.principal) > ZERO
        ]
        # Monthly total budget available for debt stack = sum of initial minimums + extra surplus
        fixed_monthly_pool = sum((item["min_emi"] for item in state), ZERO) + extra
        total_interest = ZERO
        payoff_order: list[tuple[str, int]] = []
        month = 0

        while any(item["bal"] > Decimal("0.005") for item in state) and month < max_months:
            month += 1
            active = [item for item in state if item["bal"] > Decimal("0.005")]
            # 1. Accrue monthly interest
            for item in active:
                interest = round_paise(item["bal"] * item["rate_m"])
                item["bal"] += interest
                total_interest += interest

            # 2. Pay required contractual minimum EMIs on each active account
            remaining_pool = fixed_monthly_pool
            for item in active:
                min_pay = min(item["bal"], item["min_emi"], remaining_pool)
                item["bal"] -= min_pay
                remaining_pool -= min_pay

            # 3. Direct remaining rollover + extra surplus cleanly to Priority #1 target
            while remaining_pool > Decimal("0.005"):
                targets = [item for item in state if item["bal"] > Decimal("0.005")]
                if not targets:
                    break
                if strategy == "avalanche":
                    targets.sort(key=lambda x: (-x["rate_pct"], x["bal"]))
                else:
                    targets.sort(key=lambda x: (x["bal"], -x["rate_pct"]))
                top = targets[0]
                attack = min(top["bal"], remaining_pool)
                top["bal"] -= attack
                remaining_pool -= attack

            for item in active:
                if item["bal"] <= Decimal("0.005") and item["closed_month"] is None:
                    item["bal"] = ZERO
                    item["closed_month"] = month
                    payoff_order.append((item["name"], month))

        return {
            "total_months": month,
            "first_closure_month": payoff_order[0][1] if payoff_order else 0,
            "total_interest": round_paise(total_interest),
            "payoff_order": payoff_order,
        }

    avalanche = _simulate("avalanche")
    snowball = _simulate("snowball")
    interest_diff = round_paise(D(snowball["total_interest"]) - D(avalanche["total_interest"]))

    return {
        "avalanche": avalanche,
        "snowball": snowball,
        "summary": {
            "avalanche_interest_saved_vs_snowball": interest_diff,
        },
    }
