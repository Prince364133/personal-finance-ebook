"use client";

import { useEffect, useState } from "react";
import { X, ArrowRight, Target } from "lucide-react";
import { useThir30CheckoutOptional } from "@/components/checkout/CheckoutProvider";
import { THIR30_OFFER } from "@/config/site";

const STORAGE_KEY = "thir30_exit_intent_dismissed";

const HEADLINES = [
  "Don't leave with the same debt tomorrow.",
  "Your loans won't solve themselves.",
  "In 30 days you can know every rupee you owe.",
  "Stop guessing. Start a real plan today.",
];

const COPY_VARIANTS = [
  {
    headline: "Don't leave with the same debt tomorrow.",
    sub: "Your loans won't solve themselves. Start a 30-day system that actually works.",
    cta: "Get Free Out of Your Debt — ₹199",
  },
  {
    headline: "Your salary disappears before the month ends.",
    sub: "This workbook maps every rupee, cuts silent leaks, and builds a 90-day repayment plan.",
    cta: "Get Free Out of Your Debt — ₹199",
  },
  {
    headline: "In 30 days you can know every rupee you owe.",
    sub: "Stop the Loan Loop before it starts again. One quiet action tonight can change your next month.",
    cta: "Get Free Out of Your Debt — ₹199",
  },
];

export function ExitIntentModal() {
  const checkout = useThir30CheckoutOptional();
  const [isOpen, setIsOpen] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [delayElapsed, setDelayElapsed] = useState(false);

  // Check if user previously dismissed
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const ts = parseInt(saved, 10);
        // If dismissed less than 24 hours ago, don't show again
        if (Date.now() - ts < 24 * 60 * 60 * 1000) {
          setDismissed(true);
        }
      }
    } catch {}
  }, []);

  // Time-delay trigger (after 25 seconds)
  useEffect(() => {
    if (dismissed) return;
    const timer = setTimeout(() => {
      setDelayElapsed(true);
      setIsOpen(true);
    }, 25000);
    return () => clearTimeout(timer);
  }, [dismissed]);

  // Exit-intent trigger (mouse leaving viewport)
  useEffect(() => {
    if (dismissed) return;
    const handleMouseLeave = (e: MouseEvent) => {
      // Only trigger if moving to top and hasn't already shown recently
      if (e.clientY <= 0 && !isOpen && delayElapsed) {
        setIsOpen(true);
      }
    };
    window.addEventListener("mouseleave", handleMouseLeave);
    return () => window.removeEventListener("mouseleave", handleMouseLeave);
  }, [dismissed, isOpen, delayElapsed]);

  function handleDismiss() {
    setIsOpen(false);
    try {
      localStorage.setItem(STORAGE_KEY, String(Date.now()));
    } catch {}
  }

  function handleCheckout() {
    handleDismiss();
    checkout?.openCheckout();
  }

  if (!isOpen || dismissed) return null;

  const variant = COPY_VARIANTS[Math.floor(Math.random() * COPY_VARIANTS.length)];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="THIR30 offer popup"
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={handleDismiss}
    >
      <div
        className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-[#B58A4A]/50 bg-[#1B1618] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          type="button"
          aria-label="Close"
          onClick={handleDismiss}
          className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white hover:bg-white/15"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Content */}
        <div className="p-6 sm:p-8">
          <div className="mb-4 flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#A30F2D]/20">
              <Target className="h-5 w-5 text-[#B58A4A]" />
            </div>
            <div className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#B58A4A]">
              Limited Time · India Edition
            </div>
          </div>

          <h2 className="mb-2 font-serif text-2xl font-semibold leading-tight text-white sm:text-3xl">
            {variant.headline}
          </h2>
          <p className="mb-6 text-sm leading-relaxed text-white/70 sm:text-base">
            {variant.sub}
          </p>

          {/* Value bullets */}
          <ul className="mb-6 space-y-2 text-sm text-white/80">
            <li className="flex items-start gap-2">
              <span className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#B58A4A]" />
              <span>93-page fillable workbook + interactive swipe reader</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#B58A4A]" />
              <span>5-tab Excel calculators verified for Indian loans</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#B58A4A]" />
              <span>30-day progress tracker + RBI KFS scripts</span>
            </li>
          </ul>

          {/* Price & CTA */}
          <div className="flex items-center justify-between gap-4 rounded-xl border border-[#B58A4A]/40 bg-[#241B1E] p-4">
            <div>
              <div className="flex items-baseline gap-2">
                <div className="font-serif text-2xl font-bold text-[#E9D9B8]">
                  ₹{THIR30_OFFER.priceInr}
                </div>
                <span className="text-xs font-semibold text-white/40 line-through">
                  ₹{THIR30_OFFER.originalPriceInr}
                </span>
              </div>
              <div className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-white/50">
                One-time payment
              </div>
            </div>

            <button
              type="button"
              onClick={handleCheckout}
              className="inline-flex min-h-[46px] shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#A30F2D] to-[#E63B50] px-5 py-3 text-sm font-bold text-white shadow-lg transition-colors hover:from-[#6E1019] hover:to-[#A30F2D]"
            >
              <span>{variant.cta}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* Skip link */}
          <div className="mt-4 text-center">
            <button
              type="button"
              onClick={handleDismiss}
              className="text-[11px] font-semibold text-white/40 underline decoration-white/20 hover:text-white/60"
            >
              No thanks, I'll think about it
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
