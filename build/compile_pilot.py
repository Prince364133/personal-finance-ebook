"""Compile THIR30 Front Matter + Days 01-07 Markdown + SVGs into A4 Print-Ready HTML."""

from __future__ import annotations

import html
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
SVG_DIR = ROOT / "visuals" / "svg"
DAYS_DIR = ROOT / "manuscript" / "days"
FRONT_FILE = ROOT / "manuscript" / "front" / "00-front-matter.md"
OUT_HTML = ROOT / "build" / "output" / "week1-pilot.html"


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
    esc = re.sub(r"`([^`]+)`", r'<span class="mono">\1</span>', esc)
    esc = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", esc)
    esc = re.sub(r"\*([^*]+)\*", r"<em>\1</em>", esc)
    return esc


def render_svg_embed(svg_name: str, caption: str) -> str:
    svg_path = SVG_DIR / svg_name.strip()
    svg_raw = svg_path.read_text(encoding="utf-8")
    return (
        '<div class="visual-frame avoid-break">\n'
        f"  {svg_raw}\n"
        f'  <p class="visual-caption">{inline_md(caption)}</p>\n'
        "</div>"
    )


def render_table(lines: list[str]) -> str:
    rows = [ln.strip() for ln in lines if ln.strip().startswith("|")]
    if len(rows) < 2:
        return ""
    header_cells = [c.strip() for c in rows[0].strip("|").split("|")]
    body_rows = rows[2:]  # skip separator row |---|---|

    th_html = "".join(
        f'<th class="{"num" if "₹" in c or "%" in c else ""}">{inline_md(c)}</th>'
        for c in header_cells
    )
    tr_html = []
    for r in body_rows:
        cells = [c.strip() for c in r.strip("|").split("|")]
        is_example = any("Illustrative" in c or "Baseline" in c for c in cells)
        is_total = any(c.startswith("**TOTAL") or c.startswith("**TRUE SURPLUS") for c in cells)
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


def render_markdown_blocks(body: str) -> str:
    lines = body.splitlines()
    out: list[str] = []
    i = 0
    while i < len(lines):
        ln = lines[i]
        stripped = ln.strip()

        if not stripped:
            i += 1
            continue

        if stripped == "---":
            out.append('<div class="page-break"></div>')
            i += 1
            continue

        # Callout block :::care or :::watchout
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

        # Formula fence
        if stripped.startswith("```formula"):
            f_lines: list[str] = []
            i += 1
            while i < len(lines) and not lines[i].strip().startswith("```"):
                f_lines.append(html.escape(lines[i]))
                i += 1
            i += 1
            out.append(f'<div class="formula-pill">{"<br/>".join(f_lines)}</div>')
            continue

        # SVG directive {{SVG:file|caption}}
        svg_m = re.match(r"^\{\{SVG:([^|]+)\|(.+)\}\}$", stripped)
        if svg_m:
            out.append(render_svg_embed(svg_m.group(1), svg_m.group(2)))
            i += 1
            continue

        # Table block
        if stripped.startswith("|"):
            t_lines: list[str] = []
            while i < len(lines) and lines[i].strip().startswith("|"):
                t_lines.append(lines[i])
                i += 1
            out.append(render_table(t_lines))
            continue

        # Ordered list
        if re.match(r"^\d+\.\s+", stripped):
            items: list[str] = []
            while i < len(lines) and re.match(r"^\d+\.\s+", lines[i].strip()):
                item_txt = re.sub(r"^\d+\.\s+", "", lines[i].strip())
                items.append(f"<li>{inline_md(item_txt)}</li>")
                i += 1
            out.append(f'<ol class="mission-list">{"".join(items)}</ol>')
            continue

        # Bullet list
        if stripped.startswith("- "):
            items = []
            while i < len(lines) and lines[i].strip().startswith("- "):
                items.append(f"<li>{inline_md(lines[i].strip()[2:])}</li>")
                i += 1
            out.append(f'<ul class="mission-list">{"".join(items)}</ul>')
            continue

        # Headings
        if stripped.startswith("# "):
            out.append(f'<h2 class="font-display" style="font-size:16pt;margin:3mm 0 2mm 0;color:var(--brand-crimson);">{inline_md(stripped[2:])}</h2>')
            i += 1
            continue
        if stripped.startswith("## "):
            out.append(f'<h3 class="font-display" style="font-size:12.5pt;margin:4mm 0 2mm 0;color:var(--ink-primary);">{inline_md(stripped[3:])}</h3>')
            i += 1
            continue

        # Regular paragraph (collect contiguous text lines)
        p_lines: list[str] = []
        while (
            i < len(lines)
            and lines[i].strip()
            and not lines[i].strip().startswith(("#", "|", "-", ":::", "```", "{{"))
            and not re.match(r"^\d+\.\s+", lines[i].strip())
        ):
            p_lines.append(lines[i].strip())
            i += 1
        out.append(f'<p style="margin:0 0 2.5mm 0;">{inline_md(" ".join(p_lines))}</p>')

    return "\n".join(out)


