import "server-only";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { createHmac, timingSafeEqual } from "node:crypto";
import { siteConfig, THIR30_OFFER } from "@/config/site";
import { hasPrivateThir30WorkbookConfigured } from "@/lib/thir30/private-storage";

export interface OneEightyServerConfig {
  apiBaseUrl: string;
  clientId: string;
  clientSecret: string;
  webhookSecret: string;
}

interface VerifiedSessionRecord {
  status: string;
  verifiedAt: string;
}

const verifiedWebhookLedger = new Map<string, VerifiedSessionRecord>();

function cleanEnv(value: string | undefined): string {
  return (value ?? "").replace(/^\uFEFF/, "").trim();
}

export function getOneEightyServerConfig(): OneEightyServerConfig {
  return {
    apiBaseUrl: (
      cleanEnv(process.env.ONE_EIGHTY_API_BASE_URL) || "https://api.180core.cloud"
    ).replace(/\/+$/, ""),
    clientId: cleanEnv(process.env.ONE_EIGHTY_CLIENT_ID),
    clientSecret: cleanEnv(process.env.ONE_EIGHTY_CLIENT_SECRET),
    webhookSecret: cleanEnv(process.env.ONE_EIGHTY_WEBHOOK_SECRET),
  };
}

export function getServerCheckoutReadiness() {
  const cfg = getOneEightyServerConfig();
  const envCheckoutRaw = cleanEnv(process.env.NEXT_PUBLIC_CHECKOUT_ENABLED);
  const checkoutFlagEnabled =
    envCheckoutRaw.length > 0
      ? envCheckoutRaw === "true"
      : siteConfig.checkoutEnvFlagEnabled;

  return {
    checkoutFlagEnabled,
    hasPaymentCredentials: Boolean(cfg.clientId && cfg.clientSecret),
    hasPrivateDeliveryAssets: hasPrivateThir30WorkbookConfigured(),
  };
}

function getLedgerFilePath(): string {
  return path.join(process.cwd(), ".data", "180-verified-ledger.json");
}

function hydrateVerifiedFromDisk(sessionId: string): VerifiedSessionRecord | undefined {
  const mem = verifiedWebhookLedger.get(sessionId);
  if (mem) return mem;
  if (process.env.VITEST) return undefined;
  try {
    const file = getLedgerFilePath();
    if (!existsSync(file)) return undefined;
    const raw = JSON.parse(readFileSync(file, "utf8")) as Record<string, VerifiedSessionRecord>;
    return raw[sessionId];
  } catch {
    return undefined;
  }
}

function persistVerifiedToDisk(sessionId: string, record: VerifiedSessionRecord): void {
  if (process.env.VITEST) return;
  try {
    const file = getLedgerFilePath();
    mkdirSync(path.dirname(file), { recursive: true });
    let current: Record<string, VerifiedSessionRecord> = {};
    if (existsSync(file)) {
      current = JSON.parse(readFileSync(file, "utf8")) as Record<string, VerifiedSessionRecord>;
    }
    current[sessionId] = record;
    writeFileSync(file, JSON.stringify(current, null, 2), "utf8");
  } catch {
    // Graceful skip on read-only serverless filesystems
  }
}

export function verifyOneEightyWebhookSignature(
  rawBody: string,
  signatureHeader: string | null,
  secret: string,
): boolean {
  const cleanSecret = secret.trim();
  const cleanHeader = (signatureHeader ?? "").trim();
  if (!cleanSecret || !cleanHeader) return false;

  const normalizedHex = cleanHeader.toLowerCase().startsWith("sha256=")
    ? cleanHeader.slice(7).trim().toLowerCase()
    : cleanHeader.toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(normalizedHex)) return false;

  const expectedHex = createHmac("sha256", cleanSecret)
    .update(rawBody, "utf8")
    .digest("hex");
  const expectedBuf = Buffer.from(expectedHex, "hex");
  const receivedBuf = Buffer.from(normalizedHex, "hex");
  if (expectedBuf.length !== receivedBuf.length) return false;
  return timingSafeEqual(expectedBuf, receivedBuf);
}

export function recordVerifiedWebhookSession(sessionId: string, status = "PAID"): void {
  const cleanId = sessionId.trim();
  if (!cleanId) return;
  const record: VerifiedSessionRecord = {
    status,
    verifiedAt: new Date().toISOString(),
  };
  verifiedWebhookLedger.set(cleanId, record);
  persistVerifiedToDisk(cleanId, record);
}

export function clearVerifiedWebhookLedgerForTests(): void {
  verifiedWebhookLedger.clear();
}

export async function createThir30CheckoutSession(
  input: {
    customerName?: string;
    customerPhone?: string;
    customerEmail?: string;
    returnUrl: string;
  },
  deps?: { fetchImpl?: typeof fetch },
): Promise<
  | { ok: true; sessionId: string; checkoutUrl?: string }
  | { ok: false; status: number; error: string }
