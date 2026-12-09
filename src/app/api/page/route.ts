import { NextResponse } from "next/server";
import { THIR30_FREE_SAMPLE_MAX_PAGE, THIR30_TOTAL_PAGES } from "@/data/thir30-reader-index";
import { verifyThir30PaymentSession } from "@/lib/thir30/pay";
import { readPrivateThir30Asset, verifyReaderPreviewToken } from "@/lib/thir30/private-storage";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawPage = Number(searchParams.get("n") ?? "1");
  const pageNum = Number.isFinite(rawPage)
    ? Math.min(Math.max(1, Math.trunc(rawPage)), THIR30_TOTAL_PAGES)
    : 1;

  const sessionId = (searchParams.get("session_id") ?? "").trim();
  const accessToken = (searchParams.get("access") ?? "").trim();

  if (pageNum > THIR30_FREE_SAMPLE_MAX_PAGE) {
    const ownerGranted = accessToken ? verifyReaderPreviewToken(accessToken) : false;
    if (!ownerGranted) {
      const verification = await verifyThir30PaymentSession(sessionId);
      if (!verification.verified) {
        return NextResponse.json(
          { ok: false, error: "Full 93-page access requires verified purchase confirmation." },
          { status: 403 },
        );
      }
    }
  }

  const padded = String(pageNum).padStart(3, "0");
  const webp = await readPrivateThir30Asset(`pages/page-${padded}.webp`);
  if (!webp) {
    return NextResponse.json({ ok: false, error: "Page asset unavailable." }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(webp), {
    status: 200,
    headers: {
      "Content-Type": "image/webp",
      "Content-Length": String(webp.byteLength),
      "Cache-Control": "private, max-age=3600",
      "X-Robots-Tag": "noindex",
    },
  });
}
