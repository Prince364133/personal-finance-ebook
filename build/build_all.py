"""Reproducible one-command THIR30 release build & verification pipeline."""

from __future__ import annotations

import os
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]


def run_step(title: str, cmd: list[str]) -> None:
    print(f"\n=== {title} ===")
    env = os.environ.copy()
    env["PYTHONPATH"] = str(ROOT)
    subprocess.run(cmd, cwd=str(ROOT), env=env, check=True)


def main() -> None:
    py = sys.executable
    run_step("1. Build 28 2D Flat Vector SVGs", [py, "visuals/build_all_svgs.py"])
    run_step("2. Build Companion XLSX Calculators", [py, "calc/build_spreadsheets.py"])
    run_step("3. Run Decimal & XLSX Formula Parity Tests", [py, "-m", "pytest", "calc/tests", "-v"])
    run_step("4. Compile Full A4 Book HTML", [py, "build/compile_book.py"])
    run_step(
        "5. Render A4 PDF via Headless Chromium",
        [
            "node",
            "build/build_pdf.mjs",
            str(ROOT / "build" / "output" / "THIR30_Workbook.html"),
            str(ROOT / "build" / "output" / "THIR30_Workbook.pdf"),
        ],
    )
    run_step("6. Run Full 6-Gate Compliance & Accuracy Audit", [py, "reviews/audit_full_book.py"])
    run_step("7. Run Deterministic 6-Reviewer Gate Verification", [py, "reviews/verify_all_6_gates.py"])
    import shutil
    for fn in ("THIR30_Workbook.pdf", "THIR30_Companion_Calculators.xlsx", "THIR30_Week1_Pilot.pdf"):
        src = ROOT / "build" / "output" / fn
        if src.exists():
            shutil.copy2(src, ROOT / "release" / fn)
    print("\nALL BUILD & AUDIT STEPS COMPLETED SUCCESSFULLY.")


if __name__ == "__main__":
    main()
