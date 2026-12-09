"use client";

import { useEffect, useId, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Lock, ShoppingBag } from "lucide-react";
import { siteConfig, THIR30_OFFER } from "@/config/site";
import { trackMetaEvent } from "@/lib/meta-pixel";
import {
  validateCheckoutIntake,
  type CheckoutIntakeErrorMap,
  type CheckoutIntakeValues,
} from "@/lib/validation";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/FormControls";

const ONE_EIGHTY_SDK_URL = "https://pay.vaishora.com/sdk/v1/180-core-sdk.min.js";

interface OneEightyCheckoutOptions {
  sessionId?: string;
  clientId?: string;
  amount: number;
  currency: string;
  title: string;
  description?: string;
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  returnUrl?: string;
  metadata?: Record<string, string | number | boolean>;
  uxMode?: "bottom_sheet" | "redirect";
  environment?: "production" | "development";
  onSuccess?: (res?: { transactionId?: string; sessionId?: string }) => void;
  onCancel?: () => void;
  onError?: (err?: unknown) => void;
}

declare global {
  interface Window {
    OneEighty?: {
      pay?: { checkout?: (opts: OneEightyCheckoutOptions) => Promise<unknown> | void };
    };
    OneEightyPay?: {
      checkout?: (opts: OneEightyCheckoutOptions) => Promise<unknown> | void;
      openBottomSheet?: (opts: OneEightyCheckoutOptions) => Promise<unknown> | void;
    };
  }
}

function getOneEightyCheckoutLauncher() {
  if (typeof window === "undefined") return null;
  if (typeof window.OneEighty?.pay?.checkout === "function") {
    return window.OneEighty.pay.checkout.bind(window.OneEighty.pay);
  }
  if (typeof window.OneEightyPay?.openBottomSheet === "function") {
    return window.OneEightyPay.openBottomSheet.bind(window.OneEightyPay);
  }
  if (typeof window.OneEightyPay?.checkout === "function") {
    return window.OneEightyPay.checkout.bind(window.OneEightyPay);
  }
  return null;
}

async function ensureOneEightySdkLauncher() {
  if (typeof window === "undefined") return null;
  const existing = getOneEightyCheckoutLauncher();
  if (existing) return existing;
  if (typeof navigator !== "undefined" && navigator.userAgent.toLowerCase().includes("jsdom")) {
    return null;
  }

  return new Promise<ReturnType<typeof getOneEightyCheckoutLauncher>>((resolve) => {
    const start = Date.now();
    let scriptEl = document.querySelector<HTMLScriptElement>('script[src*="180-core-sdk"]');
    if (!scriptEl) {
      scriptEl = document.createElement("script");
      scriptEl.src = ONE_EIGHTY_SDK_URL;
      scriptEl.async = true;
      document.head.appendChild(scriptEl);
    }
    const poll = window.setInterval(() => {
      const launcher = getOneEightyCheckoutLauncher();
      if (launcher) {
        window.clearInterval(poll);
        resolve(launcher);
      } else if (Date.now() - start >= 4000) {
        window.clearInterval(poll);
        resolve(null);
      }
    }, 80);
    scriptEl.addEventListener(
      "error",
      () => {
        window.clearInterval(poll);
        resolve(null);
      },
      { once: true },
    );
  });
}

