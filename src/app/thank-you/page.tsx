import { Suspense } from "react";
import type { Metadata } from "next";
import { Container } from "@/components/layout/Container";
import { SectionWrapper } from "@/components/layout/SectionWrapper";
import { Badge } from "@/components/ui/Badge";
import { buildPageMetadata } from "@/lib/seo";
import { ThankYouClient } from "@/components/thir30/ThankYouClient";

export const metadata: Metadata = buildPageMetadata({
  title: "Order Confirmation & Device Download",
  description:
    "Payment-verified Thank You & Download portal exclusively unlocked for confirmed THIR30 buyers.",
  path: "/thank-you",
  noIndex: true,
});

export default function ThankYouPage() {
  return (
    <SectionWrapper surface="canvas" spacing="spacious">
      <Container variant="reading" className="space-y-8">
        <header className="space-y-3 border-b border-[var(--color-border-subtle)] pb-5">
          <Badge tone="brand">Payment Verification</Badge>
          <h1 className="font-serif text-[length:var(--text-h1)] font-semibold leading-[var(--leading-heading)]">
            Order Confirmation &amp; Instant Ebook Download
          </h1>
          <p className="text-sm leading-relaxed text-[var(--color-ink-secondary)] sm:text-base">
            Direct device PDF saving, Interactive Reader access, and the 5-Tab Excel pack unlock strictly for settled ₹199 180 Pay orders.
          </p>
        </header>

        <Suspense
          fallback={
            <p className="text-sm text-[var(--color-ink-secondary)]">
              Checking 180 Pay confirmation…
            </p>
          }
        >
          <ThankYouClient />
        </Suspense>
      </Container>
    </SectionWrapper>
  );
}
