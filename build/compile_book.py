"""Compile Full THIR30 A4 Workbook (Cover + TOC + Front Matter + Days 01-30 + Toolkit 1-14 + Bonus)."""

from __future__ import annotations

import html
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
SVG_DIR = ROOT / "visuals" / "svg"
DAYS_DIR = ROOT / "manuscript" / "days"
TOOLKIT_DIR = ROOT / "manuscript" / "toolkit"
FRONT_FILE = ROOT / "manuscript" / "front" / "00-front-matter.md"
BONUS_FILE = ROOT / "manuscript" / "bonus" / "after-the-last-emi.md"
OUT_HTML = ROOT / "build" / "output" / "THIR30_Workbook.html"

TOTAL_PREFIXES = (
    "**TOTAL",
    "**TRUE SURPLUS",
    "**PROTECTED BASELINE",
    "**ADDITIONAL REPAYMENT",
    "**CONFIRMED",
    "**COMBINED",
    "**PROJECTED",
    "**MINIMUM PRE-DEBIT",
    "**FACTUAL ERRORS",
    "**100% STAGE-1",
)


def parse_frontmatter(text: str) -> tuple[dict[str, str], str]:
    if not text.startswith("---"):
        return {}, text
    _, fm_block, body = text.split("---", 2)
    meta: dict[str, str] = {}
    for line in fm_block.strip().splitlines():
        if ":" in line:
            k, v = line.split(":", 1)
            meta[k.strip()] = v.strip().strip('"').strip("'")
    return meta, body.strip()


def inline_md(s: str) -> str:
    esc = html.escape(s)
    # Extract code spans first so asterisks inside inline code aren't parsed as emphasis
    codes: list[str] = []

    def _stash_code(m: re.Match[str]) -> str:
        codes.append(f'<span class="mono">{m.group(1)}</span>')
        return f"\x00CODE{len(codes)-1}\x00"

    esc = re.sub(r"`([^`]+)`", _stash_code, esc)
    esc = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", esc)
    esc = re.sub(r"\*([^*]+)\*", r"<em>\1</em>", esc)
    for idx, c_html in enumerate(codes):
        esc = esc.replace(f"\x00CODE{idx}\x00", c_html)
    return esc


def render_svg_embed(svg_name: str, caption: str) -> str:
    svg_path = SVG_DIR / svg_name.strip()
    svg_raw = svg_path.read_text(encoding="utf-8")
    return (
        '<div class="visual-frame avoid-break">\n'
        '  <span class="visual-tag">2D Blueprint</span>\n'
        f"  {svg_raw}\n"
        f'  <p class="visual-caption">{inline_md(caption)}</p>\n'
        "</div>"
    )


def render_table(lines: list[str]) -> str:
    rows = [ln.strip() for ln in lines if ln.strip().startswith("|")]
    if len(rows) < 2:
        return ""
    header_cells = [c.strip() for c in rows[0].strip("|").split("|")]
    body_rows = rows[2:]

    th_html = "".join(
        f'<th class="{"num" if "₹" in c or "%" in c else ""}">{inline_md(c)}</th>'
        for c in header_cells
    )
    tr_html = []
    for r in body_rows:
        cells = [c.strip() for c in r.strip("|").split("|")]
        is_example = any("Illustrative" in c or "Baseline" in c or c.startswith("`Ex") or "[Ex:" in c for c in cells)
        is_total = any(c.upper().startswith(TOTAL_PREFIXES) for c in cells)
        cls = "example-row" if is_example else ("total-row" if is_total else "")
        tds = []
        for idx, c in enumerate(cells):
            is_num = idx > 0 and ("₹" in c or "%" in c or c.startswith("`₹"))
            tds.append(f'<td class="{"num" if is_num else ""}">{inline_md(c)}</td>')
        tr_html.append(f'<tr class="{cls}">{"".join(tds)}</tr>')

    return (
        '<table class="worksheet avoid-break">\n'
        f"  <thead><tr>{th_html}</tr></thead>\n"
        f"  <tbody>{''.join(tr_html)}</tbody>\n"
        "</table>"
    )


