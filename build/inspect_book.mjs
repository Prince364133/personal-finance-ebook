import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const rootWorkspace = "c:\\Users\\saavi\\Desktop\\Ebook selfhelp";
const require = createRequire(path.join(rootWorkspace, "package.json"));
const { chromium } = require("playwright");

const baseDir = path.join(rootWorkspace, "personal finance ebook");
const htmlPath = path.join(baseDir, "build", "output", "THIR30_Workbook.html");
const previewDir = path.join(baseDir, "build", "output", "previews");
fs.mkdirSync(previewDir, { recursive: true });

async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 794, height: 1123 } });
  await page.goto(`file:///${htmlPath.replace(/\\/g, "/")}`, { waitUntil: "networkidle" });
  await page.evaluate(async () => { await document.fonts.ready; });

  const metrics = await page.evaluate(() => {
    const docOverflow = document.documentElement.scrollWidth > window.innerWidth;
    const minCellH = Math.min(
      ...Array.from(document.querySelectorAll("table.worksheet td")).map((el) => el.getBoundingClientRect().height)
    );
    const badSvgs = Array.from(document.querySelectorAll("svg")).filter((s) => {
      const r = s.getBoundingClientRect();
      return r.width === 0 || r.height === 0;
    }).length;
    return { docOverflow, scrollW: document.documentElement.scrollWidth, innerW: window.innerWidth, minCellH, badSvgs };
  });

  // Render sampled section screenshots (Cover/TOC + Days 10, 18, 19, 20, 24, 30, Toolkit, Bonus)
  const targets = [
    ["toc", ".toc-section"],
    ["day10", "#day10"],
    ["day18", "#day18"],
    ["day19", "#day19"],
    ["day20", "#day20"],
    ["day24", "#day24"],
    ["day30", "#day30"],
    ["toolkit_lender", "#toolkit-2"],
    ["toolkit_helplines", "#toolkit-4"],
    ["bonus", "#bonus-chapter"],
  ];

  for (const [name, sel] of targets) {
    const loc = page.locator(sel).first();
    await loc.scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(previewDir, `${name}.png`), fullPage: false });
  }

  // Simulate true B&W / Greyscale print legibility on key chart spreads
  await page.addStyleTag({ content: "html { filter: grayscale(100%) contrast(1.05); }" });
  for (const [name, sel] of [["gray_day18", "#day18"], ["gray_day19", "#day19"], ["gray_bonus", "#bonus-chapter"]]) {
    const loc = page.locator(sel).first();
    await loc.scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(previewDir, `${name}.png`), fullPage: false });
  }

  console.log(JSON.stringify({ metrics, previewCount: targets.length, previewDir }));
  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
