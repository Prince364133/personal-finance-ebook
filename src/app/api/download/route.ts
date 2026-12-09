import { NextResponse } from "next/server";
import { verifyThir30PaymentSession } from "@/lib/thir30/pay";
import {
  getPrivateR2DownloadRedirectUrl,
  readPrivateThir30Asset,
} from "@/lib/thir30/private-storage";

export const dynamic = "force-dynamic";

/**
 * Strict payment-gated file download endpoint unlocked ONLY after settled 180 Pay confirmation.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const sessionId = (searchParams.get("session_id") ?? "").trim();
  const asset = searchParams.get("asset") === "xlsx" ? "xlsx" : "pdf";

  const verification = await verifyThir30PaymentSession(sessionId);
  if (!verification.verified) {
    return NextResponse.json(
      { ok: false, error: verification.reason },
      { status: verification.status },
    );
  }

  const objectKey =
    asset === "xlsx" ? "THIR30_Companion_Calculators.xlsx" : "THIR30_Workbook.pdf";
  const downloadFilename =
    asset === "xlsx"
      ? "THIR30-Companion-Calculators.xlsx"
      : "THIR30-Break-The-Debt-Cycle.pdf";
  const contentType =
    asset === "xlsx"
      ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      : "application/pdf";

  const fileBuf = await readPrivateThir30Asset(objectKey, downloadFilename);
  if (fileBuf) {
    return new NextResponse(new Uint8Array(fileBuf), {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(fileBuf.byteLength),
        "Content-Disposition": `attachment; filename="${downloadFilename}"`,
        "Cache-Control": "private, no-store, no-cache, must-revalidate",
        "X-Robots-Tag": "noindex",
      },
    });
  }

  const presignedUrl = getPrivateR2DownloadRedirectUrl(objectKey, downloadFilename);
  if (presignedUrl) {
    return NextResponse.redirect(presignedUrl, {
      status: 302,
      headers: { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" },
    });
  }

  return NextResponse.json({ ok: false, error: "Private workbook file not found." }, { status: 404 });
}