def render_day_chapter(day_path: Path) -> str:
    raw = day_path.read_text(encoding="utf-8")
    meta, body = parse_frontmatter(raw)
    day_num = int(meta["day"])
    week_num = meta["week"]
    week_theme = meta["week_theme"]
    title = meta["title"]
    hook = meta["hook"]
    result_label = meta["result_label"]

    # Split sections by "## N. "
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
    <div class="day-header">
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

    return f"""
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
        <div style="font-size:9pt;color:var(--ink-secondary);margin-top:1.5mm;">{result_text}</div>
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


def main() -> None:
    _, fm_body = parse_frontmatter(FRONT_FILE.read_text(encoding="utf-8"))
    front_html = render_markdown_blocks(fm_body)

    day_files = sorted(DAYS_DIR.glob("day0[1-7].md"))
    days_html = "\n".join(render_day_chapter(p) for p in day_files)

    full_html = f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>THIR30 — Week 1 Pilot Sample (Front Matter + Days 01–07)</title>
  <link rel="stylesheet" href="../../design/tokens.css" />
  <link rel="stylesheet" href="../../design/workbook.css" />
</head>
<body>
  <div class="cover-page">
    <div>
      <span class="cover-kicker">THIR30 · WEEK 1 PILOT EDITION (DAYS 01–07)</span>
      <h1 class="cover-title">THIR30:<br/><span class="cover-accent">Break the Debt Cycle</span></h1>
      <p class="cover-sub">The 30-Day Money Laser System · 30 days. 30 actions. One smarter repayment plan.</p>

      <div style="margin-top:10mm;" class="grid-2">
        <div class="stat-card">
          <div class="stat-big">30 Days</div>
          <div style="font-size:9.5pt;color:var(--ink-secondary);">15–20 minutes a day · 1 action &amp; 1 written number daily</div>
        </div>
        <div class="stat-card">
          <div class="stat-big">90-Day Plan</div>
          <div style="font-size:9.5pt;color:var(--ink-secondary);">Leave Day 30 knowing exact balances, leaks, strategy &amp; roadmap</div>
        </div>
      </div>
    </div>

    <div>
      <div class="lesson-card">
        <p><strong>Honest Scope Promise:</strong> You will not erase a multi-year home loan in 30 days. In 30 days you <em>will</em> gain complete clarity over every rupee owed, cut silent spending leaks, know which loan comes first, and hold a realistic 90-day repayment plan.</p>
      </div>
      <p style="margin:4mm 0 0 0;font-size:8.5pt;color:var(--ink-secondary);">
        <strong>India Edition (₹)</strong> · Compiled from verified Decimal calculation engine &bull; Pilot Release for 10–15 Reader Review
      </p>
    </div>
  </div>

  <div class="page-break"></div>
  <section class="front-matter">
    {front_html}
  </section>

  {days_html}
</body>
</html>
"""
    OUT_HTML.parent.mkdir(parents=True, exist_ok=True)
    OUT_HTML.write_text(full_html, encoding="utf-8")
    print(f"Compiled HTML -> {OUT_HTML} ({len(day_files)} daily chapters)")


if __name__ == "__main__":
    main()
