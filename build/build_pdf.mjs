import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const rootWorkspace = "c:\\Users\\saavi\\Desktop\\Ebook selfhelp";
const require = createRequire(path.join(rootWorkspace, "package.json"));
const { chromium } = require("playwright");

const baseDir = path.join(rootWorkspace, "personal finance ebook");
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
      <div style="width:100%;font-family:Inter,sans-serif;font-size:8px;color:#554F57;padding:0 16mm;display:flex;justify-content:space-between;">
        <span>THIR30 · Break the Debt Cycle</span>
        <span>The 30-Day Money Laser Workbook</span>
      </div>`,
    footerTemplate: `
      <div style="width:100%;font-family:Inter,sans-serif;font-size:8px;color:#554F57;padding:0 16mm;display:flex;justify-content:space-between;">
        <span>General Financial Education · India Edition (₹)</span>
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
