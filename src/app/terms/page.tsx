import type { Metadata } from "next";
import { Container } from "@/components/layout/Container";
import { SectionWrapper } from "@/components/layout/SectionWrapper";
import { Badge } from "@/components/ui/Badge";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Terms of Use & Educational Disclaimer",
  description: "Educational disclaimer and terms for THIR30: Break the Debt Cycle.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <SectionWrapper surface="canvas" spacing="spacious">
      <Container variant="reading" className="space-y-6">
        <header className="border-b border-[var(--color-border-subtle)] pb-4">
          <Badge tone="gold">Policy &amp; Disclaimer</Badge>
          <h1 className="mt-2 font-serif text-[length:var(--text-h1)] font-semibold">
            Terms of Use &amp; Educational Scope
          </h1>
        </header>
        <div className="space-y-4 text-sm leading-relaxed text-[var(--color-ink-secondary)] sm:text-base">
          <p>
            <strong>1. Educational Workbook — Not Personalized Advisory:</strong> THIR30: Break the Debt Cycle provides structured household debt budgeting education, Indian cash-flow worksheets, and verified reducing-balance math models for personal use. Nothing inside constitutes regulated investment advice, certified Chartered Accountant tax filing advice, or advocate representation.
          </p>
          <p>
            <strong>2. Contract &amp; RBI Verification:</strong> All regulatory norms referenced (including Key Facts Statement mandates under RBI/2024-25/18, Property Document Release circulars RBI/2023-24/60, Recovery Conduct guidelines RBI/2022-23/108, and Prepayment Directions effective January 1, 2026) depend strictly upon your loan contract sanction/renewal date and lender entity type. Always verify your own loan KFS and official circulars at rbi.org.in.
          </p>
          <p>
            <strong>3. Personal License Only:</strong> Your ₹199 purchase unlocks single-household access to the 93-page PDF, Interactive Flipbook Reader, and 5-Tab Excel Calculators. Commercial redistribution or public uploading is prohibited.
          </p>
        </div>
      </Container>
    </SectionWrapper>
  );
}
