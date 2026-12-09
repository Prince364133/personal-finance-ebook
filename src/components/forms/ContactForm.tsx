"use client";

import { useState, type FormEvent } from "react";
import { Check, Copy, ExternalLink, Mail, Send } from "lucide-react";
import { siteConfig } from "@/config/site";
import {
  buildGmailComposeUrl,
  buildMailtoUrl,
  formatContactDraftBody,
  formatContactSubject,
} from "@/lib/gmail";
import {
  INQUIRY_REASON_OPTIONS,
  validateContactForm,
  type ContactFieldErrorMap,
  type ContactFormValues,
  type InquiryReasonId,
} from "@/lib/validation";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/FormControls";

export interface ContactFormProps {
  defaultReason?: InquiryReasonId;
  pageSource?: string;
  supportEmail?: string | null;
}

interface SubmissionOutcome {
  gmailUrl: string;
  mailtoUrl: string;
  fullCopyText: string;
  popupBlocked: boolean;
  truncatedUrl: boolean;
  crmStatusMessage: string | null;
  crmSynced: boolean;
}

export function ContactForm({
  defaultReason = "launch-updates",
  pageSource = "/contact",
  supportEmail = siteConfig.supportEmail,
}: ContactFormProps) {
  const [values, setValues] = useState<ContactFormValues>({
    fullName: "",
    email: "",
    phone: "",
    subjectReason: defaultReason,
    message: "",
  });
  const [syncToCrm, setSyncToCrm] = useState(true);
  const [errors, setErrors] = useState<ContactFieldErrorMap>({});
  const [formNotice, setFormNotice] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [outcome, setOutcome] = useState<SubmissionOutcome | null>(null);
  const [copied, setCopied] = useState(false);
  const [missingEmailDraftText, setMissingEmailDraftText] = useState<string | null>(
    null,
  );

  const hasSupportEmail = Boolean(supportEmail && supportEmail.trim().length > 0);

  function updateField<K extends keyof ContactFormValues>(
    field: K,
    value: ContactFormValues[K],
  ) {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  }

  function handleBlur(field: keyof ContactFormValues) {
    const result = validateContactForm(values);
    if (result.errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: result.errors[field] }));
    } else if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  }

  async function handleCopy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      setCopied(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormNotice(null);
    setCopied(false);

    const validation = validateContactForm(values);
    if (!validation.valid) {
      setErrors(validation.errors);
      const errorCount = Object.keys(validation.errors).length;
      setFormNotice(
        `Please fix ${errorCount} highlighted ${errorCount === 1 ? "field" : "fields"} below before submitting.`,
      );

      const fieldOrder: Array<{
        key: keyof ContactFormValues;
        elementId: string;
      }> = [
        { key: "fullName", elementId: "contact-full-name" },
        { key: "email", elementId: "contact-email" },
        { key: "phone", elementId: "contact-phone" },
        { key: "subjectReason", elementId: "contact-reason" },
        { key: "message", elementId: "contact-message" },
      ];

      const firstInvalid = fieldOrder.find((item) => validation.errors[item.key]);
      if (firstInvalid) {
        document.getElementById(firstInvalid.elementId)?.focus();
      }
      return;
    }

    const { fullName, email, phone, subjectReason, subjectLabel, message } =
      validation.normalized;

    const draftSubject = formatContactSubject(subjectLabel, fullName);
    const draftBody = formatContactDraftBody({
      fullName,
      email,
      phone,
      subjectLabel,
      message,
      pageSource,
    });
    const fullCopyText = `To: ${supportEmail ?? "[Pending owner support email]"}\nSubject: ${draftSubject}\n\n${draftBody}`;

    // Trigger Gmail Compose synchronously inside the user submit gesture so browsers do not suppress the popup.
    let gmailUrl = "";
    let mailtoUrl = "";
    let popupBlocked = false;
    let truncatedUrl = false;

    if (hasSupportEmail && supportEmail) {
      const builtGmail = buildGmailComposeUrl({
        to: supportEmail,
        subject: draftSubject,
        body: draftBody,
      });
      gmailUrl = builtGmail.url;
      truncatedUrl = builtGmail.truncated;
      mailtoUrl = buildMailtoUrl({
        to: supportEmail,
        subject: draftSubject,
        body: draftBody,
      });

      const win = window.open(gmailUrl, "_blank", "noopener,noreferrer");
      popupBlocked = !win || win.closed;
    }

    setIsSubmitting(true);
    let crmSynced = false;
    let crmStatusMessage: string | null = null;

    if (syncToCrm) {
      try {
        const res = await fetch("/api/leads", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fullName,
            email,
            phone,
            subjectReason,
            message,
            pageSource,
          }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          leadSynced?: boolean;
          message?: string;
        };
        crmSynced = Boolean(data.leadSynced);
        crmStatusMessage = data.message ?? null;
      } catch {
        crmSynced = false;
        crmStatusMessage =
          "Could not reach background support desk; please send via Gmail or copy your message below.";
      }
    }

    setIsSubmitting(false);

    if (!hasSupportEmail) {
      setMissingEmailDraftText(fullCopyText);
      setOutcome(null);
      setFormNotice(
        crmStatusMessage ??
          "Your inquiry text was validated cleanly. Gmail auto-open activates once the owner confirms NEXT_PUBLIC_SUPPORT_EMAIL.",
      );
      return;
    }

    setOutcome({
      gmailUrl,
      mailtoUrl,
      fullCopyText,
      popupBlocked,
      truncatedUrl,
      crmStatusMessage,
      crmSynced,
    });
  }

  return (
    <div className="space-y-6">
      {!hasSupportEmail ? (
        <Alert
          tone="warning"
          title="Developer / Pre-Launch Notice ([MISSING_OWNER_INPUT])"
        >
          Customer support email (<code>NEXT_PUBLIC_SUPPORT_EMAIL</code>) is
          currently unset. Never guess a support inbox—once configured, submitting
          will automatically launch a prefilled Gmail Web Compose draft.
        </Alert>
      ) : null}

      <form
        noValidate
        onSubmit={handleSubmit}
        className="space-y-5 rounded-[var(--radius-xl)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-6 shadow-[var(--shadow-card)] sm:p-8"
      >
        <div role="status" aria-live="polite" className="sr-only">
          {formNotice ?? ""}
        </div>

        {formNotice && Object.keys(errors).length > 0 ? (
          <Alert tone="error" title="Please review your entry" role="alert">
            {formNotice}
          </Alert>
        ) : null}

        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            id="contact-full-name"
            name="fullName"
            label="Full Name"
            placeholder="Alex Morgan"
            autoComplete="name"
            enterKeyHint="next"
            required
            value={values.fullName}
            error={errors.fullName}
            onChange={(e) => updateField("fullName", e.target.value)}
            onBlur={() => handleBlur("fullName")}
          />

          <Input
            id="contact-email"
            name="email"
            type="email"
            inputMode="email"
            label="Email Address"
            placeholder="alex@example.com"
            autoComplete="email"
            enterKeyHint="next"
            required
            value={values.email}
            error={errors.email}
            onChange={(e) => updateField("email", e.target.value)}
            onBlur={() => handleBlur("email")}
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            id="contact-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            label="Phone Number (Optional)"
            hint="Optional — include if requesting phone-assisted CRM lead follow-up."
            placeholder="+1 555 234 5678"
            autoComplete="tel"
            enterKeyHint="next"
            value={values.phone}
            error={errors.phone}
            onChange={(e) => updateField("phone", e.target.value)}
            onBlur={() => handleBlur("phone")}
          />

          <Select
            id="contact-reason"
            name="subjectReason"
            label="Inquiry Reason"
            required
            value={values.subjectReason}
            error={errors.subjectReason}
            options={INQUIRY_REASON_OPTIONS}
            placeholderOption="Choose a topic…"
            onChange={(e) =>
              updateField(
                "subjectReason",
                e.target.value as InquiryReasonId | "",
              )
            }
            onBlur={() => handleBlur("subjectReason")}
          />
        </div>

        <Textarea
          id="contact-message"
          name="message"
          label="Your Message"
          hint="Minimum 10 characters. Do not include credit card or password details."
          placeholder="Tell us which reading format, launch update, or author licensing topic you need help with…"
          required
          value={values.message}
          error={errors.message}
          onChange={(e) => updateField("message", e.target.value)}
          onBlur={() => handleBlur("message")}
        />

        <label className="flex min-h-[44px] cursor-pointer items-start gap-3 rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)]/70 p-3.5 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
          <input
            type="checkbox"
            checked={syncToCrm}
            onChange={(e) => setSyncToCrm(e.target.checked)}
            className="mt-1 h-5 w-5 shrink-0 accent-[var(--color-brand-primary)]"
          />
          <span>
            Also log this inquiry to our 180 Traffic Director support desk so
            our team can follow up cleanly (in addition to preparing your Gmail
            draft).
          </span>
        </label>

        <div className="space-y-3 border-t border-[var(--color-border-subtle)] pt-4">
          <Button
            type="submit"
            size="lg"
            fullWidth
            disabled={isSubmitting}
            aria-busy={isSubmitting}
          >
            <Send aria-hidden="true" className="h-4 w-4" />
            <span>
              {isSubmitting
                ? "Preparing Draft…"
                : hasSupportEmail
                  ? "Open Prefilled Gmail Draft"
                  : "Validate & Prepare Message"}
            </span>
          </Button>
          <p className="text-center text-xs leading-relaxed text-[var(--color-ink-secondary)]">
            Submitting opens a prefilled draft inside Gmail—you must click{" "}
            <strong>Send</strong> inside Gmail to deliver your email.
          </p>
        </div>
      </form>

      {missingEmailDraftText ? (
        <Alert tone="info" title="Validated Message Draft (Copy Ready)">
          <p className="mb-3">{formNotice}</p>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => handleCopy(missingEmailDraftText)}
          >
            {copied ? (
              <Check aria-hidden="true" className="h-4 w-4" />
            ) : (
              <Copy aria-hidden="true" className="h-4 w-4" />
            )}
            <span>
              {copied ? "Copied to Clipboard!" : "Copy Message to Clipboard"}
            </span>
          </Button>
        </Alert>
      ) : null}

      {outcome ? (
        <section
          aria-label="Gmail compose confirmation and fallback options"
          className="space-y-4 rounded-[var(--radius-xl)] border border-[var(--color-border-control)]/40 bg-[var(--color-surface-card)] p-6 shadow-[var(--shadow-card)]"
        >
          <Alert
            tone={outcome.popupBlocked ? "warning" : "success"}
            title={
              outcome.popupBlocked
                ? "Gmail popup was blocked by your browser"
                : "Prefilled Gmail draft opened"
            }
          >
            {outcome.popupBlocked ? (
              <p>
                Your browser prevented automatically opening a new tab. Use any
                direct link below to send or copy your message without losing a
                single word.
              </p>
            ) : (
              <p>
                Your prefilled draft has been opened in Gmail. Please review
                your message and click <strong>Send</strong> inside Gmail to
                deliver it.
              </p>
            )}
            {outcome.truncatedUrl ? (
              <p className="mt-2 text-xs font-medium">
                Note: Long messages are gently shortened inside URL links—use{" "}
                <strong>Copy Message to Clipboard</strong> below to grab the
                complete text.
              </p>
            ) : null}
          </Alert>

          {outcome.crmStatusMessage ? (
            <p className="text-xs font-medium text-[var(--color-ink-secondary)]">
              Support desk status: {outcome.crmStatusMessage}
            </p>
          ) : null}

          <div className="grid gap-3 sm:grid-cols-3">
            <a
              href={outcome.gmailUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[var(--radius-md)] bg-[var(--color-brand-primary)] px-4 py-2.5 text-sm font-medium text-[var(--color-ink-inverse)] hover:bg-[var(--color-brand-primary-hover)]"
            >
              <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>Open in Gmail</span>
            </a>

            <a
              href={outcome.mailtoUrl}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-border-control)] bg-[var(--color-surface-card)] px-4 py-2.5 text-sm font-medium text-[var(--color-ink-primary)] hover:bg-[var(--color-bg-subtle)]"
            >
              <Mail aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>Open Default Email App</span>
            </a>

            <Button
              variant="secondary"
              onClick={() => handleCopy(outcome.fullCopyText)}
            >
              {copied ? (
                <Check aria-hidden="true" className="h-4 w-4 shrink-0" />
              ) : (
                <Copy aria-hidden="true" className="h-4 w-4 shrink-0" />
              )}
              <span>
                {copied ? "Copied!" : "Copy Message to Clipboard"}
              </span>
            </Button>
          </div>
        </section>
      ) : null}
    </div>
  );
}