def render_markdown_blocks(body: str, page_break_on_h2: bool = False, hr_is_pagebreak: bool = True) -> str:
    lines = body.splitlines()
    out: list[str] = []
    i = 0
    seen_h2 = 0
    while i < len(lines):
        ln = lines[i]
        stripped = ln.strip()

        if not stripped:
            i += 1
            continue

        if stripped == "---":
            if hr_is_pagebreak:
                out.append('<div class="page-break"></div>')
            else:
                out.append('<hr style="border:none;border-top:1px solid var(--border-rule);margin:3mm 0;" />')
            i += 1
            continue

        # Blockquote covenant
        if stripped.startswith("> "):
            q_lines: list[str] = []
            while i < len(lines) and lines[i].strip().startswith(">"):
                q_lines.append(lines[i].strip().lstrip(">").strip())
                i += 1
            q_html = "<br/>".join(inline_md(q) for q in q_lines if q)
            out.append(f'<div class="covenant-quote avoid-break">{q_html}</div>')
            continue

        if stripped in (":::care", ":::watchout"):
            kind = stripped[3:]
            buf: list[str] = []
            i += 1
            while i < len(lines) and lines[i].strip() != ":::":
                buf.append(lines[i])
                i += 1
            i += 1
            content = "<br/>".join(inline_md(x) for x in buf if x.strip())
            if kind == "care":
                out.append(
                    f'<div class="care-box avoid-break"><div class="care-title">Support &amp; Safety Notice</div>{content}</div>'
                )
            else:
                out.append(
                    f'<div class="watchout-box avoid-break"><div class="watchout-title">Safety &amp; Accuracy Watch-Out</div>{content}</div>'
                )
            continue

        if stripped.startswith("```formula"):
            f_lines: list[str] = []
            i += 1
            while i < len(lines) and not lines[i].strip().startswith("```"):
                f_lines.append(html.escape(lines[i].replace("`", "")))
                i += 1
            i += 1
            out.append(f'<div class="formula-pill">{"<br/>".join(f_lines)}</div>')
            continue

        # Support side-by-side dual SVG embeds if two appear in the same section
        svg_m = re.match(r"^\{\{SVG:([^|]+)\|(.+)\}\}$", stripped)
        if svg_m:
            svgs = [(svg_m.group(1), svg_m.group(2))]
            j = i + 1
            while j < len(lines) and not lines[j].strip():
                j += 1
            if j < len(lines):
                svg_m2 = re.match(r"^\{\{SVG:([^|]+)\|(.+)\}\}$", lines[j].strip())
                if svg_m2:
                    svgs.append((svg_m2.group(1), svg_m2.group(2)))
                    i = j + 1
                else:
                    i += 1
            else:
                i += 1

            if len(svgs) == 2:
                out.append(
                    '<div class="stacked-dual-visual">\n'
                    f"  {render_svg_embed(svgs[0][0], svgs[0][1])}\n"
                    f"  {render_svg_embed(svgs[1][0], svgs[1][1])}\n"
                    "</div>"
                )
            else:
                out.append(render_svg_embed(svgs[0][0], svgs[0][1]))
            continue

        if stripped.startswith("|"):
            t_lines: list[str] = []
            while i < len(lines) and lines[i].strip().startswith("|"):
                t_lines.append(lines[i])
                i += 1
            out.append(render_table(t_lines))
            continue

        if re.match(r"^\d+\.\s+", stripped):
            items: list[str] = []
            while i < len(lines) and re.match(r"^\d+\.\s+", lines[i].strip()):
                item_txt = re.sub(r"^\d+\.\s+", "", lines[i].strip())
                items.append(f"<li>{inline_md(item_txt)}</li>")
                i += 1
            out.append(f'<ol class="mission-list">{"".join(items)}</ol>')
            continue

        if stripped.startswith("- "):
            items = []
            while i < len(lines) and lines[i].strip().startswith("- "):
                items.append(f"<li>{inline_md(lines[i].strip()[2:])}</li>")
                i += 1
            out.append(f'<ul class="mission-list">{"".join(items)}</ul>')
            continue

        if stripped.startswith("# "):
            out.append(
                f'<h2 class="font-display" style="font-size:16pt;margin:2mm 0 2mm 0;color:var(--brand-crimson);">{inline_md(stripped[2:])}</h2>'
            )
            i += 1
            continue
        if stripped.startswith("## "):
            item_m = re.match(r"^Toolkit Item\s+(\d+):", stripped[3:])
            id_attr = f' id="toolkit-item-{item_m.group(1)}"' if item_m else ""
            if page_break_on_h2 and seen_h2 > 0 and stripped[3:].startswith("Toolkit Item"):
                out.append('<div class="page-break"></div>')
            seen_h2 += 1
            out.append(
                f'<h2 class="font-display"{id_attr} style="font-size:12.5pt;margin:3.5mm 0 1.8mm 0;color:var(--ink-primary);">{inline_md(stripped[3:])}</h2>'
            )
            i += 1
            continue
        if stripped.startswith("### "):
            out.append(
                f'<h4 class="font-display" style="font-size:10.5pt;margin:2.5mm 0 1mm 0;color:var(--brand-crimson);">{inline_md(stripped[4:])}</h4>'
            )
            i += 1
            continue
        if stripped.startswith("#### "):
            out.append(
                f'<h5 class="font-display" style="font-size:9.8pt;margin:2mm 0 0.8mm 0;color:var(--ink-primary);">{inline_md(stripped[5:])}</h5>'
            )
            i += 1
            continue

        p_lines: list[str] = []
        while (
            i < len(lines)
            and lines[i].strip()
            and not lines[i].strip().startswith(("#", "|", "-", ">", ":::", "```", "{{"))
            and not re.match(r"^\d+\.\s+", lines[i].strip())
            and lines[i].strip() != "---"
        ):
            p_lines.append(lines[i].strip())
            i += 1
        out.append(f'<p style="margin:0 0 2.2mm 0;">{inline_md(" ".join(p_lines))}</p>')

    return "\n".join(out)