export function CheckoutIntakeForm({
  onBeforeLaunchPayment,
}: {
  onBeforeLaunchPayment?: () => void;
}) {
  const fieldIdPrefix = useId();
  const router = useRouter();
  const [values, setValues] = useState<CheckoutIntakeValues>({
    fullName: "",
    phone: "",
    email: "",
    preferredLanguage: "English",
  });
  const [errors, setErrors] = useState<CheckoutIntakeErrorMap>({});
  const [formErrorBanner, setFormErrorBanner] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    void ensureOneEightySdkLauncher();
  }, []);

  function updateField<K extends keyof CheckoutIntakeValues>(
    field: K,
    value: CheckoutIntakeValues[K],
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

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormErrorBanner(null);

    const validation = validateCheckoutIntake(values);
    if (!validation.valid) {
      setErrors(validation.errors);
      setFormErrorBanner("Please fill in your name, mobile number, and email cleanly.");
      return;
    }

    const { fullName, phone, email } = validation.normalized;
    const returnUrl = `${window.location.origin}/thank-you`;
    const urlParams = new URLSearchParams(window.location.search);
    const fbclid = urlParams.get("fbclid") || undefined;

    trackMetaEvent("Lead", {
      content_name: THIR30_OFFER.name,
      value: THIR30_OFFER.priceInr,
      currency: THIR30_OFFER.currency,
    });

    // Non-blocking Lead sync into 180 Traffic Director (ftdvvb9zh4)
    void fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      body: JSON.stringify({
        fullName,
        phone,
        email,
        subjectReason: "launch-updates",
        message: `THIR30 checkout initiated (₹${THIR30_OFFER.priceInr}).`,
        pageSource: window.location.pathname,
        fbclid,
      }),
    }).catch(() => {});

    setIsSubmitting(true);
    try {
      const sessionRes = await fetch("/api/checkout/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: fullName,
          customerPhone: phone,
          customerEmail: email,
          returnUrl,
        }),
      });
      const sessionJson = (await sessionRes.json().catch(() => ({}))) as {
        ok?: boolean;
        sessionId?: string;
        checkoutUrl?: string;
        error?: string;
      };

      if (sessionRes.ok && sessionJson.sessionId) {
        const launcher =
          getOneEightyCheckoutLauncher() ?? (await ensureOneEightySdkLauncher());
        if (launcher) {
          trackMetaEvent("AddPaymentInfo", {
            content_name: THIR30_OFFER.name,
            content_ids: [THIR30_OFFER.id],
            content_type: "product",
            value: THIR30_OFFER.priceInr,
            currency: THIR30_OFFER.currency,
          });
          onBeforeLaunchPayment?.();
          const fallbackTarget = `/thank-you?session_id=${encodeURIComponent(sessionJson.sessionId)}`;
          void Promise.resolve(
            launcher({
              sessionId: sessionJson.sessionId,
              clientId: siteConfig.oneEightyClientId || undefined,
              amount: THIR30_OFFER.priceInr,
              currency: THIR30_OFFER.currency,
              title: THIR30_OFFER.name,
              description: THIR30_OFFER.subtitle,
              customerName: fullName,
              customerPhone: phone,
              customerEmail: email,
              returnUrl,
              metadata: { tierId: THIR30_OFFER.id },
              uxMode: "bottom_sheet",
              environment: "production",
              onSuccess: (res) => {
                const rec = res as Record<string, unknown> | undefined;
                const nested = rec?.data as Record<string, unknown> | undefined;
                const sid =
                  rec?.sessionId ??
                  rec?.session_id ??
                  nested?.sessionId ??
                  nested?.id ??
                  sessionJson.sessionId;
                router.push(
                  typeof sid === "string" && sid.trim()
                    ? `/thank-you?session_id=${encodeURIComponent(sid.trim())}`
                    : fallbackTarget,
                );
              },
              onError: () =>
                setFormErrorBanner("Payment could not be completed. Please try again."),
            }),
          ).catch(() =>
            setFormErrorBanner("Payment window closed unexpectedly. Please try again."),
          );
          return;
        }

        const hostedUrl =
          sessionJson.checkoutUrl ??
          `https://pay.vaishora.com/checkout/${encodeURIComponent(sessionJson.sessionId)}?returnUrl=${encodeURIComponent(returnUrl)}`;
        onBeforeLaunchPayment?.();
        window.location.assign(hostedUrl);
        return;
      }

      setFormErrorBanner(
        sessionJson.error ?? "Unable to start 180 Pay checkout right now.",
      );
    } catch {
      setFormErrorBanner("Unable to reach the payment endpoint right now.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="w-full space-y-3.5">
      {formErrorBanner ? (
        <Alert tone="error" title="Please check your details" role="alert">
          {formErrorBanner}
        </Alert>
      ) : null}

      <Input
        id={`${fieldIdPrefix}-name`}
        name="fullName"
        label="Full Name"
        placeholder="Your full name"
        autoComplete="name"
        required
        value={values.fullName}
        error={errors.fullName}
        onChange={(e) => updateField("fullName", e.target.value)}
      />

      <Input
        id={`${fieldIdPrefix}-phone`}
        name="phone"
        type="tel"
        inputMode="tel"
        label="Mobile / WhatsApp Number"
        placeholder="+91 98765 43210"
        autoComplete="tel"
        required
        value={values.phone}
        error={errors.phone}
        onChange={(e) => updateField("phone", e.target.value)}
      />

      <Input
        id={`${fieldIdPrefix}-email`}
        name="email"
        type="email"
        inputMode="email"
        label="Email Address"
        placeholder="you@example.com"
        autoComplete="email"
        required
        value={values.email}
        error={errors.email}
        onChange={(e) => updateField("email", e.target.value)}
      />

      <Button type="submit" size="lg" fullWidth disabled={isSubmitting} aria-busy={isSubmitting}>
        <ShoppingBag aria-hidden="true" className="h-4 w-4" />
        <span>
          {isSubmitting
            ? "Connecting 180 Pay…"
            : `Pay ₹${THIR30_OFFER.priceInr} & Unlock Download`}
        </span>
      </Button>

      <p className="flex items-center justify-center gap-1.5 text-center text-xs text-[var(--color-ink-secondary)]">
        <Lock className="h-3.5 w-3.5 text-[var(--color-brand-primary)]" />
        <span>Secured by 180 Pay · Auto-redirects directly to Thank-You Download Page</span>
      </p>
    </form>
  );
}
