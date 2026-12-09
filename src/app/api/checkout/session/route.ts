import { NextResponse } from "next/server";
import { siteConfig } from "@/config/site";
import { createThir30CheckoutSession } from "@/lib/thir30/pay";

export const dynamic = "force-dynamic";

function resolveSafeReturnUrl(rawUrl: unknown, requestUrl: string): string {
  const reqOrigin = new URL(requestUrl).origin;
  const fallback = `${reqOrigin}/thank-you`;
  if (typeof rawUrl !== "string" || !rawUrl.trim()) return fallback;
  const trimmed = rawUrl.trim();
  if (trimmed.startsWith("/")) return new URL(trimmed, reqOrigin).toString();
  try {
    const parsed = new URL(trimmed);
    const allowedOrigins = new Set([reqOrigin, siteConfig.siteUrl]);
    if (allowedOrigins.has(parsed.origin)) return parsed.toString();
  } catch {
    return fallback;
  }
  return fallback;
}

export async function POST(request: Request) {
  let body: {
    customerName?: string;
    customerPhone?: string;
    customerEmail?: string;
    returnUrl?: string;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON request body." }, { status: 400 });
  }

  const result = await createThir30CheckoutSession({
    customerName: typeof body?.customerName === "string" ? body.customerName : undefined,
    customerPhone: typeof body?.customerPhone === "string" ? body.customerPhone : undefined,
    customerEmail: typeof body?.customerEmail === "string" ? body.customerEmail : undefined,
    returnUrl: resolveSafeReturnUrl(body?.returnUrl, request.url),
  });

  if (!result.ok) {
    return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
  }

  return NextResponse.json(
    { ok: true, sessionId: result.sessionId, checkoutUrl: result.checkoutUrl },
    { status: 201 },
  );
}
