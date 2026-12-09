import { NextResponse } from "next/server";
import { THIR30_OFFER } from "@/config/site";
import { verifyThir30PaymentSession } from "@/lib/thir30/pay";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const sessionId = searchParams.get("session_id") ?? "";

  const resolution = await verifyThir30PaymentSession(sessionId);
  if (!resolution.verified) {
    return NextResponse.json(
      { verified: false, error: resolution.reason },
      { status: resolution.status },
    );
  }

  const encodedSession = encodeURIComponent(resolution.orderId);
  return NextResponse.json(
    {
      verified: true,
      orderId: resolution.orderId,
      pdfDownloadUrl: `/api/download?session_id=${encodedSession}&asset=pdf`,
      xlsxDownloadUrl: `/api/download?session_id=${encodedSession}&asset=xlsx`,
      readerUrl: `/reader?session_id=${encodedSession}`,
      productTitle: THIR30_OFFER.name,
    },
    { status: 200 },
  );
}
