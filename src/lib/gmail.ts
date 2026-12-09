import { siteConfig } from "@/config/site";
import { getInquiryReasonLabel, type ContactFormValues } from "@/lib/validation";

const SAFE_MAILTO_URL_MAX = 1800;

export function formatContactSubject(subjectLabel: string, fullName?: string): string {
  const label = getInquiryReasonLabel(subjectLabel) || subjectLabel;
  return fullName ? `[${siteConfig.brandName}] ${label} — ${fullName}` : `[${siteConfig.brandName}] ${label}`;
}

export function formatContactDraftBody(values: {
  fullName: string;
  email: string;
  phone?: string;
  subjectLabel: string;
  message: string;
  pageSource?: string;
}): string {
  return [
    `Name: ${values.fullName.trim()}`,
    `Email: ${values.email.trim()}`,
    values.phone?.trim() ? `Phone: ${values.phone.trim()}` : null,
    `Topic: ${values.subjectLabel}`,
    values.pageSource ? `Source: ${values.pageSource}` : null,
    "",
    values.message.trim(),
  ]
    .filter(Boolean)
    .join("\n");
}

export function buildGmailComposeUrl(params: {
  to: string;
  subject: string;
  body: string;
}): { url: string; truncated: boolean } {
  const query = new URLSearchParams({
    view: "cm",
    fs: "1",
    to: params.to.trim(),
    su: params.subject,
    body: params.body,
  });
  const url = `https://mail.google.com/mail/?${query.toString()}`;
  return {
    url: url.length > SAFE_MAILTO_URL_MAX ? url.slice(0, SAFE_MAILTO_URL_MAX) : url,
    truncated: url.length > SAFE_MAILTO_URL_MAX,
  };
}

export function buildMailtoUrl(params: {
  to: string;
  subject: string;
  body: string;
}): string {
  const q = new URLSearchParams({
    subject: params.subject,
    body: params.body,
  });
  return `mailto:${encodeURIComponent(params.to.trim())}?${q.toString().replace(/\+/g, "%20")}`;
}
