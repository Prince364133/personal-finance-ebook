import type { Metadata } from "next";
import { Container } from "@/components/layout/Container";
import { SectionWrapper } from "@/components/layout/SectionWrapper";
import { Badge } from "@/components/ui/Badge";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Privacy Policy",
  description: "How THIR30 handles checkout details, calculators, and analytics safely.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <SectionWrapper surface="canvas" spacing="spacious">
      <Container variant="reading" className="space-y-6">
        <header className="border-b border-[var(--color-border-subtle)] pb-4">
          <Badge tone="gold">Data &amp; Privacy</Badge>
          <h1 className="mt-2 font-serif text-[length:var(--text-h1)] font-semibold">
            Privacy Policy
          </h1>
        </header>
        <div className="space-y-4 text-sm leading-relaxed text-[var(--color-ink-secondary)] sm:text-base">
          <p>
            <strong>1. Zero Financial Data Stored on Servers:</strong> Every loan balance, salary figure, DRR calculation, and 30-Day Progress Tracker log entered inside our browser Calculators or Interactive Reader runs locally in your own browser (`localStorage` on your device only). We never upload your bank balances to any remote server.
          </p>
          <p>
            <strong>2. Checkout &amp; Order Support Data:</strong> When initiating ₹199 checkout, your name, mobile number, and email are processed cleanly via 180 Pay and our Lead Support CRM exclusively to fulfill digital delivery and customer support.
          </p>
          <p>
            <strong>3. Attribution Analytics:</strong> Standard Meta Pixel events (`PageView`, `ViewContent`, `InitiateCheckout`, deduplicated single-fire `Purchase`) help measure advertising effectiveness without selling personal debt details.
          </p>
        </div>
      </Container>
    </SectionWrapper>
  );
}
