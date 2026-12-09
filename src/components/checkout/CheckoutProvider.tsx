"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { ShoppingBag, X } from "lucide-react";
import { THIR30_OFFER } from "@/config/site";
import { trackMetaEvent } from "@/lib/meta-pixel";
import { CheckoutIntakeForm } from "@/components/checkout/CheckoutIntakeForm";

interface Thir30CheckoutContextValue {
  openCheckout: () => void;
}

const Thir30CheckoutContext = createContext<Thir30CheckoutContextValue | null>(null);

export function useThir30CheckoutOptional(): Thir30CheckoutContextValue | null {
  return useContext(Thir30CheckoutContext);
}

export function Thir30CheckoutProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    else if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  function openCheckout() {
    setIsOpen(true);
    trackMetaEvent("InitiateCheckout", {
      content_name: THIR30_OFFER.name,
      content_ids: [THIR30_OFFER.id],
      content_type: "product",
      value: THIR30_OFFER.priceInr,
      currency: THIR30_OFFER.currency,
      num_items: 1,
    });
  }

  const showStickyBar =
    !pathname.startsWith("/thank-you") &&
    !pathname.startsWith("/checkout") &&
    !pathname.startsWith("/reader");

  return (
    <Thir30CheckoutContext.Provider value={{ openCheckout }}>
      {children}

      {showStickyBar ? (
        <div
          role="region"
          aria-label="Buy THIR30 workbook bar"
          className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--color-border-subtle)] bg-[var(--color-surface-card)]/95 px-3 py-2.5 shadow-[0_-8px_24px_rgba(27,22,24,0.12)] backdrop-blur-md sm:px-5 sm:py-3"
        >
          <div className="mx-auto flex max-w-[var(--container-max)] items-center justify-between gap-2 sm:gap-4">
            <div className="min-w-0">
              <p className="truncate text-[11px] font-semibold text-[var(--color-ink-secondary)] sm:text-xs">
                93p PDF Workbook • Interactive Swipe Reader • 5 Excel Calculators
              </p>
              <div className="flex items-baseline gap-2">
                <p className="font-serif text-lg font-bold leading-tight text-[var(--color-brand-primary)] sm:text-2xl">
                  ₹{THIR30_OFFER.priceInr}
                </p>
                <span className="text-xs font-semibold text-[var(--color-ink-secondary)] line-through sm:text-sm">
                  ₹{THIR30_OFFER.originalPriceInr}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={openCheckout}
              className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-[var(--radius-md)] bg-[var(--color-brand-primary)] px-4 py-2 text-xs font-semibold text-[var(--color-ink-inverse)] shadow-[var(--shadow-card)] transition-colors hover:bg-[var(--color-brand-primary-hover)] sm:min-h-[46px] sm:px-5 sm:text-sm"
            >
              <ShoppingBag aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>Get 30-Day Plan — ₹{THIR30_OFFER.priceInr}</span>
            </button>
          </div>
        </div>
      ) : null}

      <dialog
        ref={dialogRef}
        aria-label="180 Pay Checkout for THIR30"
        onCancel={(e) => {
          e.preventDefault();
          setIsOpen(false);
        }}
        onClick={(e) => {
          if (e.target === dialogRef.current) setIsOpen(false);
        }}
        className="fixed inset-0 m-0 mt-auto max-h-[92dvh] w-full max-w-none overflow-hidden rounded-t-[var(--radius-xl)] border border-[var(--color-border-control)]/40 bg-[var(--color-surface-card)] p-0 text-[var(--color-ink-primary)] shadow-[var(--shadow-drawer)] backdrop:bg-[#1b1618]/60 sm:m-auto sm:max-h-[88dvh] sm:max-w-lg sm:rounded-[var(--radius-xl)]"
      >
        {isOpen ? (
          <div className="flex max-h-[92dvh] flex-col sm:max-h-[88dvh]">
            <div className="flex items-center justify-between gap-3 border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] px-4 py-3 sm:px-5">
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-accent-gold-ink)]">
                  180 Pay Instant Unlock • ₹{THIR30_OFFER.priceInr}{" "}
                  <span className="line-through opacity-75">₹{THIR30_OFFER.originalPriceInr}</span>
                </p>
                <h2 className="truncate font-serif text-lg font-semibold text-[var(--color-ink-primary)]">
                  {THIR30_OFFER.name}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close checkout form"
                className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border-control)]/50 bg-[var(--color-surface-card)] text-[var(--color-ink-primary)] hover:bg-[var(--color-bg-subtle)]"
              >
                <X aria-hidden="true" className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5">
              <CheckoutIntakeForm onBeforeLaunchPayment={() => setIsOpen(false)} />
            </div>
          </div>
        ) : null}
      </dialog>
    </Thir30CheckoutContext.Provider>
  );
}
