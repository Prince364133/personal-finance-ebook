import type { Metadata } from "next";
import { Container } from "@/components/layout/Container";
import { SectionWrapper } from "@/components/layout/SectionWrapper";
import { Badge } from "@/components/ui/Badge";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Digital Delivery Policy",
  description: "Instant payment-verified download and Interactive Reader delivery process for THIR30.",
  path: "/delivery-policy",
});

export default function DeliveryPolicyPage() {
  return (
    <SectionWrapper surface="canvas" spacing="spacious">
      <Container variant="reading" className="space-y-6">
        <header className="border-b border-[var(--color-border-subtle)] pb-4">
          <Badge tone="gold">Digital Fulfillment</Badge>
          <h1 className="mt-2 font-serif text-[length:var(--text-h1)] font-semibold">
            Instant Digital Delivery Policy
          </h1>
        </header>
        <div className="space-y-4 text-sm leading-relaxed text-[var(--color-ink-secondary)] sm:text-base">
          <p>
            THIR30 is a 100% digital product (no physical courier shipped). Immediately after settled ₹199 payment via 180 Pay, your browser automatically opens the verified Thank-You Portal (`/thank-you`), unlocking:
          </p>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>Direct device download of the 93-page fillable A4 PDF (`THIR30-Break-The-Debt-Cycle.pdf`).</li>
            <li>Direct access to the 93-page Interactive Page-Flip Reader with built-in Calculators &amp; 30-Day Tracker.</li>
            <li>Direct download of the 5-Tab Excel Calculators workbook (`THIR30-Companion-Calculators.xlsx`).</li>
          </ul>
          <p>
            Should your network disconnect right after payment, use the Contact desk with your registered email and phone number for clean re-verification.
          </p>
        </div>
      </Container>
    </SectionWrapper>
  );
}