def render_day_chapter(day_path: Path) -> tuple[dict[str, str], str]:
    raw = day_path.read_text(encoding="utf-8")
    meta, body = parse_frontmatter(raw)
    day_num = int(meta["day"])
    week_num = meta["week"]
    week_theme = meta["week_theme"]
    title = meta["title"]
    hook = meta["hook"]
    result_label = meta["result_label"]

    sec_pattern = re.compile(r"^##\s+(\d+)\.\s+([^\n]+)$", re.MULTILINE)
    matches = list(sec_pattern.finditer(body))
    sections: dict[str, str] = {}
    for idx, m in enumerate(matches):
        sec_num = m.group(1)
        start = m.end()
        end = matches[idx + 1].start() if idx + 1 < len(matches) else len(body)
        sections[sec_num] = body[start:end].strip()

    dots = "".join(
        f'<span class="dot {"done" if d < day_num else ("current" if d == day_num else "")}"></span>'
        for d in range(1, 31)
    )

    header_html = f"""
    <div class="day-header" id="day{day_num:02d}" data-day="{day_num:02d}">
      <div>
        <span class="day-eyebrow">DAY {day_num:02d} · WEEK {week_num} · {html.escape(week_theme)}</span>
        <h1 class="day-title">{html.escape(title)}</h1>
        <p class="day-hook">{html.escape(hook)}</p>
      </div>
      <div class="progress-dots" aria-label="Progress: Day {day_num} of 30">
        <span class="progress-dots-label">DAY {day_num:02d} / 30</span>
        <div class="dot-strip">{dots}</div>
      </div>
    </div>
    """

    lesson_html = render_markdown_blocks(sections.get("1", ""))
    visual_html = render_markdown_blocks(sections.get("2", ""))
    mission_html = render_markdown_blocks(sections.get("3", ""))
    worksheet_html = render_markdown_blocks(sections.get("4", ""))
    result_text = render_markdown_blocks(sections.get("5", ""))
    watchout_text = render_markdown_blocks(sections.get("6", ""))
    reflection_text = render_markdown_blocks(sections.get("7", ""))

    chapter_html = f"""
    <section class="chapter-day page-break">
      {header_html}

      <div class="block-section">
        <div class="block-heading"><span class="block-num">01</span> The Lesson</div>
        <div class="lesson-card">{lesson_html}</div>
      </div>

      <div class="block-section">
        <div class="block-heading"><span class="block-num">02</span> 2D Visual Blueprint</div>
        {visual_html}
      </div>

      <div class="block-section avoid-break">
        <div class="block-heading"><span class="block-num">03</span> Today&apos;s Mission (&le; 20 Minutes)</div>
        {mission_html}
      </div>

      <div class="page-break"></div>

      <div class="block-section">
        <div class="block-heading"><span class="block-num">04</span> Your Action Worksheet</div>
        {worksheet_html}
      </div>

      <div class="block-section avoid-break">
        <div class="block-heading"><span class="block-num">05</span> Today&apos;s Measurable Result</div>
        <div class="result-box">
          <div class="result-label">{html.escape(result_label)}</div>
          <div class="result-line">{html.escape(meta.get("result_placeholder", "₹____________"))}</div>
        </div>
      </div>

      <div class="block-section avoid-break">
        <div class="watchout-box">
          <div class="watchout-title">06 · Watch-Out Guardrail</div>
          {watchout_text}
        </div>
      </div>

      <div class="block-section avoid-break">
        <div class="block-heading"><span class="block-num">07</span> Reflection</div>
        <div class="reflection-box">
          <div style="font-size:9.5pt;font-weight:600;margin-bottom:1.5mm;">{reflection_text}</div>
          <div class="write-line"></div>
          <div class="write-line"></div>
        </div>
      </div>
    </section>
    """
    return meta, chapter_html


