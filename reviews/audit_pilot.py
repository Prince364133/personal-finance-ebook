"""Automated 6-Reviewer Pre-Gate Audit over THIR30 Week 1 Pilot Manuscript & Verified Data."""

from __future__ import annotations

import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
MD_FILES = [
    ROOT / "manuscript" / "front" / "00-front-matter.md",
    *sorted((ROOT / "manuscript" / "days").glob("day0[1-7].md")),
]
AUDIT_OUT = ROOT / "reviews" / "WEEK1_PILOT_AUDIT.md"

BANNED_PATTERNS = [
    ("US NEFE 55%/31% stat (CLM-BAN-01)", r"\bnefe\b|55%.*everyday|31%.*emergency"),
    ("Unverified ~47,000 India study (CLM-BAN-02)", r"47,?000"),
    ("21-day habit myth (CLM-BAN-03)", r"\b21\s*days?\s+to\s+form\s+a\s+habit|\bin\s+21\s+days\b"),
    ("Promise debt-free in 30 days (CLM-BAN-04)", r"(become|get)\s+(100%\s+)?(loan|debt)[-\s]+free\s+in\s+30\s+days"),
    ("Unregistered trademark symbol on MONEY LASER/THIR30", r"(MONEY LASER|THIR30)[™®]"),
    ("Advise stopping contractual EMIs (S-01)", r"stop\s+paying\s+your\s+(minimum|EMI)|skip\s+your\s+EMI"),
    ("Claim all loans have 0% prepayment fee (S-07)", r"prepayment\s+is\s+(always\s+)?free\s+(on|for)\s+all"),
]


def main() -> None:
    issues: list[str] = []
    checks: list[str] = []

    verified = json.loads((ROOT / "data" / "verified_numbers.json").read_text(encoding="utf-8"))

    for path in MD_FILES:
        text = path.read_text(encoding="utf-8")
        rel = path.relative_to(ROOT).as_posix()

        # Check banned patterns
        for label, pat in BANNED_PATTERNS:
            if re.search(pat, text, flags=re.IGNORECASE):
                issues.append(f"[COMPLIANCE FAIL] {rel}: matched forbidden pattern `{label}`")

        # Daily chapter structure + lesson word count gate
        if path.parent.name == "days":
            for sec_num in range(1, 8):
                if not re.search(rf"^##\s+{sec_num}\.\s+", text, flags=re.MULTILINE):
                    issues.append(f"[INSTRUCTIONAL FAIL] {rel}: missing required section `## {sec_num}.`")

            lesson_m = re.search(r"##\s+1\.\s+The Lesson\n(.*?)\n##\s+2\.", text, flags=re.DOTALL)
            if lesson_m:
                words = len(re.findall(r"\b\w+\b", lesson_m.group(1)))
                if words > 235:  # soft ceiling around 200-word prose + formula box
                    issues.append(f"[INSTRUCTIONAL WARN] {rel}: Lesson body is {words} words (target <=200).")
                else:
                    checks.append(f"OK {rel}: Lesson length = {words} words")

            if "{{SVG:" not in text:
                issues.append(f"[VISUAL FAIL] {rel}: missing 2D SVG embed")

    # Cross-check key numbers cited in pilot chapters against verified_numbers.json
    p1 = verified["personas"]["P-1"]
    p2 = verified["personas"]["P-2"]
    p7 = verified["personas"]["P-7"]
    sp = verified["special_worked_models"]

    pilot_blob = "\n".join(p.read_text(encoding="utf-8") for p in MD_FILES)
    expected_tokens = [
        ("Ananya total debt ₹5,45,000", "5,45,000", p2["debt_totals"]["total_debt"] == "545000.00"),
        ("Ananya true surplus ₹30,060", "30,060", p2["cash_flow"]["true_surplus"] == "30060.00"),
        ("Rohan yearly leaks ₹65,388", "65,388", p1["leaks"]["annual_leak"] == "65388.00"),
        ("Deepak DRR 53.8%", "53.8%", p7["drr"]["drr_pct"] == "53.8"),
        ("Deepak deficit -₹5,600", "-₹5,600", p7["cash_flow"]["true_surplus"] == "-5600.00"),
        ("Rohan MAD trap 338 months", "338 months", sp["rohan_card_110k_mad_vs_7000"]["mad_months"] == 338),
        ("Karthik effective APR 16.80%", "16.80%", sp["karthik_flat_9_5_to_effective"]["effective_reducing_apr_pct"] == "16.80"),
        ("Vikram Year-1 interest ₹2,16,386", "2,16,386", sp["vikram_home_25L_year1"]["year1_interest"].startswith("216386")),
    ]

    for label, token, calc_ok in expected_tokens:
        if not calc_ok:
            issues.append(f"[ACCURACY FAIL] verified_numbers mismatch for {label}")
        elif token not in pilot_blob:
            issues.append(f"[ACCURACY FAIL] expected verified number `{token}` ({label}) missing in manuscript")
        else:
            checks.append(f"OK Calc-Verified `{token}` ({label})")

    # Check helpline presence
    for helpline in ("14416", "15100", "sachet.rbi.org.in", "1930"):
        if helpline not in pilot_blob:
            issues.append(f"[SAFETY FAIL] verified Indian helpline `{helpline}` missing in Week 1 pilot")
        else:
            checks.append(f"OK Helpline verified `{helpline}`")

    status = "PASS" if not any("FAIL" in x for x in issues) else "FAIL"
    report = [
        "# THIR30 Week 1 Pilot — Independent Automated 6-Gate Audit Report",
        "",
        f"**Overall Gate Result:** `{status}`",
        "",
        "## Issues / Warnings",
        *(issues if issues else ["- Zero failures across Accuracy, Compliance, Safety, Structure, and Word-Count checks."]),
        "",
        "## Passed Assertions",
        *[f"- {c}" for c in checks],
        "",
    ]
    AUDIT_OUT.write_text("\n".join(report), encoding="utf-8")
    print(f"AUDIT RESULT: {status} ({len(checks)} checks passed, {len(issues)} issues)")
    if status != "PASS":
        print("\n".join(issues))
        raise SystemExit(1)


if __name__ == "__main__":
    main()
