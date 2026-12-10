import { createHmac } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ push: vi.fn() }),
}));

import { GET as deliveryGetHandler } from "@/app/api/delivery/route";
import { GET as downloadGetHandler } from "@/app/api/download/route";
import { GET as pageGetHandler } from "@/app/api/page/route";
import { POST as leadsPostHandler } from "@/app/api/leads/route";
import { POST as webhookPostHandler } from "@/app/api/webhooks/180/route";
import {
  clearVerifiedWebhookLedgerForTests,
  createThir30CheckoutSession,
} from "@/lib/thir30/pay";
import { createReaderPreviewToken } from "@/lib/thir30/private-storage";
import {
  clearPurchaseDedupeMemoryForTests,
  trackPurchaseOnce,
} from "@/lib/meta-pixel";
import { THIR30_SHOWCASE_IMAGES } from "@/data/thir30-site";
import { Thir30HomeView } from "@/components/thir30/Thir30HomeView";
import { Thir30FlipbookReader } from "@/components/thir30/Thir30FlipbookReader";

describe("Standalone THIR30 Website — End-to-End API, Payment Gate, CRM & Reader", () => {
  beforeEach(() => {
    clearVerifiedWebhookLedgerForTests();
    clearPurchaseDedupeMemoryForTests();
    try {
      window.localStorage.clear();
      window.sessionStorage.clear();
    } catch {}
    vi.stubEnv("NEXT_PUBLIC_CHECKOUT_ENABLED", "true");
    vi.stubEnv("ONE_EIGHTY_CLIENT_ID", "180_client_test");
    vi.stubEnv("ONE_EIGHTY_CLIENT_SECRET", "180_secret_test");
    vi.stubEnv("ONE_EIGHTY_WEBHOOK_SECRET", "thir30_test_webhook_secret");
    vi.stubEnv("TD_FORM_SLUG", "ftdvvb9zh4");
    vi.stubEnv("TD_FORM_API_KEY", "fkey_test_key");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("renders dedicated THIR30 Home page with zero All-33 or banned claims", () => {
    render(React.createElement(Thir30HomeView));
    const h1 = screen.getByRole("heading", { level: 1 });
    expect(h1.textContent).toContain("Your loans shouldn't");
    const html = document.body.innerHTML;
    expect(html).not.toContain("All 33 Curated Ebooks");
    expect(html).not.toContain("55%");
    expect(screen.getAllByText(/199/).length).toBeGreaterThan(0);
  });

  it("renders hero showcase image by default, keeps diagram tabs interactive, and resolves all 7 public images", () => {
    render(React.createElement(Thir30HomeView));

    const heroSection = document.querySelector("section");
    expect(heroSection).not.toBeNull();
    const heroText = heroSection?.textContent ?? "";
    expect(heroText).not.toContain("15–20 Min/Day · India ₹ Edition");
    expect(heroText).not.toContain("93-Page A4 PDF (Saved to Device)");
    expect(heroText).not.toContain("Try 6-Page Swipe Book");

    const h1 = screen.getByRole("heading", { level: 1 });
    const heroImg = document.querySelector(`img[src="${THIR30_SHOWCASE_IMAGES.hero.src}"]`);
    const ctaBtn = screen.getByRole("button", { name: /Get My 30-Day Plan/i });
    const heroDesc = screen.getByText(/30 days\. 30 actions\. One smarter repayment plan\./i);
    expect(heroImg).not.toBeNull();
    expect(h1.compareDocumentPosition(heroImg!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(heroImg!.compareDocumentPosition(ctaBtn) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(ctaBtn.compareDocumentPosition(heroDesc) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    for (const meta of Object.values(THIR30_SHOWCASE_IMAGES)) {
      const fileOnDisk = path.join(process.cwd(), "public", meta.src.replace(/^\//, ""));
      expect(fs.existsSync(fileOnDisk)).toBe(true);
      const rendered = document.querySelector(`img[src="${meta.src}"]`);
      expect(rendered).not.toBeNull();
      expect(rendered?.getAttribute("alt")).toBe(meta.alt);
    }

    fireEvent.click(screen.getByRole("button", { name: "Debt Stack" }));
    expect(document.querySelector('img[src="/diagrams/v05-debt-stack-bars.svg"]')).not.toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Workbook" }));
    expect(document.querySelector(`img[src="${THIR30_SHOWCASE_IMAGES.hero.src}"]`)).not.toBeNull();
  });

  it("creates live 180 Pay session and strictly locks Thank-You PDF download until settled webhook", async () => {
    const fetchMock = vi.fn(async () =>
      new Response(JSON.stringify({ sessionId: "cs_live_101", checkoutUrl: "https://pay.vaishora.com/c/cs_live_101" }), { status: 201 }),
    );
    const created = await createThir30CheckoutSession(
      {
        customerName: "Ananya Test",
        customerPhone: "+919876543210",
        customerEmail: "ananya@example.com",
        returnUrl: "http://localhost:3000/thank-you",
      },
      { fetchImpl: fetchMock as unknown as typeof fetch },
    );
    expect(created.ok).toBe(true);

    // Mock 180 Pay status returning unpaid pending
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ status: "PENDING", paid: false }), { status: 200 })),
    );
    const unpaidDel = await deliveryGetHandler(
      new Request("http://localhost:3000/api/delivery?session_id=cs_unpaid_101"),
    );
    expect(unpaidDel.status).toBe(402);

    const unpaidPdf = await downloadGetHandler(
      new Request("http://localhost:3000/api/download?session_id=cs_unpaid_101&asset=pdf"),
    );
    expect(unpaidPdf.status).toBe(402);

    // Sample page 1 is open; page 20 stays locked without purchase or owner token
    expect((await pageGetHandler(new Request("http://localhost:3000/api/page?n=1"))).status).toBe(200);
    expect((await pageGetHandler(new Request("http://localhost:3000/api/page?n=20"))).status).toBe(403);

    const ownerToken = createReaderPreviewToken(600);
    expect(
      (await pageGetHandler(new Request(`http://localhost:3000/api/page?n=20&access=${encodeURIComponent(ownerToken)}`))).status,
    ).toBe(200);

    // Genuine HMAC-SHA256 webhook unlocks PDF, XLSX, and full reader
    const body = JSON.stringify({ event: "payment.captured", sessionId: "cs_paid_101" });
    const sig = createHmac("sha256", "thir30_test_webhook_secret").update(body, "utf8").digest("hex");
    expect(
      (
        await webhookPostHandler(
          new Request("http://localhost:3000/api/webhooks/180", {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-180-signature": sig },
            body,
          }),
        )
      ).status,
    ).toBe(200);

    const paidDel = await deliveryGetHandler(
      new Request("http://localhost:3000/api/delivery?session_id=cs_paid_101"),
    );
    expect(paidDel.status).toBe(200);

    const paidPdf = await downloadGetHandler(
      new Request("http://localhost:3000/api/download?session_id=cs_paid_101&asset=pdf"),
    );
    expect(paidPdf.status).toBe(200);
    expect(paidPdf.headers.get("content-disposition")).toContain("THIR30-Break-The-Debt-Cycle.pdf");
    expect(Number(paidPdf.headers.get("content-length"))).toBeGreaterThan(1000000);
  });

  it("opens Bottom Sheet tools drawer inside Flipbook Reader & dedups Meta Pixel Purchase", () => {
    const fbqMock = vi.fn();
    (window as unknown as { fbq?: unknown }).fbq = fbqMock;

    render(React.createElement(Thir30FlipbookReader, { mode: "owner_preview", accessToken: "tok" }));
    fireEvent.click(screen.getByTestId("reader-btn-calculators"));
    expect(screen.getByTestId("thir30-bottom-sheet")).toBeTruthy();

    const first = trackPurchaseOnce("order_999", { value: 199, currency: "INR" });
    const second = trackPurchaseOnce("order_999", { value: 199, currency: "INR" });
    expect(first.fired).toBe(true);
    expect(second.fired).toBe(false);
    expect(fbqMock).toHaveBeenCalledTimes(1);
  });

  it("forwards leads to 180 Traffic Director form ftdvvb9zh4 cleanly", async () => {
    const calls: string[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string | URL) => {
        const u = String(url);
        calls.push(u);
        if (u.endsWith("/ftdvvb9zh4")) {
          return new Response(
            JSON.stringify({
              data: {
                form: {
                  fields: [
                    { id: "f_name", label: "Full Name", type: "TEXT", required: true, mapping: "name" },
                    { id: "f_email", label: "Email", type: "EMAIL", required: true, mapping: "email" },
                    { id: "f_phone", label: "Phone", type: "PHONE", required: false, mapping: "phone" },
                  ],
                },
              },
            }),
            { status: 200 },
          );
        }
        return new Response(JSON.stringify({ data: { submissionId: "sub_1" } }), { status: 201 });
      }),
    );

    const res = await leadsPostHandler(
      new Request("http://localhost:3000/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: "Karthik Reader",
          email: "karthik@example.com",
          phone: "+919876543210",
          subjectReason: "launch-updates",
          message: "Need assistance with my loan workbook order.",
          fbclid: "fb_test_123",
        }),
      }),
    );
    expect(res.status).toBe(201);
    expect(calls.some((u) => u.includes("/ftdvvb9zh4/submit"))).toBe(true);
  });
});