def render_toc(day_metas: list[dict[str, str]]) -> str:
    by_week: dict[str, list[dict[str, str]]] = {"1": [], "2": [], "3": [], "4": []}
    for m in day_metas:
        by_week[m["week"]].append(m)

    week_titles = {
        "1": "Week 1 · Financial Truth (Days 01–07)",
        "2": "Week 2 · Money Reset (Days 08–14)",
        "3": "Week 3 · Repayment Engine (Days 15–21)",
        "4": "Week 4 · Execution (Days 22–30)",
    }

    def week_col(w: str) -> str:
        items = "".join(
            f'<li><a href="#day{int(m["day"]):02d}"><strong>Day {int(m["day"]):02d}</strong> · {html.escape(m["title"])}</a><span class="mono" style="font-size:8pt;color:var(--ink-secondary);">30-Day Path</span></li>'
            for m in by_week[w]
        )
        return f'<div class="toc-week-hdr">{week_titles[w]}</div><ul class="toc-list">{items}</ul>'

    return f"""
    <section class="toc-section page-break">
      <div class="day-header" style="margin-bottom:3.5mm;">
        <div>
          <span class="day-eyebrow">COMPLETE WORKBOOK INDEX</span>
          <h1 class="day-title">Table of Contents</h1>
          <p class="day-hook">Front Matter &bull; 30 Daily Action Chapters &bull; 14-Sheet Toolkit &bull; Bonus Chapter</p>
        </div>
      </div>

      <div class="toc-grid">
        <div>
          <div class="toc-week-hdr">Orientation · Front Matter</div>
          <ul class="toc-list">
            <li><a href="#front-matter">Welcome, Scope Promise &amp; How to Use (15–20m/day)</a></li>
            <li><a href="#front-matter">Psychology of the Loan Loop &amp; MONEY LASER System</a></li>
            <li><a href="#front-matter">Day 00 Starting Confidence &amp; Debt Scorecard</a></li>
          </ul>
          {week_col("1")}
          {week_col("2")}
        </div>
        <div>
          {week_col("3")}
          {week_col("4")}
          <div class="toc-week-hdr">Back Matter · 14-Sheet Toolkit &amp; Bonus</div>
          <ul class="toc-list">
            <li><a href="#toolkit-1">Items 1–4: Inventory, Priority Budget, Leaks &amp; EMI Calendar</a></li>
            <li><a href="#toolkit-2">Items 5–7: Strategy, Prepayment &amp; 10 Lender Scripts</a></li>
            <li><a href="#toolkit-3">Items 8–12: Free Bureau Audit, Buffer, Ledger &amp; 90-Day Grid</a></li>
            <li><a href="#toolkit-4">Items 13–14: Verified Indian Helplines &amp; Legal Disclaimer</a></li>
            <li><a href="#bonus-chapter"><strong>Bonus Chapter:</strong> After the Last EMI (30-Day Doc Rule + 70/30)</a></li>
          </ul>
        </div>
      </div>
    </section>
    """