> {
  const readiness = getServerCheckoutReadiness();
  if (
    !readiness.checkoutFlagEnabled ||
    !readiness.hasPaymentCredentials ||
    !readiness.hasPrivateDeliveryAssets
  ) {
    return {
      ok: false,
      status: 503,
      error: "Live 180 Pay checkout requires configured credentials and private delivery files.",
    };
  }

  const cfg = getOneEightyServerConfig();
  const fetchFn = deps?.fetchImpl ?? fetch;

  try {
    const response = await fetchFn(`${cfg.apiBaseUrl}/api/v1/checkout/sessions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Client-Id": cfg.clientId,
        "X-Client-Secret": cfg.clientSecret,
      },
      body: JSON.stringify({
        client_id: cfg.clientId,
        client_secret: cfg.clientSecret,
        amount: THIR30_OFFER.priceInr,
        currency: THIR30_OFFER.currency,
        title: THIR30_OFFER.name,
        description: THIR30_OFFER.subtitle,
        customer_name: input.customerName?.trim() || undefined,
        customer_phone: input.customerPhone?.trim() || undefined,
        customer_email: input.customerEmail?.trim() || undefined,
        returnUrl: input.returnUrl,
        return_url: input.returnUrl,
        metadata: {
          tierId: THIR30_OFFER.id,
          bundleSlug: THIR30_OFFER.slug,
          pagesCount: THIR30_OFFER.pagesCount,
        },
      }),
      cache: "no-store",
    });

    if (!response.ok) {
      return {
        ok: false,
        status: 502,
        error: "180 Pay could not create a checkout session right now.",
      };
    }

    const payload = (await response.json()) as {
      sessionId?: string;
      checkoutUrl?: string;
      data?: { sessionId?: string; id?: string; checkoutUrl?: string };
    };
    const sessionId =
      payload.sessionId ?? payload.data?.sessionId ?? payload.data?.id;
    const checkoutUrl =
      payload.checkoutUrl ?? payload.data?.checkoutUrl ?? undefined;

    if (!sessionId) {
      return {
        ok: false,
        status: 502,
        error: "180 Pay returned an incomplete session response.",
      };
    }

    return { ok: true, sessionId, checkoutUrl };
  } catch {
    return {
      ok: false,
      status: 502,
      error: "Unable to connect to 180 Pay checkout API.",
    };
  }
}

export async function verifyThir30PaymentSession(
  sessionId: string,
  deps?: { fetchImpl?: typeof fetch },
): Promise<
  | { verified: true; orderId: string }
  | { verified: false; status: number; reason: string }
> {
  const cleanSessionId = sessionId.trim();
  if (!cleanSessionId || !/^[a-zA-Z0-9_~.-]{6,160}$/.test(cleanSessionId)) {
    return {
      verified: false,
      status: 400,
      reason: "Invalid or missing checkout session identifier.",
    };
  }

  const readiness = getServerCheckoutReadiness();
  if (!readiness.checkoutFlagEnabled || !readiness.hasPaymentCredentials) {
    return {
      verified: false,
      status: 503,
      reason: "180 Pay payment verification is not enabled.",
    };
  }

  const cfg = getOneEightyServerConfig();
  const cached = hydrateVerifiedFromDisk(cleanSessionId);
  let isPaid = Boolean(cached && cached.status.toUpperCase() === "PAID");

  if (!isPaid && cfg.clientId && cfg.clientSecret) {
    const fetchFn = deps?.fetchImpl ?? fetch;
    try {
      const statusRes = await fetchFn(
        `${cfg.apiBaseUrl}/api/v1/checkout/sessions/${encodeURIComponent(cleanSessionId)}/status`,
        {
          method: "GET",
          headers: {
            "X-Client-Id": cfg.clientId,
            "X-Client-Secret": cfg.clientSecret,
          },
          cache: "no-store",
        },
      );

      if (statusRes.status === 404 || statusRes.status === 400) {
        return {
          verified: false,
          status: 404,
          reason: "Checkout session was not found on 180 Pay.",
        };
      }

      if (statusRes.ok) {
        const statusJson = (await statusRes.json()) as {
          status?: string;
          paid?: boolean;
          isPaid?: boolean;
          data?: { status?: string; paid?: boolean; isPaid?: boolean };
        };
        const rawStatus = (statusJson.status ?? statusJson.data?.status ?? "").toUpperCase();
        isPaid =
          statusJson.isPaid === true ||
          statusJson.paid === true ||
          statusJson.data?.isPaid === true ||
          statusJson.data?.paid === true ||
          rawStatus === "PAID" ||
          rawStatus === "COMPLETED" ||
          rawStatus === "SUCCEEDED" ||
          rawStatus === "CAPTURED";
      }
    } catch {
      return {
        verified: false,
        status: 502,
        reason: "Could not verify payment status with 180 Pay.",
      };
    }
  }

  if (!isPaid) {
    return {
      verified: false,
      status: 402,
      reason: "Checkout session has not settled as PAID yet.",
    };
  }

  persistVerifiedToDisk(cleanSessionId, {
    status: "PAID",
    verifiedAt: new Date().toISOString(),
  });
  return { verified: true, orderId: cleanSessionId };
}
