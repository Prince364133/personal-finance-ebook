import type { Metadata } from "next";
import { Container } from "@/components/layout/Container";
import { SectionWrapper } from "@/components/layout/SectionWrapper";
import { Badge } from "@/components/ui/Badge";
import { siteConfig } from "@/config/site";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Refund Policy",
  description: "Digital workbook refund and support resolution policy for THIR30.",
  path: "/refund-policy",
});

export default function RefundPolicyPage() {
  return (
    <SectionWrapper surface="canvas" spacing="spacious">
      <Container variant="reading" className="space-y-6">
        <header className="border-b border-[var(--color-border-subtle)] pb-4">
          <Badge tone="gold">Digital Order Policy</Badge>
          <h1 className="mt-2 font-serif text-[length:var(--text-h1)] font-semibold">
            Refund &amp; Duplicate-Charge Policy
          </h1>
        </header>
        <div className="space-y-4 text-sm leading-relaxed text-[var(--color-ink-secondary)] sm:text-base">
          <p>
            Because THIR30 delivers unrestricted access to the downloadable 93-page PDF, Excel templates, and full interactive reader immediately upon settlement, digital purchases are normally final once files are downloaded.
          </p>
          <p>
            <strong>Protected Exceptions:</strong> If a technical double-charge occurred or payment settled without unlocking your files, email <strong>{siteConfig.supportEmail}</strong> or submit `/contact` within 7 days with your transaction reference for full resolution or refund.
          </p>
        </div>
      </Container>
    </SectionWrapper>
  );
}
