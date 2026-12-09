"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Lock,
  ShieldAlert,
  Volume2,
} from "lucide-react";
import { THIR30_OFFER } from "@/config/site";
import { trackMetaEvent, trackPurchaseOnce } from "@/lib/meta-pixel";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { useThir30CheckoutOptional } from "@/components/checkout/CheckoutProvider";

interface Thir30DeliveryState {
  verified: boolean;
  orderId?: string;
  pdfDownloadUrl?: string;
  xlsxDownloadUrl?: string;
  readerUrl?: string;
  productTitle?: string;
  error?: string;
}

export function ThankYouClient() {
  const checkout = useThir30CheckoutOptional();
  const searchParams = useSearchParams();
  const sessionId = (searchParams.get("session_id") ?? "").trim();
  const purchaseTrackedRef = useRef(false);

  const [state, setState] = useState<{
    loading: boolean;
    data: Thir30DeliveryState | null;
  }>({
    loading: Boolean(sessionId),
    data: sessionId
      ? null
      : {
          verified: false,
          error:
            "Downloads unlock exclusively on this Thank-You page after settled ₹199 180 Pay confirmation.",
        },
  });

  useEffect(() => {
    if (!sessionId) return;
    let cancelled = false;
    let pollTimer: number | undefined;
    let attempts = 0;
    const maxAttempts = 8;

    async function verifyOnce() {
      try {
        const res = await fetch(
          `/api/delivery?session_id=${encodeURIComponent(sessionId)}`,
          { cache: "no-store" },
        );
        const json = (await res.json()) as Thir30DeliveryState;
        if (cancelled) return;

        if (res.status === 402 && attempts < maxAttempts) {
          attempts += 1;
          setState({ loading: true, data: json });
          pollTimer = window.setTimeout(() => void verifyOnce(), 1500);
          return;
        }
        setState({ loading: false, data: json });
      } catch {
        if (!cancelled) {
          setState({
            loading: false,
            data: { verified: false, error: "Unable to verify payment status right now." },
          });
        }
      }
    }

    void verifyOnce();
    return () => {
      cancelled = true;
      if (pollTimer) window.clearTimeout(pollTimer);
    };
  }, [sessionId]);

  useEffect(() => {
    if (state.data?.verified && !purchaseTrackedRef.current) {
      const orderId = (state.data.orderId ?? sessionId).trim();
      if (!orderId) return;
      purchaseTrackedRef.current = true;
      trackPurchaseOnce(orderId, {
        content_name: THIR30_OFFER.name,
        content_ids: [THIR30_OFFER.id],
        content_type: "product",
        value: THIR30_OFFER.priceInr,
        currency: THIR30_OFFER.currency,
        num_items: 1,
      });
    }
  }, [state.data, sessionId]);

  if (state.loading) {
    return (
      <Card>
        <CardBody>
          <p className="text-sm text-[var(--color-ink-secondary)]">
            Verifying your ₹{THIR30_OFFER.priceInr} 180 Pay confirmation before unlocking your downloads…
          </p>
        </CardBody>
      </Card>
    );
  }

  if (state.data?.verified) {
    return (
      <Card tone="subtle" className="border-[var(--color-status-success-border)]">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[var(--color-status-success-fg)]">
              <CheckCircle2 aria-hidden="true" className="h-5 w-5" />
              <span className="text-sm font-bold">Thank You · Payment Verified</span>
            </div>
            <Badge tone="brand">Order Unlocked</Badge>
          </div>
          <h2 className="pt-2 font-serif text-2xl font-semibold text-[var(--color-ink-primary)] sm:text-3xl">
            Your THIR30 Kit &amp; Interactive Book Are Ready
          </h2>
        </CardHeader>
        <CardBody className="space-y-4">
          <p className="text-sm leading-relaxed text-[var(--color-ink-secondary)]">
            Your ₹{THIR30_OFFER.priceInr} payment settled cleanly via 180 Pay. Save the 93-page PDF Workbook straight onto your phone or laptop below, or launch the{" "}
            <strong>Interactive Swipe Flipbook</strong> with page-turn sound and the slide-up Bottom-Sheet Tools Drawer.
          </p>

          <div className="space-y-3 pt-1">
            {state.data.pdfDownloadUrl ? (
              <a
                href={state.data.pdfDownloadUrl}
                download="THIR30-Break-The-Debt-Cycle.pdf"
                onClick={() =>
                  trackMetaEvent("ViewContent", {
                    content_name: "THIR30 PDF Device Download",
                    value: THIR30_OFFER.priceInr,
                    currency: THIR30_OFFER.currency,
                  })
                }
                className="flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-[var(--radius-md)] bg-[var(--color-brand-primary)] px-6 py-3.5 text-sm font-bold text-white shadow-[var(--shadow-card)] transition-colors hover:bg-[var(--color-brand-primary-hover)] sm:text-base"
              >
                <Download aria-hidden="true" className="h-5 w-5" />
                <span>Download Full Ebook PDF to Device (93 Pages)</span>
              </a>
            ) : null}

            {state.data.readerUrl ? (
              <Link
                href={state.data.readerUrl}
                className="flex min-h-[50px] w-full items-center justify-center gap-2.5 rounded-[var(--radius-md)] border-2 border-[var(--color-brand-primary)] bg-[var(--color-surface-brand-tint)] px-6 py-3 text-sm font-bold text-[var(--color-brand-primary)] transition-colors hover:bg-[var(--color-brand-primary)] hover:text-white"
              >
                <BookOpen aria-hidden="true" className="h-5 w-5" />
                <span>Open Interactive Page-Flip Book (Swipe + Sound + Tools)</span>
                <Volume2 aria-hidden="true" className="h-4 w-4" />
              </Link>
            ) : null}

            {state.data.xlsxDownloadUrl ? (
              <a
                href={state.data.xlsxDownloadUrl}
                download="THIR30-Companion-Calculators.xlsx"
                className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] px-5 py-2.5 text-sm font-semibold text-[var(--color-ink-primary)] hover:border-[var(--color-brand-primary)]"
              >
                <FileSpreadsheet aria-hidden="true" className="h-4 w-4 text-[var(--color-brand-primary)]" />
                <span>Download 5-Tab Excel Debt Calculators (.xlsx)</span>
              </a>
            ) : null}
          </div>

          <div className="rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] p-4 text-xs text-[var(--color-ink-secondary)]">
            <strong className="text-[var(--color-ink-primary)]">Tonight in 15 Minutes:</strong>{" "}
            Save both files directly in your Downloads folder or bookmark this URL. Start with{" "}
            <strong>Front Matter + Day 01: Face the Numbers</strong> inside either your saved PDF or the Interactive Reader.
          </div>
        </CardBody>
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      <Alert tone="warning" title="Download Access Locked">
        <div className="flex items-start gap-2">
          <Lock aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
          <div className="space-y-1">
            <p className="font-semibold text-[var(--color-ink-primary)]">
              Paid 180 Pay confirmation required to unlock PDF device downloads.
            </p>
            <p>{state.data?.error ?? "Access is restricted to verified ₹199 buyers."}</p>
          </div>
        </div>
      </Alert>

      <div className="rounded-[var(--radius-lg)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-5 shadow-[var(--shadow-card)]">
        <div className="flex items-start gap-3">
          <ShieldAlert
            aria-hidden="true"
            className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-brand-primary)]"
          />
          <div className="space-y-2">
            <h2 className="font-serif text-lg font-semibold text-[var(--color-ink-primary)]">
              Ready to unlock THIR30 + Interactive Tools?
            </h2>
            <p className="text-sm text-[var(--color-ink-secondary)]">
              Complete your one-time ₹{THIR30_OFFER.priceInr} payment via 180 Pay to automatically return here with instant device download + full 93-page Interactive Reader access.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              {checkout ? (
                <button
                  type="button"
                  onClick={() => checkout.openCheckout()}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[var(--radius-md)] bg-[var(--color-brand-primary)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--color-brand-primary-hover)]"
                >
                  Buy THIR30 — ₹{THIR30_OFFER.priceInr}
                </button>
              ) : (
                <Link
                  href="/#offer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-md)] bg-[var(--color-brand-primary)] px-5 py-2.5 text-sm font-semibold text-white"
                >
                  Get THIR30 — ₹{THIR30_OFFER.priceInr}
                </Link>
              )}
              <Link
                href="/reader"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-border-control)]/50 bg-[var(--color-surface-card)] px-4 py-2.5 text-sm font-medium text-[var(--color-ink-primary)]"
              >
                <ArrowLeft className="h-4 w-4" /> Try 6-Page Free Preview
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
