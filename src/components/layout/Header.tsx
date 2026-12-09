"use client";

import React from "react";
import Link from "next/link";
import { siteConfig, THIR30_OFFER } from "@/config/site";
import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";
import { useThir30CheckoutOptional } from "@/components/checkout/CheckoutProvider";
import { ShoppingBag } from "lucide-react";

export function Header() {
  const checkout = useThir30CheckoutOptional();

  return (
    <header className="sticky top-0 z-[var(--z-header)] border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)]/95 backdrop-blur-sm">
      <Container className="flex min-h-[var(--header-height)] items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex min-h-[44px] shrink-0 items-center gap-2.5 rounded-[var(--radius-md)] py-1 pr-1 text-[var(--color-ink-primary)]"
        >
          <span className="font-mono rounded bg-[var(--color-brand-primary)] px-2.5 py-1 text-xs font-extrabold tracking-widest text-white">
            {siteConfig.brandName}
          </span>
          <span className="font-serif text-base font-semibold tracking-tight sm:text-lg">
            Break the Debt Cycle
          </span>
        </Link>

        <div className="flex shrink-0 items-center gap-2 sm:gap-5">
          <nav aria-label="Primary" className="hidden items-center gap-5 md:flex">
            {siteConfig.primaryNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-[var(--color-ink-secondary)] transition-colors hover:text-[var(--color-brand-primary)]"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {checkout ? (
            <Button size="sm" onClick={() => checkout.openCheckout()}>
              <ShoppingBag aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span className="sm:hidden">Buy ₹{THIR30_OFFER.priceInr}</span>
              <span className="hidden sm:inline">Get Plan — ₹{THIR30_OFFER.priceInr}</span>
            </Button>
          ) : (
            <Link
              href="/#offer"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[var(--radius-md)] bg-[var(--color-brand-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--color-brand-primary-hover)]"
            >
              Get Plan — ₹{THIR30_OFFER.priceInr}
            </Link>
          )}
        </div>
      </Container>
    </header>
  );
}
