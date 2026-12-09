import { NextResponse } from "next/server";
import {
  getOneEightyServerConfig,
  recordVerifiedWebhookSession,
  verifyOneEightyWebhookSignature,
} from "@/lib/thir30/pay";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const { webhookSecret } = getOneEightyServerConfig();
  if (!webhookSecret) {
    return NextResponse.json(
      { ok: false, error: "Webhook verification secret is not configured." },
      { status: 503 },
    );
  }

  const rawBody = await request.text();
  const signature = request.headers.get("x-180-signature");

  if (!verifyOneEightyWebhookSignature(rawBody, signature, webhookSecret)) {
    return NextResponse.json({ ok: false, error: "Invalid webhook signature." }, { status: 401 });
  }

  let event: {
    type?: string;
    event?: string;
    sessionId?: string;
    data?: { sessionId?: string; id?: string; status?: string };
  };
  try {
    event = JSON.parse(rawBody) as typeof event;
  } catch {
    return NextResponse.json({ ok: false, error: "Malformed JSON webhook body." }, { status: 400 });
  }

  const sessionId = event.sessionId ?? event.data?.sessionId ?? event.data?.id ?? "";
  const status = (event.data?.status ?? event.type ?? event.event ?? "").toUpperCase();

  if (
    sessionId &&
    (status.includes("PAID") ||
      status.includes("SUCCEEDED") ||
      status.includes("COMPLETED") ||
      status.includes("CAPTURED"))
  ) {
    recordVerifiedWebhookSession(sessionId, "PAID");
  }

  return NextResponse.json({ ok: true, received: true }, { status: 200 });
}
