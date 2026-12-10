"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Calculator,
  Check,
  FileSpreadsheet,
  PhoneCall,
  Shield,
  Sparkles,
  Target,
  Volume2,
} from "lucide-react";
import { THIR30_OFFER } from "@/config/site";
import {
  THIR30_DAY30_OUTPUTS,
  THIR30_HONEST_FAQS,
  THIR30_MONEY_LASER_STAGES,
  THIR30_PROBLEM_MIRROR_POINTS,
  THIR30_SHOWCASE_IMAGES,
  THIR30_TOOLKIT_CARDS,
  THIR30_WEEKS_DATA,
} from "@/data/thir30-site";
import { ShowcaseImageCard } from "@/components/thir30/ShowcaseImageCard";
import { useThir30CheckoutOptional } from "@/components/checkout/CheckoutProvider";
import { Container } from "@/components/layout/Container";
import { SectionWrapper } from "@/components/layout/SectionWrapper";
import { Accordion } from "@/components/ui/Accordion";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { trackMetaEvent } from "@/lib/meta-pixel";

export function Thir30HomeView() {
  const checkout = useThir30CheckoutOptional();
  const [heroTab, setHeroTab] = useState<"workbook" | "inventory" | "loop" | "decision">(
    "workbook",
  );
  const [activeWeek, setActiveWeek] = useState(1);
  const [challengeDays, setChallengeDays] = useState<number[]>([1, 2, 3]);

  useEffect(() => {
    trackMetaEvent("ViewContent", {
      content_name: THIR30_OFFER.name,
      content_ids: [THIR30_OFFER.id],
      content_type: "product",
      value: THIR30_OFFER.priceInr,
      currency: THIR30_OFFER.currency,
    });
  }, []);

  const currentWeek =
    THIR30_WEEKS_DATA.find((w) => w.week === activeWeek) ?? THIR30_WEEKS_DATA[0];

  function triggerBuy() {
    checkout?.openCheckout();
  }

  function toggleChallengeDay(day: number) {
    setChallengeDays((prev) =>
      prev.includes(day) ? prev.filter((x) => x !== day) : [...prev, day],
    );
  }

  return (
    <div className="pb-20 sm:pb-24">
      {/* 1. EDITORIAL BURGUNDY-CRIMSON RADIAL HERO (Matching Current Website Theme) */}
      <section className="relative overflow-x-clip bg-[radial-gradient(ellipse_at_top,#7A1820_0%,#4B0D13_58%,#2B0609_100%)] py-10 text-[var(--color-ink-inverse)] md:py-14 lg:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-[radial-gradient(circle_at_center,rgba(253,226,184,0.16)_0%,transparent_70%)]"
        />
        <Container className="relative grid items-center gap-8 md:grid-cols-12 md:gap-10 lg:gap-12">
          <div className="flex flex-col items-center space-y-4 text-center md:col-span-6 md:items-start md:text-left">
            <span className="font-mono inline-block rounded-[var(--radius-sm)] border border-[#FDE2B8]/35 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#FDE2B8]">
              30 Days · 30 Actions · 15–20 Min/Day · India ₹ Edition
            </span>

            <h1 className="max-w-[18ch] font-serif text-[length:var(--text-display)] font-semibold leading-[var(--leading-display)] tracking-tight text-white">
              Your loans shouldn&apos;t{" "}
              <span className="italic text-[#FDE2B8]">control your life.</span>
            </h1>

            <p className="max-w-[46ch] text-sm font-medium leading-relaxed text-[#FDE2B8]/90 sm:text-base">
              30 days. 30 actions. One smarter repayment plan. Know every rupee you
              owe, stop hidden monthly cash leaks, pick what to pay first under Indian
              KFS rules, and walk out with a concrete 90-day repayment plan.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1 md:justify-start">
              <Button variant="gold" size="lg" onClick={triggerBuy}>
                <span>Get My 30-Day Plan — ₹{THIR30_OFFER.priceInr}</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Link
                href="/reader"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-[var(--radius-md)] border border-[#FDE2B8]/40 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/20"
              >
                <Volume2 className="h-4 w-4 text-[#FDE2B8]" />
                <span>Try 6-Page Swipe Book</span>
              </Link>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-[#FDE2B8]/80 md:justify-start">
              <span>93-Page A4 PDF (Saved to Device)</span>
              <span>•</span>
              <span>Interactive Flipbook w/ Bottom-Sheet Calculators</span>
              <span>•</span>
              <span>5-Tab Excel Calculators (.xlsx)</span>
            </div>
          </div>

          {/* Hero Showcase & Interactive Specimen Frame */}
          <div className="mx-auto w-full max-w-[460px] rounded-[var(--radius-xl)] border border-[#FDE2B8]/30 bg-[#2B0609]/70 p-3.5 text-white shadow-2xl backdrop-blur-sm sm:p-4 md:col-span-6 lg:max-w-[480px]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#FDE2B8]/20 pb-3">
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#FDE2B8]">
                Inside Workbook &amp; Diagrams
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: "workbook", label: "Workbook" },
                    { id: "inventory", label: "Debt Stack" },
                    { id: "loop", label: "Loan Loop" },
                    { id: "decision", label: "Laser Math" },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setHeroTab(t.id)}
                    className={`rounded-[var(--radius-sm)] px-2.5 py-1 text-xs font-bold transition-colors ${
                      heroTab === t.id
                        ? "bg-[#FDE2B8] text-[#2B0609]"
                        : "border border-[#FDE2B8]/30 bg-white/10 text-white hover:bg-white/20"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {heroTab === "workbook" ? (
              <div className="mt-3 overflow-hidden rounded-[var(--radius-lg)] border border-[#FDE2B8]/25 bg-[#2B0609]">
                <Image
                  src={THIR30_SHOWCASE_IMAGES.hero.src}
                  alt={THIR30_SHOWCASE_IMAGES.hero.alt}
                  width={THIR30_SHOWCASE_IMAGES.hero.width}
                  height={THIR30_SHOWCASE_IMAGES.hero.height}
                  unoptimized
                  priority
                  sizes="(max-width: 768px) 92vw, 480px"
                  className="h-auto w-full object-cover"
                />
              </div>
            ) : (
              <div className="mt-3 overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border-subtle)] bg-white p-3 text-[var(--color-ink-primary)]">
                {heroTab === "inventory" && (
                  <img
                    src="/diagrams/v05-debt-stack-bars.svg"
                    alt="THIR30 Day 02 Debt Stack separating scheduled principal and overdue arrears"
                    className="h-auto w-full"
                  />
                )}
                {heroTab === "loop" && (
                  <img
                    src="/diagrams/v01-loan-loop.svg"
                    alt="5-Stage Loan Loop cycle redesigned across Days 10–13"
                    className="h-auto w-full"
                  />
                )}
                {heroTab === "decision" && (
                  <img
                    src="/diagrams/v15-snowball-vs-avalanche-curves.svg"
                    alt="Snowball vs Avalanche cumulative repayment curves"
                    className="h-auto w-full"
                  />
                )}
              </div>
            )}

            <p className="mt-3 text-center text-xs text-[#FDE2B8]/85">
              After verified purchase, download the 93p PDF &amp; 5-Tab Excel kit OR swipe page-by-page with real paper sound &amp; built-in calculators.
            </p>
          </div>
        </Container>
      </section>

      {/* 2. PROBLEM MIRROR */}
      <SectionWrapper surface="subtle" spacing="default">
        <Container className="max-w-6xl">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="space-y-6 lg:col-span-7">
              <div className="text-center lg:text-left">
                <h2 className="font-serif text-[length:var(--text-h2)] font-semibold text-[var(--color-ink-primary)]">
                  Does your salary disappear before the month ends?
                </h2>
                <p className="mt-2 text-sm text-[var(--color-ink-secondary)] sm:text-base">
                  Arriving in debt triggers guilt and overload. This system removes both before asking you for a single rupee of repayment math.
                </p>
              </div>

              <div className="space-y-3">
                {THIR30_PROBLEM_MIRROR_POINTS.map((line, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-3 rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] px-4 py-3.5 shadow-[var(--shadow-card)]"
                  >
                    <span className="font-mono mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--color-surface-brand-tint)] text-xs font-bold text-[var(--color-brand-primary)]">
                      {i + 1}
                    </span>
                    <p className="text-sm font-medium text-[var(--color-ink-primary)] sm:text-base">
                      {line}
                    </p>
                  </div>
                ))}
              </div>

              <p className="text-center font-serif text-lg font-semibold italic text-[var(--color-brand-primary)] lg:text-left">
                You don&apos;t need another month of guessing. You need a system.
              </p>
            </div>

            <div className="lg:col-span-5">
              <ShowcaseImageCard
                image={THIR30_SHOWCASE_IMAGES.problemMirror}
                className="mx-auto max-w-[430px] lg:max-w-none"
              />
            </div>
          </div>
        </Container>
      </SectionWrapper>

      {/* 3. THE LOAN LOOP */}
      <SectionWrapper id="method" surface="canvas" spacing="default">
        <Container className="max-w-6xl space-y-6">
          <div className="text-center">
            <Badge tone="brand">Why Willpower Fails Without Cash-Flow Redesign</Badge>
            <h2 className="mt-3 font-serif text-[length:var(--text-h2)] font-semibold text-[var(--color-ink-primary)]">
              The Loan Loop — And Where Days 10–13 Break It
            </h2>
          </div>

          <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
            <div className="rounded-[var(--radius-xl)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-4 shadow-[var(--shadow-card)] sm:p-6 lg:col-span-7">
              <img
                src="/diagrams/v01-loan-loop.svg"
                alt="The 5-stage Loan Loop: Unbuffered Expense -> Short of Cash -> New Loan/BNPL -> Bigger EMIs -> Less Free Cash"
                className="mx-auto h-auto w-full"
              />
              <p className="mt-4 text-center text-sm font-semibold text-[var(--color-ink-secondary)]">
                The loop isn&apos;t a character flaw. It&apos;s a system — and systems can be redesigned.
              </p>
            </div>

            <div className="lg:col-span-5">
              <ShowcaseImageCard
                image={THIR30_SHOWCASE_IMAGES.loanLoop}
                className="mx-auto max-w-[440px] lg:max-w-none"
              />
            </div>
          </div>
        </Container>
      </SectionWrapper>

      {/* 4. THE MONEY LASER METHOD */}
      <SectionWrapper surface="subtle" spacing="default">
        <Container className="space-y-8">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="font-serif text-[length:var(--text-h2)] font-semibold text-[var(--color-ink-primary)]">
              Scattered money gives scattered results; focused money gives progress.
            </h2>
            <p className="mt-2 text-sm text-[var(--color-ink-secondary)] sm:text-base">
              The 5-stage MONEY LASER path channels freed monthly rupees onto one single prioritized loan at a time.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
            <div className="rounded-[var(--radius-xl)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-4 shadow-[var(--shadow-card)] lg:col-span-6">
              <img
                src="/diagrams/v03-money-laser-funnel.svg"
                alt="MONEY LASER funnel concentrating freed rupees onto Priority Target #1"
                className="h-auto w-full"
              />
            </div>

            <div className="space-y-3 lg:col-span-6">
              {THIR30_MONEY_LASER_STAGES.map((st) => (
                <div
                  key={st.step}
                  className="flex items-start gap-3.5 rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-4 shadow-[var(--shadow-card)]"
                >
                  <span className="font-mono flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-brand-primary)] text-xs font-bold text-white">
                    {st.step}
                  </span>
                  <div>
                    <h3 className="font-serif text-base font-semibold text-[var(--color-ink-primary)]">
                      {st.name}
                    </h3>
                    <p className="mt-0.5 text-xs text-[var(--color-ink-secondary)] sm:text-sm">
                      {st.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </SectionWrapper>

      {/* 5. 4-WEEK PATH */}
      <SectionWrapper id="inside" surface="canvas" spacing="default">
        <Container className="space-y-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <Badge tone="gold">30 Daily Modules · 7-Part Action Template</Badge>
              <h2 className="mt-2 font-serif text-[length:var(--text-h2)] font-semibold text-[var(--color-ink-primary)]">
                What&apos;s Inside the 30-Day Path
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {THIR30_WEEKS_DATA.map((w) => (
                <button
                  key={w.week}
                  type="button"
                  onClick={() => setActiveWeek(w.week)}
                  className={`rounded-[var(--radius-md)] px-3.5 py-2 text-xs font-bold transition-colors ${
                    activeWeek === w.week
                      ? "bg-[var(--color-brand-primary)] text-white"
                      : "border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] text-[var(--color-ink-primary)] hover:border-[var(--color-brand-primary)]"
                  }`}
                >
                  Week {w.week}: {w.title}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
            <div className="rounded-[var(--radius-xl)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-5 shadow-[var(--shadow-card)] sm:p-6 lg:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border-subtle)] pb-4">
                <div>
                  <span className="font-mono text-xs font-bold text-[var(--color-brand-primary)]">
                    WEEK {currentWeek.week} · {currentWeek.daysRange.toUpperCase()}
                  </span>
                  <h3 className="font-serif text-xl font-semibold text-[var(--color-ink-primary)]">
                    {currentWeek.title}
                  </h3>
                </div>
                <p className="max-w-lg text-xs text-[var(--color-ink-secondary)] sm:text-sm">
                  {currentWeek.summary}
                </p>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {currentWeek.highlights.map((h) => (
                  <div
                    key={h.day}
                    className="rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] p-3.5"
                  >
                    <div className="font-mono text-xs font-bold text-[var(--color-brand-primary)]">
                      {h.day}
                    </div>
                    <div className="mt-1 font-serif text-base font-semibold text-[var(--color-ink-primary)]">
                      {h.title}
                    </div>
                    <div className="mt-1.5 text-xs text-[var(--color-ink-secondary)]">
                      Result: {h.deliverable}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-4">
              <ShowcaseImageCard
                image={THIR30_SHOWCASE_IMAGES.fourWeekSystem}
                className="mx-auto max-w-[400px] lg:max-w-none"
              />
            </div>
          </div>
        </Container>
      </SectionWrapper>

      {/* 6. 7 TOOLKIT WORKSHEETS + INTERACTIVE READER TOOLS */}
      <SectionWrapper id="toolkit" surface="subtle" spacing="default">
        <Container className="space-y-8">
          <div className="grid gap-6 rounded-[var(--radius-xl)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-5 shadow-[var(--shadow-card)] sm:p-7 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <ShowcaseImageCard
                image={THIR30_SHOWCASE_IMAGES.toolkit}
                showCaption={false}
                className="mx-auto max-w-[430px] lg:max-w-none"
              />
            </div>

            <div className="space-y-4 lg:col-span-7">
              <Badge tone="brand">PDF Sheets + Excel Calculators + Flipbook Bottom-Sheet Tools</Badge>
              <h2 className="font-serif text-[length:var(--text-h2)] font-semibold text-[var(--color-ink-primary)]">
                Real Worksheets + Built-In Interactive Calculators
              </h2>
              <p className="text-sm text-[var(--color-ink-secondary)] sm:text-base">
                Every copy includes the downloadable 93p PDF, formula-verified 5-Tab Excel kit, AND the interactive Flipbook Reader with top buttons opening live Debt Calculators, 30-Day Progress Tracker, and RBI KFS / Lender Scripts.
              </p>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {[
                  "Debt Tracker",
                  "Monthly Budget",
                  "EMI Calendar",
                  "Money Leak Detector",
                  "Repayment Strategy",
                  "90-Day Roadmap",
                ].map((sheet) => (
                  <div
                    key={sheet}
                    className="flex items-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] px-3 py-2 text-xs font-semibold text-[var(--color-ink-primary)]"
                  >
                    <Check className="h-3.5 w-3.5 shrink-0 text-[var(--color-brand-primary)]" />
                    <span>{sheet}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  href="/calculator"
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-brand-primary)] bg-[var(--color-surface-card)] px-5 py-2.5 text-sm font-bold text-[var(--color-brand-primary)] hover:bg-[var(--color-surface-brand-tint)]"
                >
                  <Calculator className="h-4 w-4" /> Open Free Indian Debt Calculator
                </Link>
                <Link
                  href="/reader"
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-border-control)] bg-[var(--color-surface-card)] px-5 py-2.5 text-sm font-bold text-[var(--color-ink-primary)] hover:bg-[var(--color-bg-canvas)]"
                >
                  <BookOpen className="h-4 w-4" /> Try Interactive 6-Page Swipe Reader
                </Link>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {THIR30_TOOLKIT_CARDS.map((card, idx) => {
              const isLastCard = idx === THIR30_TOOLKIT_CARDS.length - 1;
              return (
                <div
                  key={card.title}
                  className={`flex flex-col rounded-[var(--radius-lg)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-4 shadow-[var(--shadow-card)] ${
                    isLastCard ? "sm:col-span-2 lg:col-span-3 lg:flex-row lg:items-center lg:gap-6" : ""
                  }`}
                >
                  <div
                    className={`mb-3 flex items-center justify-between gap-2 ${
                      isLastCard ? "lg:mb-0 lg:w-72 lg:shrink-0 lg:flex-col lg:items-start" : ""
                    }`}
                  >
                    <h3 className="font-serif text-base font-semibold text-[var(--color-ink-primary)]">
                      {card.title}
                    </h3>
                    <span className="font-mono rounded bg-[var(--color-surface-brand-tint)] px-2 py-0.5 text-[11px] font-bold text-[var(--color-brand-primary)]">
                      {card.metric}
                    </span>
                  </div>
                  <div className="flex flex-1 items-center justify-center rounded border border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] p-2">
                    <img
                      src={card.svg}
                      alt={card.title}
                      className="max-h-36 w-full object-contain"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Container>
      </SectionWrapper>

      {/* 7. 14-DAY NO-EMOTIONAL-BORROWING CHALLENGE */}
      <SectionWrapper surface="canvas" spacing="default">
        <Container className="max-w-5xl">
          <div className="rounded-[var(--radius-xl)] border border-[var(--color-brand-secondary)]/30 bg-[var(--color-surface-brand-tint)] p-6 shadow-[var(--shadow-card)] sm:p-8">
            <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-6">
                <Badge tone="brand">SIGNATURE RESET · DAY 10</Badge>
                <h2 className="mt-3 font-serif text-2xl font-semibold text-[var(--color-ink-primary)] sm:text-3xl">
                  The 14-Day No-Emotional-Borrowing Challenge
                </h2>
                <p className="mt-2 text-sm text-[var(--color-ink-secondary)]">
                  Repayment collapses when one stressful week triggers 1-tap BNPL or credit card swipes. Day 10 removes saved checkout traps, sets a calm 24-hour wait rule, and builds an unbreakable 14-day streak.
                </p>
                <div className="mt-4 text-xs font-bold text-[var(--color-brand-primary)]">
                  Preview interactive streak ({challengeDays.length}/14 marked):
                </div>
                <div className="mt-2.5 grid grid-cols-7 gap-2">
                  {Array.from({ length: 14 }, (_, idx) => idx + 1).map((day) => {
                    const active = challengeDays.includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => toggleChallengeDay(day)}
                        className={`font-mono h-10 rounded-[var(--radius-sm)] border text-xs font-bold transition-colors ${
                          active
                            ? "border-[var(--color-brand-primary)] bg-[var(--color-brand-primary)] text-white"
                            : "border-[var(--color-border-subtle)] bg-white text-[var(--color-ink-primary)]"
                        }`}
                      >
                        D{day}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="rounded-[var(--radius-lg)] border border-[var(--color-border-subtle)] bg-white p-4 lg:col-span-6">
                <img
                  src="/diagrams/v10-14-day-challenge-grid.svg"
                  alt="14-Day No-Emotional-Borrowing Challenge streak grid"
                  className="h-auto w-full"
                />
              </div>
            </div>
          </div>
        </Container>
      </SectionWrapper>

      {/* 8. DAY 30 TANGIBLE OUTCOMES */}
      <SectionWrapper surface="subtle" spacing="default">
        <Container className="max-w-6xl space-y-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-serif text-[length:var(--text-h2)] font-semibold text-[var(--color-ink-primary)]">
              Six Concrete Outputs You Hold on Day 30
            </h2>
            <p className="mt-2 text-sm text-[var(--color-ink-secondary)] sm:text-base">
              Move from scattered EMI confusion on Day 1 to structured, repeatable financial control on Day 30.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <ShowcaseImageCard
                image={THIR30_SHOWCASE_IMAGES.day30Control}
                className="mx-auto max-w-[430px] lg:max-w-none"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              {THIR30_DAY30_OUTPUTS.map((o) => (
                <div
                  key={o.num}
                  className="rounded-[var(--radius-lg)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-5 shadow-[var(--shadow-card)]"
                >
                  <div className="font-mono text-lg font-extrabold text-[var(--color-brand-primary)]">
                    #{o.num}
                  </div>
                  <h3 className="mt-1 font-serif text-lg font-semibold text-[var(--color-ink-primary)]">
                    {o.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--color-ink-secondary)] sm:text-sm">
                    {o.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </SectionWrapper>

      {/* 9. HONEST BOUNDARIES */}
      <SectionWrapper surface="canvas" spacing="default">
        <Container className="max-w-5xl space-y-6">
          <h2 className="text-center font-serif text-[length:var(--text-h2)] font-semibold text-[var(--color-ink-primary)]">
            Who It&apos;s For — And Honest Professional Boundaries
          </h2>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-[var(--radius-lg)] border border-[var(--color-status-success-border)] bg-[var(--color-status-success-bg)] p-5">
              <h3 className="flex items-center gap-2 font-serif text-lg font-semibold text-[var(--color-status-success-fg)]">
                <Target className="h-5 w-5" /> Built For You If:
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-[var(--color-ink-primary)]">
                <li>• You manage multiple Indian EMIs, cards, BNPL lines, or shop loans.</li>
                <li>• You want reducing-balance math aligned with Indian RBI KFS &amp; prepayment rules.</li>
                <li>• You prefer calm 15-minute daily actions instead of unrealistic promises.</li>
              </ul>
            </div>

            <div className="rounded-[var(--radius-lg)] border border-[var(--color-status-error-border)] bg-[var(--color-surface-brand-tint)] p-5">
              <h3 className="flex items-center gap-2 font-serif text-lg font-semibold text-[var(--color-brand-primary)]">
                <AlertTriangle className="h-5 w-5" /> Seek Direct Help First If:
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-[var(--color-ink-primary)]">
                <li>• You currently face court notices, SARFAESI/DRT filings, or cheque-bounce summons.</li>
                <li>• Essential food/rent exceeds net income (severe deficit or 30+ day overdue arrears).</li>
                <li>• Follow our Gate 1 triage steps and reach free <strong>NALSA (15100)</strong>, local RBI FLCs, or <strong>Tele-MANAS (14416)</strong>.</li>
              </ul>
            </div>
          </div>
        </Container>
      </SectionWrapper>

      {/* 10. COMPLETE ₹199 OFFER BOX */}
      <SectionWrapper id="offer" surface="subtle" spacing="default">
        <Container className="max-w-5xl">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <ShowcaseImageCard
                image={THIR30_SHOWCASE_IMAGES.offerDesk}
                className="mx-auto max-w-[420px] lg:max-w-none"
              />
            </div>

            <div className="rounded-[var(--radius-xl)] border-2 border-[var(--color-brand-primary)] bg-[var(--color-surface-card)] p-6 shadow-xl sm:p-8 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--color-border-subtle)] pb-4">
                <div>
                  <Badge tone="gold">Complete India Digital Edition · Instant Access</Badge>
                  <h2 className="mt-2 font-serif text-2xl font-semibold text-[var(--color-ink-primary)]">
                    {THIR30_OFFER.name}
                  </h2>
                </div>
                <div className="text-right">
                  <div className="font-serif text-3xl font-bold text-[var(--color-brand-primary)]">
                    ₹{THIR30_OFFER.priceInr}
                  </div>
                  <div className="text-xs text-[var(--color-ink-secondary)] line-through">
                    ₹{THIR30_OFFER.originalPriceInr}
                  </div>
                </div>
              </div>

              <ul className="mt-5 space-y-2.5 text-sm text-[var(--color-ink-primary)]">
                {THIR30_OFFER.inclusions.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-brand-primary)]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6">
                <Button size="lg" fullWidth onClick={triggerBuy}>
                  <span>Buy THIR30 &amp; Unlock Instant Download — ₹{THIR30_OFFER.priceInr}</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-center gap-4 text-xs text-[var(--color-ink-secondary)]">
                <span className="inline-flex items-center gap-1">
                  <Shield className="h-3.5 w-3.5 text-[var(--color-brand-primary)]" /> Saves PDF Directly From Thank-You Page
                </span>
                <span className="inline-flex items-center gap-1">
                  <FileSpreadsheet className="h-3.5 w-3.5 text-[var(--color-brand-primary)]" /> 5-Tab Excel Pack (.xlsx)
                </span>
                <span className="inline-flex items-center gap-1">
                  <Sparkles className="h-3.5 w-3.5 text-[var(--color-brand-primary)]" /> Swipe Flipbook + Audio + Tools
                </span>
              </div>
            </div>
          </div>
        </Container>
      </SectionWrapper>

      {/* 11. HONEST FAQ ACCORDION + FINAL CTA */}
      <SectionWrapper id="faq" surface="canvas" spacing="default">
        <Container variant="reading" className="space-y-8">
          <div className="text-center">
            <h2 className="font-serif text-[length:var(--text-h2)] font-semibold text-[var(--color-ink-primary)]">
              Honest Answers Before You Start
            </h2>
          </div>

          <Accordion
            defaultOpenFirst
            items={THIR30_HONEST_FAQS.map((f, i) => ({
              id: `faq-${i}`,
              question: f.q,
              answer: f.a,
            }))}
          />

          <div className="rounded-[var(--radius-xl)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-subtle)] p-6 text-center sm:p-8">
            <h3 className="font-serif text-2xl font-semibold text-[var(--color-ink-primary)]">
              Your next 30 days can be different. Start with one action today.
            </h3>
            <p className="mt-2 text-sm text-[var(--color-ink-secondary)]">
              Fifteen quiet minutes tonight. One list. Zero panic.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <Button size="lg" onClick={triggerBuy}>
                <span>Get THIR30 Workbook — ₹{THIR30_OFFER.priceInr}</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Link
                href="/contact"
                className="inline-flex min-h-[48px] items-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--color-border-control)] bg-white px-5 py-3 text-sm font-semibold text-[var(--color-ink-primary)]"
              >
                <PhoneCall className="h-4 w-4 text-[var(--color-brand-primary)]" /> Questions? Contact Support
              </Link>
            </div>
          </div>
        </Container>
      </SectionWrapper>
    </div>
  );
}
