import Link from "next/link";
import { siteConfig } from "@/config/site";
import { Container } from "./Container";

export function Footer() {
  return (
    <footer className="border-t border-[var(--color-border-subtle)] bg-[var(--color-bg-subtle)] text-[var(--color-ink-primary)]">
      <Container className="py-12 sm:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <Link href="/" className="inline-flex min-h-[44px] items-center gap-2.5">
              <span className="font-mono rounded bg-[var(--color-brand-primary)] px-2.5 py-1 text-xs font-extrabold tracking-widest text-white">
                {siteConfig.brandName}
              </span>
              <span className="font-serif text-lg font-semibold text-[var(--color-ink-primary)]">
                Break the Debt Cycle
              </span>
            </Link>
            <p className="max-w-[44ch] text-sm leading-relaxed text-[var(--color-ink-secondary)]">
              {siteConfig.description} Educational India personal-finance workbook &amp; calculator system — never miss contractual EMIs; verify loan KFS clauses and official circulars at rbi.org.in.
            </p>
            <div className="space-y-1 text-xs text-[var(--color-ink-secondary)]">
              <p>
                <span className="font-semibold text-[var(--color-ink-primary)]">Support:</span>{" "}
                {siteConfig.supportEmail}
              </p>
              <p>
                <span className="font-semibold text-[var(--color-ink-primary)]">Indian Helplines:</span>{" "}
                Tele-MANAS 14416 · NALSA Legal Aid 15100 · RBI Ombudsman 14448 / cms.rbi.org.in
              </p>
            </div>
          </div>

          <div className="grid gap-8 sm:grid-cols-3 lg:col-span-7">
            {siteConfig.footerColumns.map((column) => (
              <div key={column.heading} className="space-y-3">
                <h2 className="font-sans text-xs font-bold uppercase tracking-wider text-[var(--color-accent-gold-ink)]">
                  {column.heading}
                </h2>
                <ul className="space-y-1.5">
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="inline-flex min-h-[36px] items-center text-sm text-[var(--color-ink-primary)] underline-offset-4 hover:text-[var(--color-brand-primary)] hover:underline"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 border-t border-[var(--color-border-subtle)] pt-6 text-xs text-[var(--color-ink-secondary)]">
          © {new Date().getFullYear()} THIR30 Personal Finance Workbook. India (₹) Edition.
        </div>
      </Container>
    </footer>
  );
}
