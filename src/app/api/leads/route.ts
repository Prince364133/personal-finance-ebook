import { NextResponse } from "next/server";
import { submitToTrafficDirector } from "@/lib/traffic-director";
import { validateContactForm, type ContactFormValues, type InquiryReasonId } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON request body." }, { status: 400 });
  }

  const body = (rawBody ?? {}) as Partial<ContactFormValues> & {
    pageSource?: string;
    fbclid?: string;
  };

  const validation = validateContactForm({
    fullName: String(body.fullName ?? ""),
    email: String(body.email ?? ""),
    phone: String(body.phone ?? ""),
    subjectReason: (body.subjectReason ?? "") as InquiryReasonId | "",
    message: String(body.message ?? ""),
  });

  if (!validation.valid) {
    return NextResponse.json(
      { ok: false, errors: validation.errors, error: "Please correct the highlighted fields." },
      { status: 400 },
    );
  }

  const syncResult = await submitToTrafficDirector({
    ...validation.normalized,
    pageSource: typeof body.pageSource === "string" ? body.pageSource : undefined,
    fbclid: typeof body.fbclid === "string" ? body.fbclid : undefined,
  });

  return NextResponse.json(
    {
      ok: true,
      leadSynced: syncResult.synced,
      submissionId: syncResult.submissionId ?? null,
      upstreamPhoneRequired: syncResult.upstreamPhoneRequired ?? false,
      message: syncResult.message,
    },
    { status: syncResult.synced ? 201 : 200 },
  );
}
