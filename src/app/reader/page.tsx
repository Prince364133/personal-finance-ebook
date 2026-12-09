import type { Metadata } from "next";
import { verifyThir30PaymentSession } from "@/lib/thir30/pay";
import { verifyReaderPreviewToken } from "@/lib/thir30/private-storage";
import { buildPageMetadata } from "@/lib/seo";
import { Thir30FlipbookReader } from "@/components/thir30/Thir30FlipbookReader";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: "Interactive Page-Flip Ebook Reader & Built-In Tools",
  description:
    "Swipe or drag through THIR30: Break the Debt Cycle with 3D page turns, sound effects, and live slide-up Debt Calculators, 30-Day Progress Tracker, and RBI KFS Scripts.",
  path: "/reader",
  noIndex: true,
});

export default async function ReaderPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string; access?: string }>;
}) {
  const params = await searchParams;
  const sessionId = (params.session_id ?? "").trim();
  const accessToken = (params.access ?? "").trim();

  let mode: "verified_buyer" | "owner_preview" | "free_sample" = "free_sample";

  if (sessionId) {
    const res = await verifyThir30PaymentSession(sessionId);
    if (res.verified) mode = "verified_buyer";
  }

  if (mode === "free_sample" && accessToken && verifyReaderPreviewToken(accessToken)) {
    mode = "owner_preview";
  }

  return (
    <Thir30FlipbookReader
      mode={mode}
      sessionId={mode === "verified_buyer" ? sessionId : undefined}
      accessToken={mode === "owner_preview" ? accessToken : undefined}
    />
  );
}
