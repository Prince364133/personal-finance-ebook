"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Calculator } from "lucide-react";
import { THIR30_OFFER } from "@/config/site";
import { trackMetaEvent } from "@/lib/meta-pixel";
import { useThir30CheckoutOptional } from "@/components/checkout/CheckoutProvider";
import { Container } from "@/components/layout/Container";
import { SectionWrapper } from "@/components/layout/SectionWrapper";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  Thir30ToolsDrawerContent,
  type ToolsDrawerTab,
} from "@/components/thir30/Thir30ToolsDrawerContent";

export function DebtCalculatorPageClient() {
  const checkout = useThir30CheckoutOptional();
  const [activeTab, setActiveTab] = useState<ToolsDrawerTab>("calculators");

  useEffect(() => {
    trackMetaEvent("ViewContent", {
      content_name: "THIR30 Interactive Debt Calculator",
      value: THIR30_OFFER.priceInr,
      currency: THIR30_OFFER.currency,
    });
  }, []);

  return (
    <SectionWrapper surface="canvas" spacing="spacious">
      <Container className="space-y-8">
        <header className="flex flex-col justify-between gap-4 border-b border-[var(--color-border-subtle)] pb-6 md:flex-row md:items-end">
          <div className="space-y-2">
            <Badge tone="brand">
              <Calculator className="h-3.5 w-3.5" /> Interactive Debt Math &amp; Planning Tools
            </Badge>
            <h1 className="font-serif text-[length:var(--text-h1)] font-semibold leading-[var(--leading-heading)] text-[var(--color-ink-primary)]">
              Test Your Real Indian Debt Numbers in 60 Seconds
            </h1>
            <p className="max-w-[60ch] text-sm leading-relaxed text-[var(--color-ink-secondary)] sm:text-base">
              The exact calculators embedded inside the interactive{" "}
              <strong>THIR30</strong> ebook bottom drawer — calculate DRR %, compare Avalanche vs. Snowball, inspect Cut Tenure vs. Cut EMI prepayments, and track Days 01–30.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/reader"
              className="inline-flex min-h-[44px] items-center rounded-[var(--radius-md)] border border-[var(--color-border-control)] bg-[var(--color-surface-card)] px-4 py-2 text-sm font-semibold text-[var(--color-ink-primary)] hover:bg-[var(--color-bg-subtle)]"
            >
              Open 6-Page Swipe Reader
            </Link>
            {checkout ? (
              <Button size="md" onClick={() => checkout.openCheckout()}>
                Get Workbook Kit — ₹{THIR30_OFFER.priceInr}
              </Button>
            ) : null}
          </div>
        </header>

        <div className="rounded-[var(--radius-xl)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-5 shadow-[var(--shadow-card)] sm:p-8">
          <Thir30ToolsDrawerContent
            activeTab={activeTab === "chapters" ? "calculators" : activeTab}
            onChangeTab={setActiveTab}
            currentDay={null}
          />
        </div>
      </Container>
    </SectionWrapper>
  );
}
