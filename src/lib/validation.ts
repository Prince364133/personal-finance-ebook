export type InquiryReasonId =
  | "reader-formats"
  | "launch-updates"
  | "author-licensing"
  | "copyright-notice"
  | "general";

export interface InquiryReasonOption {
  value: InquiryReasonId;
  label: string;
}

export const INQUIRY_REASON_OPTIONS: readonly InquiryReasonOption[] = [
  { value: "launch-updates", label: "Order & Instant Download Support" },
  { value: "reader-formats", label: "Interactive Swipe Reader & 5-Tab Excel Pack" },
  { value: "author-licensing", label: "Bulk / Workplace Financial Literacy Orders" },
  { value: "copyright-notice", label: "Copyright / Workbook Attribution Inquiry" },
  { value: "general", label: "General THIR30 Question" },
] as const;

export interface ContactFormValues {
  fullName: string;
  email: string;
  phone: string;
  subjectReason: InquiryReasonId | "";
  message: string;
}

export type ContactFieldErrorMap = Partial<Record<keyof ContactFormValues, string>>;

export interface ContactValidationResult {
  valid: boolean;
  errors: ContactFieldErrorMap;
  normalized: {
    fullName: string;
    email: string;
    phone: string;
    subjectReason: InquiryReasonId | "";
    subjectLabel: string;
    message: string;
  };
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_ALLOWED_CHARS = /^[+\d()\s.-]+$/;
const VALID_REASONS = new Set<string>(
  INQUIRY_REASON_OPTIONS.map((option) => option.value),
);

export function getInquiryReasonLabel(reason: string): string {
  return (
    INQUIRY_REASON_OPTIONS.find((item) => item.value === reason)?.label ??
    "General Library Question"
  );
}

/**
 * Validates contact / launch-update form values cleanly with specific actionable error messages.
 */
export function validateContactForm(
  values: ContactFormValues,
): ContactValidationResult {
  const fullName = values.fullName.trim();
  const email = values.email.trim();
  const phone = values.phone.trim();
  const subjectReason = values.subjectReason;
  const message = values.message.trim();

  const errors: ContactFieldErrorMap = {};

  if (fullName.length < 2) {
    errors.fullName = "Please enter your full name (at least 2 characters).";
  } else if (fullName.length > 100) {
    errors.fullName = "Full name must be 100 characters or fewer.";
  }

  if (email.length === 0) {
    errors.email = "Please enter your email address so we can reply.";
  } else if (!EMAIL_PATTERN.test(email) || email.length > 254) {
    errors.email =
      "Please enter a valid email address (e.g. name@example.com).";
  }

  if (phone.length > 0) {
    const digitCount = phone.replace(/\D/g, "").length;
    if (!PHONE_ALLOWED_CHARS.test(phone) || digitCount < 7 || digitCount > 15) {
      errors.phone =
        "Enter 7 to 15 digits (digits, +, spaces, hyphens, or parentheses only), or leave blank.";
    }
  }

  if (!subjectReason || !VALID_REASONS.has(subjectReason)) {
    errors.subjectReason = "Please choose the topic that best matches your inquiry.";
  }

  if (message.length < 10) {
    errors.message =
      "Please write at least 10 characters explaining how we can help.";
  } else if (message.length > 2500) {
    errors.message = "Message must be 2,500 characters or fewer.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    normalized: {
      fullName,
      email,
      phone,
      subjectReason,
      subjectLabel: getInquiryReasonLabel(subjectReason),
      message,
    },
  };
}

export interface CheckoutIntakeValues {
  fullName: string;
  phone: string;
  email: string;
  preferredLanguage: "English" | "Hindi";
}

export type CheckoutIntakeErrorMap = Partial<
  Record<keyof CheckoutIntakeValues, string>
>;

export function validateCheckoutIntake(values: CheckoutIntakeValues): {
  valid: boolean;
  errors: CheckoutIntakeErrorMap;
  normalized: CheckoutIntakeValues;
} {
  const fullName = values.fullName.trim();
  const phone = values.phone.trim();
  const email = values.email.trim();
  const preferredLanguage =
    values.preferredLanguage === "Hindi" ? "Hindi" : "English";

  const errors: CheckoutIntakeErrorMap = {};

  if (fullName.length < 2) {
    errors.fullName = "Please enter your full name (at least 2 characters).";
  } else if (fullName.length > 100) {
    errors.fullName = "Full name must be 100 characters or fewer.";
  }

  const digitCount = phone.replace(/\D/g, "").length;
  if (!phone) {
    errors.phone = "Please enter your mobile / WhatsApp phone number.";
  } else if (!PHONE_ALLOWED_CHARS.test(phone) || digitCount < 7 || digitCount > 15) {
    errors.phone =
      "Enter a valid 7 to 15 digit phone number (e.g. +91 98765 43210).";
  }

  if (!email) {
    errors.email =
      "Please enter your email address where ebooks will be delivered.";
  } else if (!EMAIL_PATTERN.test(email) || email.length > 254) {
    errors.email = "Please enter a valid email address (e.g. name@example.com).";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    normalized: {
      fullName,
      phone,
      email,
      preferredLanguage,
    },
  };
}