def main() -> None:
    _, fm_body = parse_frontmatter(FRONT_FILE.read_text(encoding="utf-8"))
    front_html = render_markdown_blocks(fm_body)

    day_files = sorted(DAYS_DIR.glob("day[0-3][0-9].md"))
    assert len(day_files) == 30, f"Expected 30 day files, found {len(day_files)}"
    rendered_days = [render_day_chapter(p) for p in day_files]
    day_metas = [x[0] for x in rendered_days]
    days_html = "\n".join(x[1] for x in rendered_days)

    toc_html = render_toc(day_metas)

    toolkit_files = sorted(TOOLKIT_DIR.glob("*.md"))
    toolkit_blocks = []
    for idx, tf in enumerate(toolkit_files, start=1):
        t_raw = tf.read_text(encoding="utf-8")
        t_html = render_markdown_blocks(t_raw, page_break_on_h2=True, hr_is_pagebreak=False)
        toolkit_blocks.append(f'<section class="page-break" id="toolkit-{idx}">\n{t_html}\n</section>')
    toolkit_html = "\n".join(toolkit_blocks)

    bonus_raw = BONUS_FILE.read_text(encoding="utf-8")
    bonus_html = f'<section class="page-break" id="bonus-chapter">\n{render_markdown_blocks(bonus_raw, hr_is_pagebreak=False)}\n</section>'

    full_html = f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>THIR30: Break the Debt Cycle — Complete 30-Day Money Laser Workbook</title>
  <link rel="stylesheet" href="../../design/tokens.css" />
  <link rel="stylesheet" href="../../design/workbook.css" />
</head>
<body>
  <div class="cover-page">
    <div>
      <span class="cover-kicker">THIR30 &middot; COMPLETE INDIA DIGITAL WORKBOOK (&#8377;199 EDITION)</span>
      <h1 class="cover-title">THIR30:<br/><span class="cover-accent">Break the Debt Cycle</span></h1>
      <p class="cover-sub">The 30-Day Money Laser System &middot; 30 days. 30 actions. One smarter repayment plan.</p>
      <div class="cover-foil" aria-hidden="true"><span>Money Laser Edition</span></div>

      <div style="margin-top:8mm;" class="grid-2">
        <div class="stat-card">
          <div class="stat-big">30 Days</div>
          <div style="font-size:9.5pt;color:var(--ink-secondary);">15–20 minutes a day &middot; 1 lesson, 1 blueprint &amp; 1 written number daily</div>
        </div>
        <div class="stat-card">
          <div class="stat-big">6 Outputs</div>
          <div style="font-size:9.5pt;color:var(--ink-secondary);">Debt Dashboard, Money Map, Leak Report, Strategy, Lender Log &amp; 90-Day Roadmap</div>
        </div>
      </div>

      <div style="margin-top:5mm;" class="grid-2">
        <div class="stat-card">
          <div class="stat-big">14 Sheets</div>
          <div style="font-size:9.5pt;color:var(--ink-secondary);">Printable A4 worksheets, 10 written lender scripts &amp; verified Indian helplines</div>
        </div>
        <div class="stat-card">
          <div class="stat-big">+ Bonus</div>
          <div style="font-size:9.5pt;color:var(--ink-secondary);">After the Last EMI &middot; NDC, 30-day property paper rule &amp; 70/30 wealth redirect</div>
        </div>
      </div>
    </div>

    <div>
      <div class="lesson-card">
        <p><strong>Honest Scope Promise:</strong> You will not erase a multi-year home loan in 30 days. In 30 days you <em>will</em> map every rupee owed, cut silent cash leaks, protect essentials first, know which loan comes first under Indian KFS rules, and run a 90-day repayment plan.</p>
      </div>
      <p style="margin:4mm 0 0 0;font-size:8.5pt;color:rgba(245,239,234,0.72);">
        <strong>India Edition (&#8377;)</strong> &bull; Verified Decimal Math &amp; 28 Custom 2D Diagrams &bull; Companion Workbook Included (<span class="mono">THIR30_Companion_Calculators.xlsx</span>)
      </p>
    </div>
  </div>

  {toc_html}

  <section class="front-matter page-break" id="front-matter">
    {front_html}
  </section>

  {days_html}

  {toolkit_html}

  {bonus_html}
</body>
</html>
"""
    OUT_HTML.parent.mkdir(parents=True, exist_ok=True)
    OUT_HTML.write_text(full_html, encoding="utf-8")
    print(f"Compiled Full Book HTML -> {OUT_HTML} ({len(day_files)} days, {len(toolkit_files)} toolkit parts + Bonus)")


if __name__ == "__main__":
    main()
