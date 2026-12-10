<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## THIR30 Book & Visual Rebuild Pipeline

- Book pages are baked WebP images: `manuscript/` → `python build/compile_book.py` (HTML) → `node build/build_pdf.mjs build/output/THIR30_Workbook.html build/output/THIR30_Workbook.pdf` → PDF pages rendered to `private-assets/thir30/pages/page-NNN.webp` via pypdfium2 (scale ≈ 924/595.28, WebP q82). Book must stay at 93 pages — `src/data/thir30-reader-index.ts` maps pages→days; re-extract day start pages from the PDF after any pagination change.
- Page design lives in `design/tokens.css` + `design/workbook.css` (Newsreader serif display, Plus Jakarta Sans labels, IBM Plex Mono figures; crimson #A30F2D + gold #B58A4A "MONEY LASER" signature).
- Diagrams: `python visuals/build_all_svgs.py` regenerates all 28 SVGs (`wrap_svg` shared frame in `build_week1_svgs.py`); copy `visuals/svg/*.svg` → `public/diagrams/` for the website.
- Explainer videos: manim scenes in `visuals/videos/*.py` → `manim render -qm --media_dir media <file> <Scene>` → MP4s copied to `public/videos/`; metadata in `src/data/thir30-videos.ts`.
- Book-design skills installed under `.devin/skills/` (graphic-ebook, ebook-builder).
- Production note: `private-assets/` pages are served locally first, then Cloudflare R2 — new page WebPs must be synced to the `thir30-private-deliveries` R2 bucket for deployed environments.
