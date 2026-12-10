import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const baseDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(path.join(baseDir, "package.json"));
const { chromium } = require("playwright");
const outDir = path.join(baseDir, "build", "output");
fs.mkdirSync(outDir, { recursive: true });

const inputHtml =
  process.argv[2] || path.join(baseDir, "build", "smoke-test.html");
const outputPdf =
  process.argv[3] || path.join(outDir, "smoke-test.pdf");
const previewPng = process.argv[4] || "";

async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({
    viewport: { width: 794, height: 1123 },
  });

  const fileUrl = `file:///${inputHtml.replace(/\\/g, "/")}`;
  await page.goto(fileUrl, { waitUntil: "networkidle" });
  await page.evaluate(async () => {
    await document.fonts.ready;
  });

  const fontReport = await page.evaluate(() => ({
    status: document.fonts.status,
    loadedFamilies: Array.from(document.fonts)
      .filter((f) => f.status === "loaded")
      .map((f) => `${f.family}:${f.weight}:${f.style}`),
  }));

  await page.pdf({
    path: outputPdf,
    format: "A4",
    printBackground: true,
    outline: true,
    tagged: true,
    displayHeaderFooter: true,
    headerTemplate: `
      <div style="width:100%;font-family:'Plus Jakarta Sans',Inter,sans-serif;font-size:7.5px;letter-spacing:0.08em;color:#5C5257;padding:0 16mm 0 16mm;display:flex;justify-content:space-between;align-items:center;">
        <span style="color:#A30F2D;font-weight:700;">THIR30</span>
        <span style="color:#B58A4A;">Break the Debt Cycle</span>
        <span>The 30-Day Money Laser Workbook</span>
      </div>`,
    footerTemplate: `
      <div style="width:100%;font-family:'Plus Jakarta Sans',Inter,sans-serif;font-size:7.5px;letter-spacing:0.06em;color:#5C5257;padding:0 16mm;display:flex;justify-content:space-between;align-items:center;">
        <span>General Financial Education &middot; India Edition (&#8377;)</span>
        <span style="color:#B58A4A;">&#9670;</span>
        <span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span>
      </div>`,
    margin: {
      top: "15mm",
      bottom: "15mm",
      left: "14mm",
      right: "14mm",
    },
  });

  if (previewPng) {
    await page.screenshot({ path: previewPng, fullPage: true });
  }

  const stat = fs.statSync(outputPdf);
  console.log(
    JSON.stringify({
      outputPdf,
      bytes: stat.size,
      fontStatus: fontReport.status,
      loadedFamiliesCount: fontReport.loadedFamilies.length,
    })
  );

  await browser.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
