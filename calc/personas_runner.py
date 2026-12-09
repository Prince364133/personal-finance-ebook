"""Export verified numbers for all 7 Indian personas + Week 1 worked examples."""

from __future__ import annotations

from decimal import Decimal
import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from calc.core import (
    DebtAccount,
    amortisation_schedule,
    compare_prepayment_options,
    compare_snowball_vs_avalanche,
    credit_card_mad_simulation,
    debt_repayment_ratio,
    flat_rate_to_effective_apr,
    leak_total,
    monthly_surplus_and_capacity,
    total_debt,
)


def main() -> None:
    raw = json.loads((ROOT / "data" / "personas.json").read_text(encoding="utf-8"))
    report: dict[str, object] = {"personas": {}, "special_worked_models": {}}

    for p in raw["personas"]:
        debts = [
            DebtAccount(
                d["name"],
                d["category"],
                Decimal(str(d["principal"])),
                Decimal(str(d["annual_rate_pct"])),
                Decimal(str(d["monthly_due"])),
                Decimal(str(d["overdue_arrears"])),
            )
            for d in p["debts"]
        ]
        tot = total_debt(debts)
        drr = debt_repayment_ratio(tot["total_monthly_dues"], p["net_monthly_income"])
        sur = monthly_surplus_and_capacity(
            p["net_monthly_income"],
            p["essentials"],
            tot["total_monthly_dues"],
            p["obligatory_other"],
            p["buffer_allocation"],
            p["living_cap"],
        )
        lk = leak_total(p["monthly_leaks"])
        if sur["is_deficit"] or tot["overdue_arrears"] > Decimal("0"):
            report["personas"][p["id"]] = {
                "name": p["name"],
                "debt_totals": {k: str(v) for k, v in tot.items()},
                "drr": {k: str(v) for k, v in drr.items()},
                "cash_flow": {k: str(v) for k, v in sur.items()},
                "leaks": {k: str(v) for k, v in lk.items()},
                "triage_required": True,
                "avalanche_months": None,
                "avalanche_interest": None,
                "snowball_months": None,
                "snowball_interest": None,
                "interest_saved_avalanche": None,
                "note": "Monthly deficit or active arrears detected: pause optimization & route immediately to Day 20 written restructuring + Day 23 income stabilization.",
            }
        else:
            strat = compare_snowball_vs_avalanche(debts, max(Decimal("2000"), sur["additional_repayment_capacity"]))
            report["personas"][p["id"]] = {
                "name": p["name"],
                "debt_totals": {k: str(v) for k, v in tot.items()},
                "drr": {k: str(v) for k, v in drr.items()},
                "cash_flow": {k: str(v) for k, v in sur.items()},
                "leaks": {k: str(v) for k, v in lk.items()},
                "triage_required": False,
                "avalanche_months": strat["avalanche"]["total_months"],
                "avalanche_interest": str(strat["avalanche"]["total_interest"]),
                "snowball_months": strat["snowball"]["total_months"],
                "snowball_interest": str(strat["snowball"]["total_interest"]),
                "interest_saved_avalanche": str(strat["summary"]["avalanche_interest_saved_vs_snowball"]),
            }

    # Worked models for Days 03 & Week 1 illustrations
    mad_p1 = credit_card_mad_simulation(balance=110000, monthly_rate_pct=Decimal("3.3"), fixed_payment=7000)
    flat_p4 = flat_rate_to_effective_apr(420000, Decimal("9.5"), 48)
    home_p3 = amortisation_schedule(2500000, Decimal("8.75"), 216)
    home_prepay = compare_prepayment_options(2500000, Decimal("8.75"), 216, 200000)

    report["special_worked_models"] = {
        "rohan_card_110k_mad_vs_7000": {
            "mad_months": mad_p1["minimum_due_only"]["months"],
            "mad_capped": mad_p1["minimum_due_only"]["capped_at_max"],
            "mad_interest_gst": str(mad_p1["minimum_due_only"]["total_interest_and_gst"]),
            "mad_total_paid": str(mad_p1["minimum_due_only"]["total_paid"]),
            "fixed_months": mad_p1["fixed_payment"]["months"],
            "fixed_interest_gst": str(mad_p1["fixed_payment"]["total_interest_and_gst"]),
            "fixed_total_paid": str(mad_p1["fixed_payment"]["total_paid"]),
        },
        "karthik_flat_9_5_to_effective": {k: str(v) for k, v in flat_p4.items()},
        "vikram_home_25L_year1": {
            "emi": str(home_p3.emi),
            "year1_interest": str(sum((Decimal(r["interest"]) for r in home_p3.schedule[:12]), Decimal("0"))),
            "year1_principal": str(sum((Decimal(r["principal"]) for r in home_p3.schedule[:12]), Decimal("0"))),
            "prepay_2L_months_saved": home_prepay["months_saved"],
            "prepay_2L_interest_saved": str(home_prepay["net_interest_saved_tenure"]),
        },
    }

    out_path = ROOT / "data" / "verified_numbers.json"
    out_path.write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")
    print(json.dumps(report, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
