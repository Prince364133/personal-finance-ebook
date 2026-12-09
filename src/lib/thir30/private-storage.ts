import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";

function cleanEnv(val: string | undefined): string {
  return (val ?? "").replace(/^\uFEFF/, "").trim();
}

function getPreviewSigningSecret(): string {
  return (
    cleanEnv(process.env.THIR30_DOWNLOAD_SIGNING_SECRET) ||
    cleanEnv(process.env.ONE_EIGHTY_WEBHOOK_SECRET) ||
    "thir30-local-owner-preview-secret"
  );
}

/**
 * Mints a signed owner/demo reader preview token that allows opening all 93 pages
 * inside `/thir30/reader` WITHOUT exposing `/api/thir30/download` (PDF device save).
 */
export function createReaderPreviewToken(ttlSeconds = 7 * 24 * 60 * 60): string {
  const payload = {
    scope: "thir30_reader_preview",
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const b64 = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = createHmac("sha256", getPreviewSigningSecret())
    .update(b64, "utf8")
    .digest("base64url");
  return `${b64}.${sig}`;
}

export function verifyReaderPreviewToken(token: string): boolean {
  const parts = token.trim().split(".");
  if (parts.length !== 2) return false;
  const [b64, sig] = parts;
  if (!b64 || !sig) return false;
  const expected = createHmac("sha256", getPreviewSigningSecret())
    .update(b64, "utf8")
    .digest("base64url");
  const a = Buffer.from(sig, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
  try {
    const parsed = JSON.parse(Buffer.from(b64, "base64url").toString("utf8")) as {
      scope?: string;
      exp?: number;
    };
    return (
      parsed.scope === "thir30_reader_preview" &&
      typeof parsed.exp === "number" &&
      parsed.exp >= Math.floor(Date.now() / 1000)
    );
  } catch {
    return false;
  }
}

function hmacSha256(key: Buffer | string, data: string): Buffer {
  return createHmac("sha256", key).update(data, "utf8").digest();
}

function encodeRfc3986(str: string): string {
  return encodeURIComponent(str).replace(
    /[!'()*]/g,
    (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`,
  );
}

export function createPrivateR2PresignedUrl(input: {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucket: string;
  objectKey: string;
  downloadFilename?: string;
  expiresSeconds?: number;
}): string {
  const expires = Math.min(Math.max(input.expiresSeconds ?? 120, 30), 900);
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);
  const region = "auto";
  const service = "s3";
  const host = `${input.accountId}.r2.cloudflarestorage.com`;
  const canonicalUri = `/${encodeRfc3986(input.bucket)}/${input.objectKey
    .split("/")
    .map(encodeRfc3986)
    .join("/")}`;

  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;
  const queryParams: [string, string][] = [
    ["X-Amz-Algorithm", "AWS4-HMAC-SHA256"],
    ["X-Amz-Credential", `${input.accessKeyId}/${credentialScope}`],
    ["X-Amz-Date", amzDate],
    ["X-Amz-Expires", String(expires)],
    ["X-Amz-SignedHeaders", "host"],
  ];
  if (input.downloadFilename) {
    queryParams.push([
      "response-content-disposition",
      `attachment; filename="${input.downloadFilename}"`,
    ]);
  }
  queryParams.sort(([ka], [kb]) => (ka < kb ? -1 : ka > kb ? 1 : 0));

  const canonicalQuery = queryParams
    .map(([k, v]) => `${encodeRfc3986(k)}=${encodeRfc3986(v)}`)
    .join("&");

  const canonicalRequest = [
    "GET",
    canonicalUri,
    canonicalQuery,
    `host:${host}\n`,
    "host",
    "UNSIGNED-PAYLOAD",
  ].join("\n");

  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    credentialScope,
    createHash("sha256").update(canonicalRequest, "utf8").digest("hex"),
  ].join("\n");

  const kDate = hmacSha256(`AWS4${input.secretAccessKey}`, dateStamp);
  const kRegion = hmacSha256(kDate, region);
  const kService = hmacSha256(kRegion, service);
  const kSigning = hmacSha256(kService, "aws4_request");
  const signature = hmacSha256(kSigning, stringToSign).toString("hex");

  return `https://${host}${canonicalUri}?${canonicalQuery}&X-Amz-Signature=${signature}`;
}

export async function readPrivateThir30Asset(
  relativeAssetPath: string,
  downloadFilename?: string,
): Promise<Buffer | null> {
  const localCandidate = path.join(
    process.cwd(),
    "private-assets",
    "thir30",
    relativeAssetPath,
  );
  if (existsSync(localCandidate)) {
    return readFile(localCandidate);
  }

  // Fallback to private-storage folder inside personal finance ebook/release
  const releaseName = path.basename(relativeAssetPath);
  if (releaseName === "THIR30_Workbook.pdf" || releaseName === "THIR30_Companion_Calculators.xlsx") {
    const releaseCandidate = path.join(
      process.cwd(),
      "release",
      releaseName,
    );
    if (existsSync(releaseCandidate)) {
      return readFile(releaseCandidate);
    }
  }

  // Serverless R2 fallback if configured in env (supports THIR30_R2_* or standard CLOUDFLARE_* / R2_* names)
  const accountId =
    cleanEnv(process.env.THIR30_R2_ACCOUNT_ID) ||
    cleanEnv(process.env.CLOUDFLARE_ACCOUNT_ID);
  const accessKeyId =
    cleanEnv(process.env.THIR30_R2_ACCESS_KEY_ID) ||
    cleanEnv(process.env.R2_ACCESS_KEY_ID);
  const secretAccessKey =
    cleanEnv(process.env.THIR30_R2_SECRET_ACCESS_KEY) ||
    cleanEnv(process.env.R2_SECRET_ACCESS_KEY);
  const bucket =
    cleanEnv(process.env.THIR30_R2_PRIVATE_BUCKET) || "thir30-private-deliveries";

  if (accountId && accessKeyId && secretAccessKey) {
    const url = createPrivateR2PresignedUrl({
      accountId,
      accessKeyId,
      secretAccessKey,
      bucket,
      objectKey: relativeAssetPath.replace(/\\/g, "/"),
      downloadFilename,
      expiresSeconds: 120,
    });
    const res = await fetch(url, { cache: "no-store" });
    if (res.ok) {
      return Buffer.from(await res.arrayBuffer());
    }
  }

  return null;
}

export function getPrivateR2DownloadRedirectUrl(
  objectKey: string,
  downloadFilename: string,
): string | null {
  const accountId =
    cleanEnv(process.env.THIR30_R2_ACCOUNT_ID) ||
    cleanEnv(process.env.CLOUDFLARE_ACCOUNT_ID);
  const accessKeyId =
    cleanEnv(process.env.THIR30_R2_ACCESS_KEY_ID) ||
    cleanEnv(process.env.R2_ACCESS_KEY_ID);
  const secretAccessKey =
    cleanEnv(process.env.THIR30_R2_SECRET_ACCESS_KEY) ||
    cleanEnv(process.env.R2_SECRET_ACCESS_KEY);
  const bucket =
    cleanEnv(process.env.THIR30_R2_PRIVATE_BUCKET) || "thir30-private-deliveries";
  if (!accountId || !accessKeyId || !secretAccessKey) return null;

  return createPrivateR2PresignedUrl({
    accountId,
    accessKeyId,
    secretAccessKey,
    bucket,
    objectKey,
    downloadFilename,
    expiresSeconds: 120,
  });
}

export function hasPrivateThir30WorkbookConfigured(): boolean {
  const localPdf = path.join(
    process.cwd(),
    "private-assets",
    "thir30",
    "THIR30_Workbook.pdf",
  );
  const releasePdf = path.join(
    process.cwd(),
    "release",
    "THIR30_Workbook.pdf",
  );
  const hasR2 = Boolean(
    (cleanEnv(process.env.THIR30_R2_ACCOUNT_ID) || cleanEnv(process.env.CLOUDFLARE_ACCOUNT_ID)) &&
      (cleanEnv(process.env.THIR30_R2_ACCESS_KEY_ID) || cleanEnv(process.env.R2_ACCESS_KEY_ID)) &&
      (cleanEnv(process.env.THIR30_R2_SECRET_ACCESS_KEY) || cleanEnv(process.env.R2_SECRET_ACCESS_KEY)),
  );
  return existsSync(localPdf) || existsSync(releasePdf) || hasR2;
}
