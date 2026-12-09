import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";

const root = "c:\\Users\\saavi\\Desktop\\personal finance ebook";
const require = createRequire(path.join(root, "package.json"));
const { chromium } = require("playwright");

const shotDir = path.join(root, ".verify-e2e-shots");
fs.mkdirSync(shotDir, { recursive: true });

const PORT = 3118;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const WEBHOOK_SECRET = "e2e_standalone_thir30_secret";

async function waitForReady(url, ms = 25000) {
  const start = Date.now();
  while (Date.now() - start < ms) {
    try {
      const r = await fetch(url);
      if (r.ok) return;
    } catch {}
    await new Promise((res) => setTimeout(res, 300));
  }
  throw new Error("Server timed out");
}

function mintOwnerToken(secret) {
  const payload = { scope: "thir30_reader_preview", exp: Math.floor(Date.now() / 1000) + 3600 };
  const b64 = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto.createHmac("sha256", secret).update(b64, "utf8").digest("base64url");
  return `${b64}.${sig}`;
}

async function main() {
  const nextBin = path.join(root, "node_modules", "next", "dist", "bin", "next");
  const srv = spawn(process.execPath, [nextBin, "start", "-p", String(PORT), "-H", "127.0.0.1"], {
    cwd: root,
    env: {
      ...process.env,
      NEXT_PUBLIC_CHECKOUT_ENABLED: "true",
      ONE_EIGHTY_CLIENT_ID: "e2e_client_id",
      ONE_EIGHTY_CLIENT_SECRET: "e2e_client_secret",
      ONE_EIGHTY_WEBHOOK_SECRET: WEBHOOK_SECRET,
      THIR30_DOWNLOAD_SIGNING_SECRET: WEBHOOK_SECRET,
    },
    stdio: ["ignore", "pipe", "pipe"],
  });

  try {
    await waitForReady(BASE_URL);
    const browser = await chromium.launch({ headless: true });
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 820 } });
    const page = await ctx.newPage();

    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });

    // 1. Dedicated Home Page (Desktop & Mobile)
    await page.goto(BASE_URL, { waitUntil: "networkidle" });
    await page.getByRole("heading", { name: /Your loans shouldn't/i }).waitFor();
    const homeOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    await page.screenshot({ path: path.join(shotDir, "home-desktop.png") });

    const mobCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const mobPage = await mobCtx.newPage();
    await mobPage.goto(BASE_URL, { waitUntil: "networkidle" });
    const mobOverflow = await mobPage.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    await mobPage.screenshot({ path: path.join(shotDir, "home-mobile.png") });

    // 2. Calculator Page
    await page.goto(`${BASE_URL}/calculator`, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /Deepak/i }).click();
    await page.getByText(/Gate 1 Triage Mode/i).waitFor();

    // 3. Thank-You Page Locked -> Webhook Paid -> Device Download & Reader Link
    await page.goto(`${BASE_URL}/thank-you`, { waitUntil: "networkidle" });
    await page.getByText(/Download Access Locked/i).waitFor();

    const sid = "cs_standalone_e2e_777";
    const body = JSON.stringify({ event: "payment.captured", sessionId: sid });
    const sig = crypto.createHmac("sha256", WEBHOOK_SECRET).update(body, "utf8").digest("hex");
    const wRes = await fetch(`${BASE_URL}/api/webhooks/180`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-180-signature": sig },
      body,
    });
    if (wRes.status !== 200) throw new Error(`Webhook status ${wRes.status}`);

    await page.goto(`${BASE_URL}/thank-you?session_id=${sid}`, { waitUntil: "networkidle" });
    await page.getByText(/Your THIR30 Kit & Interactive Book Are Ready/i).waitFor();
    await page.screenshot({ path: path.join(shotDir, "thankyou-paid.png") });

    const pdfHref = await page.getByRole("link", { name: /Download Full Ebook PDF/i }).getAttribute("href");
    const pdfRes = await fetch(`${BASE_URL}${pdfHref}`);
    const pdfBytes = (await pdfRes.arrayBuffer()).byteLength;
    if (pdfRes.status !== 200 || pdfBytes !== 5030547) {
      throw new Error(`Unexpected PDF download: ${pdfRes.status}, ${pdfBytes}`);
    }

    // 4. Interactive Reader + Bottom Sheet Drawer
    const token = mintOwnerToken(WEBHOOK_SECRET);
    await page.goto(`${BASE_URL}/reader?access=${encodeURIComponent(token)}`, { waitUntil: "networkidle" });
    await page.getByTestId("flipbook-stage").waitFor();
    await page.getByTestId("reader-btn-chapters").click();
    await page.getByRole("button", { name: /Week 1/i }).click();
    await page.waitForTimeout(300);
    await page.getByTestId("reader-btn-calculators").click();
    await page.getByTestId("thir30-bottom-sheet").waitFor();
    await page.screenshot({ path: path.join(shotDir, "reader-drawer.png") });

    console.log(JSON.stringify({ homeOverflow, mobOverflow, pdfStatus: pdfRes.status, pdfBytes, errors }));
    if (homeOverflow || mobOverflow || errors.length > 0) {
      throw new Error(`Check failed: overflow=${homeOverflow}/${mobOverflow}, errors=${errors.join("; ")}`);
    }
    await browser.close();
  } finally {
    srv.kill();
    const ledger = path.join(root, ".data", "180-verified-ledger.json");
    fs.rmSync(ledger, { force: true });
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
