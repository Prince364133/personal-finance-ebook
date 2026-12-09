import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { buildPageMetadata } from "@/lib/seo";
import { Container } from "@/components/layout/Container";
import { SectionWrapper } from "@/components/layout/SectionWrapper";
import { ContactForm } from "@/components/forms/ContactForm";
import { Badge } from "@/components/ui/Badge";

export const metadata: Metadata = buildPageMetadata({
  title: "Contact & Reader Support",
  description:
    "Questions about THIR30 Workbook, 180 Pay downloads, or lender worksheets? Contact us cleanly.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <SectionWrapper surface="canvas" spacing="spacious">
      <Container variant="reading" className="space-y-8">
        <header className="space-y-3 border-b border-[var(--color-border-subtle)] pb-5">
          <Badge tone="brand">Reader Support &amp; Inquiries</Badge>
          <h1 className="font-serif text-[length:var(--text-h1)] font-semibold leading-[var(--leading-heading)]">
            Contact &amp; Support Desk
          </h1>
          <p className="text-sm leading-relaxed text-[var(--color-ink-secondary)] sm:text-base">
            Have an order question, download difficulty, or content query about{" "}
            <strong>{siteConfig.fullBrandTitle}</strong>? Send a message below (logged directly via our CRM desk and ready for email).
          </p>
        </header>

        <ContactForm pageSource="/contact" supportEmail={siteConfig.supportEmail} />
      </Container>
    </SectionWrapper>
  );
}
