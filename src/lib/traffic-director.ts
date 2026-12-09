import "server-only";

export interface TrafficDirectorField {
  id: string;
  label: string;
  type: string;
  required: boolean;
  mapping: string | null;
}

export interface LeadSubmissionInput {
  fullName: string;
  email: string;
  phone?: string;
  subjectReason: string;
  subjectLabel: string;
  message: string;
  pageSource?: string;
  fbclid?: string;
}

export interface LeadSyncResult {
  synced: boolean;
  status: number;
  submissionId?: string;
  upstreamPhoneRequired?: boolean;
  message: string;
}

export function mapValuesToFormFields(
  fields: readonly TrafficDirectorField[],
  input: LeadSubmissionInput,
): {
  values: Record<string, string>;
  missingRequiredPhone: boolean;
} {
  const values: Record<string, string> = {};
  let missingRequiredPhone = false;

  const cleanPhone = (input.phone ?? "").trim();
  const formattedNote = `[Topic: ${input.subjectLabel}]\n${input.message.trim()}${
    input.pageSource ? `\n\nSource: ${input.pageSource}` : ""
  }${input.fbclid ? `\nfbclid: ${input.fbclid}` : ""}`;

  for (const field of fields) {
    const mapping = (field.mapping ?? "").toLowerCase();
    const label = field.label.toLowerCase();
    const type = field.type.toUpperCase();

    if (mapping === "name" || label.includes("full name")) {
      values[field.id] = input.fullName.trim();
      continue;
    }

    if (mapping === "email" || type === "EMAIL") {
      values[field.id] = input.email.trim();
      continue;
    }

    if (mapping === "phone" || type === "PHONE") {
      if (cleanPhone.length > 0) {
        values[field.id] = cleanPhone;
      } else if (field.required) {
        missingRequiredPhone = true;
      }
      continue;
    }

    if (mapping === "company" || label.includes("company")) {
      values[field.id] = "THIR30 Debt Plan Reader";
      continue;
    }

    if (type === "TEXTAREA" || label.includes("inquiry") || label.includes("detail") || label.includes("message")) {
      values[field.id] = formattedNote;
    }
  }

  return { values, missingRequiredPhone };
}

/**
 * Server-side submission proxy for the THIR30 180 Traffic Director form pipeline (ftdvvb9zh4).
 * Never exposes TD_FORM_API_KEY in client code.
 */
export async function submitToTrafficDirector(
  input: LeadSubmissionInput,
  deps?: {
    fetchImpl?: typeof fetch;
    baseUrl?: string;
    slug?: string;
  },
): Promise<LeadSyncResult> {
  const fetchFn = deps?.fetchImpl ?? fetch;
  const cleanEnv = (v: string | undefined) => (v ?? "").replace(/^\uFEFF/, "").trim();
  const baseUrl = (
    cleanEnv(deps?.baseUrl) ||
    cleanEnv(process.env.TD_FORM_API_BASE_URL) ||
    "https://api.180trafficdirector.pro"
  ).replace(/\/+$/, "");
  const slug = cleanEnv(deps?.slug) || cleanEnv(process.env.TD_FORM_SLUG);
  const apiKey = cleanEnv(process.env.TD_FORM_API_KEY);

  if (!slug) {
    return {
      synced: false,
      status: 503,
      message: "Lead CRM form slug (TD_FORM_SLUG) is not configured in environment.",
    };
  }

  try {
    const schemaRes = await fetchFn(
      `${baseUrl}/api/public/forms/${encodeURIComponent(slug)}`,
      {
        method: "GET",
        headers: apiKey ? { "X-API-Key": apiKey } : undefined,
        cache: "no-store",
      },
    );

    if (!schemaRes.ok) {
      return {
        synced: false,
        status: 502,
        message: "Unable to load form schema from 180 Traffic Director.",
      };
    }

    const schemaJson = (await schemaRes.json()) as {
      data?: { form?: { fields?: TrafficDirectorField[] } };
    };
    const fields = schemaJson.data?.form?.fields ?? [];

    const { values, missingRequiredPhone } = mapValuesToFormFields(fields, input);
    if (missingRequiredPhone) {
      return {
        synced: false,
        status: 422,
        upstreamPhoneRequired: true,
        message: "Phone Number is required on this lead form.",
      };
    }

    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (apiKey) headers["X-API-Key"] = apiKey;

    const submitRes = await fetchFn(
      `${baseUrl}/api/public/forms/${encodeURIComponent(slug)}/submit`,
      {
        method: "POST",
        headers,
        body: JSON.stringify({
          values,
          referrer: input.pageSource || undefined,
          fbclid: input.fbclid || undefined,
        }),
        cache: "no-store",
      },
    );

    if (!submitRes.ok) {
      return {
        synced: false,
        status: submitRes.status,
        message: "180 Traffic Director declined the background lead submission.",
      };
    }

    const submitJson = (await submitRes.json().catch(() => ({}))) as {
      data?: { id?: string; submissionId?: string };
    };

    return {
      synced: true,
      status: 201,
      submissionId: submitJson.data?.submissionId ?? submitJson.data?.id ?? undefined,
      message: "Lead logged cleanly in 180 Traffic Director.",
    };
  } catch {
    return {
      synced: false,
      status: 502,
      message: "Lead CRM service is temporarily unreachable.",
    };
  }
}
