"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  Bookmark,
  Calculator,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Download,
  Layers,
  Lock,
  PhoneCall,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  getPageContext,
  THIR30_FREE_SAMPLE_MAX_PAGE,
  THIR30_TOTAL_PAGES,
} from "@/data/thir30-reader-index";
import { playDrawerOpenSound, playPageFlipSound } from "@/lib/thir30/page-sound";
import { getVideoForPage, THIR30_VIDEOS } from "@/data/thir30-videos";
import {
  Thir30ToolsDrawerContent,
  type ToolsDrawerTab,
} from "@/components/thir30/Thir30ToolsDrawerContent";

export interface Thir30FlipbookReaderProps {
  mode: "verified_buyer" | "owner_preview" | "free_sample";
  sessionId?: string;
  accessToken?: string;
}

export function Thir30FlipbookReader({
  mode,
  sessionId,
  accessToken,
}: Thir30FlipbookReaderProps) {
  const maxAllowedPage =
    mode === "free_sample" ? THIR30_FREE_SAMPLE_MAX_PAGE : THIR30_TOTAL_PAGES;

  const [currentPage, setCurrentPage] = useState(1);
  const [flipDirection, setFlipDirection] = useState<"next" | "prev" | null>(null);
  const [dragProgress, setDragProgress] = useState(0); // -1..1 during horizontal swipe drag
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [bookmarks, setBookmarks] = useState<number[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<ToolsDrawerTab>("calculators");
  const [twoPageDesktop, setTwoPageDesktop] = useState(false);
  const [videoOpen, setVideoOpen] = useState(false);
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);

  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const flipTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      const savedBm = window.localStorage.getItem("thir30_bookmarks_v1");
      if (savedBm) setBookmarks(JSON.parse(savedBm) as number[]);
    } catch {}
  }, []);

  const buildPageImageUrl = useCallback(
    (pageNum: number) => {
      const params = new URLSearchParams({ n: String(pageNum) });
      if (sessionId) params.set("session_id", sessionId);
      if (accessToken) params.set("access", accessToken);
      return `/api/page?${params.toString()}`;
    },
    [sessionId, accessToken],
  );

  // Preload adjacent pages so physical turns feel zero-latency
  useEffect(() => {
    const candidates = [currentPage - 1, currentPage + 1, currentPage + 2].filter(
      (n) => n >= 1 && n <= maxAllowedPage,
    );
    for (const p of candidates) {
      const img = new window.Image();
      img.src = buildPageImageUrl(p);
    }
  }, [currentPage, maxAllowedPage, buildPageImageUrl]);

  const turnPage = useCallback(
    (delta: number) => {
      const step = twoPageDesktop && delta % 2 === 0 ? delta : delta;
      const target = Math.min(Math.max(1, currentPage + step), maxAllowedPage);
      if (target === currentPage) return;

      const dir = target > currentPage ? "next" : "prev";
      setFlipDirection(dir);
      if (soundEnabled) {
        playPageFlipSound(dir);
      }

      if (flipTimeoutRef.current) window.clearTimeout(flipTimeoutRef.current);
      flipTimeoutRef.current = window.setTimeout(() => {
        setCurrentPage(target);
        setFlipDirection(null);
      }, 240);
    },
    [currentPage, maxAllowedPage, soundEnabled, twoPageDesktop],
  );

  const jumpDirectToPage = useCallback(
    (targetPage: number) => {
      const clamped = Math.min(Math.max(1, targetPage), maxAllowedPage);
      const dir = clamped >= currentPage ? "next" : "prev";
      setDrawerOpen(false);
      if (clamped !== currentPage && soundEnabled) playPageFlipSound(dir);
      setFlipDirection(dir);
      if (flipTimeoutRef.current) window.clearTimeout(flipTimeoutRef.current);
      flipTimeoutRef.current = window.setTimeout(() => {
        setCurrentPage(clamped);
        setFlipDirection(null);
      }, 200);
    },
    [currentPage, maxAllowedPage, soundEnabled],
  );

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        if (videoOpen) setVideoOpen(false);
        else if (drawerOpen) setDrawerOpen(false);
        return;
      }
      if (drawerOpen || videoOpen) return;
      if (e.key === "ArrowRight") turnPage(twoPageDesktop ? 2 : 1);
      else if (e.key === "ArrowLeft") turnPage(twoPageDesktop ? -2 : -1);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen, videoOpen, turnPage, twoPageDesktop]);

  function openToolsBottomSheet(tab: ToolsDrawerTab) {
    setDrawerTab(tab);
    setDrawerOpen(true);
    if (soundEnabled) playDrawerOpenSound();
  }

  function toggleBookmark(page: number) {
    setBookmarks((prev) => {
      const next = prev.includes(page)
        ? prev.filter((x) => x !== page)
        : [...prev, page].sort((a, b) => a - b);
      try {
        window.localStorage.setItem("thir30_bookmarks_v1", JSON.stringify(next));
      } catch {}
      return next;
    });
  }

  // Swipe / Horizontal Drag Handlers
  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    pointerStartRef.current = { x: e.clientX, y: e.clientY };
    setDragProgress(0);
  }
  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!pointerStartRef.current) return;
    const dx = e.clientX - pointerStartRef.current.x;
    const ratio = Math.max(-1, Math.min(1, dx / 220));
    setDragProgress(ratio);
  }
  function handlePointerUp(e: React.PointerEvent<HTMLDivElement>) {
    if (!pointerStartRef.current) return;
    const dx = e.clientX - pointerStartRef.current.x;
    const dy = Math.abs(e.clientY - pointerStartRef.current.y);
    pointerStartRef.current = null;
    setDragProgress(0);
    if (dy < 60) {
      if (dx <= -45) turnPage(twoPageDesktop ? 2 : 1);
      else if (dx >= 45) turnPage(twoPageDesktop ? -2 : -1);
    }
  }

  const ctxInfo = useMemo(() => getPageContext(currentPage), [currentPage]);
  const pageVideo = useMemo(() => getVideoForPage(currentPage), [currentPage]);
  const activeVideo =
    THIR30_VIDEOS.find((v) => v.id === activeVideoId) ?? pageVideo;
  const readProgress = Math.round((currentPage / THIR30_TOTAL_PAGES) * 100);
  const rightSpreadPage =
    twoPageDesktop && currentPage + 1 <= maxAllowedPage ? currentPage + 1 : null;

  const isBookmarked = bookmarks.includes(currentPage);

  return (
    <div className="flex min-h-[100dvh] flex-col bg-[#1B1618] text-white select-none">
      {/* TOP BAR — brand, reading progress, contextual tools */}
      <header className="sticky top-0 z-30 border-b border-[#3A2E33]/60 bg-[#1B1618]/95 backdrop-blur-md">
        {/* Reading progress beam */}
        <div
          aria-hidden="true"
          className="h-[3px] w-full bg-gradient-to-r from-[#A30F2D] via-[#E63B50] to-[#B58A4A] transition-[width] duration-300"
          style={{ width: `${readProgress}%` }}
        />
        <div className="px-3 py-2.5 sm:px-5">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <Link
                href={
                  mode === "verified_buyer" && sessionId
                    ? `/thank-you?session_id=${encodeURIComponent(sessionId)}`
                    : "/"
                }
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-2.5 text-xs font-semibold text-white/90 transition hover:border-[#B58A4A]/60 hover:bg-white/10"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-[#B58A4A]" />
                <span className="hidden sm:inline">
                  {mode === "verified_buyer" ? "Thank-You Vault" : "THIR30 Home"}
                </span>
              </Link>

              <div className="flex flex-col">
                <div className="flex items-center gap-2">
                  <span
                    className="font-serif text-lg font-semibold leading-none tracking-tight text-[#F3EDE8]"
                    style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}
                  >
                    THIR30
                  </span>
                  <span className="hidden text-[10px] font-medium uppercase tracking-[0.18em] text-[#B58A4A] sm:inline">
                    Break the Debt Cycle
                  </span>
                  {mode === "free_sample" && (
                    <span className="rounded-full border border-amber-300/40 bg-amber-400/15 px-2 py-0.5 text-[10px] font-bold text-amber-200">
                      6p Sample
                    </span>
                  )}
                </div>
                <div className="mt-1 flex items-center gap-2">
                  <span className="font-mono text-[11px] font-semibold text-white/85">
                    p. {currentPage}<span className="text-white/40">/{THIR30_TOTAL_PAGES}</span>
                  </span>
                  <span className="text-[10px] text-white/40">·</span>
                  <span className="truncate text-[11px] text-white/70">{ctxInfo.sectionLabel}</span>
                </div>
              </div>
            </div>

            {/* VALUE TOOL BUTTONS — open bottom sheet */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                data-testid="reader-btn-calculators"
                onClick={() => openToolsBottomSheet("calculators")}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold text-white shadow transition ${
                  ctxInfo.suggestedTool === "calculators"
                    ? "bg-[#E63B50] ring-2 ring-[#B58A4A]/70 hover:bg-[#A30F2D]"
                    : "bg-[#A30F2D] hover:bg-[#E63B50]"
                }`}
              >
                <Calculator className="h-3.5 w-3.5" />
                <span>Calculators</span>
                {ctxInfo.suggestedTool === "calculators" && (
                  <Sparkles className="h-3 w-3 text-[#E9D9B8]" />
                )}
              </button>

              <button
                type="button"
                data-testid="reader-btn-tracker"
                onClick={() => openToolsBottomSheet("tracker")}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold text-white transition ${
                  ctxInfo.suggestedTool === "tracker"
                    ? "border-[#B58A4A]/70 bg-[#B58A4A]/20 hover:bg-[#B58A4A]/30"
                    : "border-white/20 bg-white/5 hover:bg-white/15"
                }`}
              >
                <CalendarCheck className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">30-Day Tracker</span>
                <span className="sm:hidden">Tracker</span>
                {ctxInfo.suggestedTool === "tracker" && (
                  <Sparkles className="h-3 w-3 text-[#E9D9B8]" />
                )}
              </button>

              <button
                type="button"
                data-testid="reader-btn-lender"
                onClick={() => openToolsBottomSheet("lender")}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold text-white transition ${
                  ctxInfo.suggestedTool === "lender"
                    ? "border-[#B58A4A]/70 bg-[#B58A4A]/20 hover:bg-[#B58A4A]/30"
                    : "border-white/20 bg-white/5 hover:bg-white/15"
                }`}
              >
                <PhoneCall className="h-3.5 w-3.5" />
                <span className="hidden md:inline">Lender Scripts &amp; Shield</span>
                <span className="md:hidden">Scripts</span>
                {ctxInfo.suggestedTool === "lender" && (
                  <Sparkles className="h-3 w-3 text-[#E9D9B8]" />
                )}
              </button>

              <button
                type="button"
                data-testid="reader-btn-chapters"
                onClick={() => openToolsBottomSheet("chapters")}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/20 bg-white/5 px-2.5 py-1.5 text-xs font-bold text-white transition hover:bg-white/15"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Chapters</span>
              </button>

              {pageVideo && (
                <button
                  type="button"
                  data-testid="reader-btn-video"
                  onClick={() => setVideoOpen(true)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#B58A4A]/60 bg-gradient-to-r from-[#B58A4A]/25 to-[#E63B50]/20 px-3 py-1.5 text-xs font-bold text-[#E9D9B8] transition hover:from-[#B58A4A]/40 hover:to-[#E63B50]/30"
                >
                  <Clapperboard className="h-3.5 w-3.5" />
                  <span className="hidden lg:inline">Watch Explainer</span>
                  <span className="lg:hidden">Video</span>
                </button>
              )}

            <button
              type="button"
              onClick={() => setTwoPageDesktop((v) => !v)}
              title="Toggle 1-Page / 2-Page Book Spread"
              className="hidden min-h-[38px] items-center gap-1 rounded-lg border border-white/25 bg-white/10 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-white/20 lg:inline-flex"
            >
              <Layers className="h-3.5 w-3.5" />
              <span>{twoPageDesktop ? "1-Page" : "2-Page"}</span>
            </button>

            <button
              type="button"
              aria-label={isBookmarked ? "Remove Bookmark" : "Bookmark Page"}
              onClick={() => toggleBookmark(currentPage)}
              className={`inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border ${
                isBookmarked
                  ? "border-amber-400 bg-amber-400/20 text-amber-300"
                  : "border-white/25 bg-white/10 text-white hover:bg-white/20"
              }`}
            >
              <Bookmark className="h-4 w-4" />
            </button>

            <button
              type="button"
              aria-label={soundEnabled ? "Mute Page Flip Sound" : "Unmute Page Flip Sound"}
              onClick={() => setSoundEnabled((s) => !s)}
              className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-white/25 bg-white/10 px-2.5 text-xs font-bold text-white hover:bg-white/20"
            >
              {soundEnabled ? (
                <Volume2 className="h-4 w-4 text-emerald-300" />
              ) : (
                <VolumeX className="h-4 w-4 text-white/50" />
              )}
              <span className="hidden xl:inline">{soundEnabled ? "Sound On" : "Muted"}</span>
            </button>

            {mode === "verified_buyer" && sessionId && (
              <a
                href={`/api/download?session_id=${encodeURIComponent(sessionId)}&asset=pdf`}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-500"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Save PDF</span>
              </a>
            )}
          </div>
          </div>
        </div>
      </header>

      {/* INTERACTIVE 3D BOOK STAGE */}
      <main className="relative flex flex-1 flex-col items-center justify-center px-3 py-4 sm:px-6 sm:py-6">
        <p className="mb-2 text-center text-[11px] text-white/65">
          Swipe or drag to flip · <span className="text-[#B58A4A]">{ctxInfo.sectionLabel}</span> · {readProgress}% read
        </p>

        <div
          className="relative flex w-full max-w-6xl items-center justify-center gap-2 sm:gap-4"
          style={{ perspective: "2400px" }}
        >
          {/* Left Page Turn Control */}
          <button
            type="button"
            aria-label="Previous page"
            onClick={() => turnPage(twoPageDesktop ? -2 : -1)}
            disabled={currentPage <= 1}
            className="z-20 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/25 bg-[#252126]/90 text-white shadow-lg transition hover:bg-[#A30F2D] disabled:opacity-25 sm:h-12 sm:w-12"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>

          {/* 3D Animated Book Surface */}
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={() => {
              pointerStartRef.current = null;
              setDragProgress(0);
            }}
            data-testid="flipbook-stage"
            className="relative flex touch-pan-y items-center justify-center rounded-xl shadow-[0_24px_65px_rgba(0,0,0,0.65)]"
            style={{
              transformStyle: "preserve-3d",
              transform:
                flipDirection === "next"
                  ? "rotateY(-22deg) scale(0.985)"
                  : flipDirection === "prev"
                    ? "rotateY(22deg) scale(0.985)"
                    : dragProgress !== 0
                      ? `rotateY(${dragProgress * 18}deg)`
                      : "rotateY(0deg)",
              transformOrigin:
                flipDirection === "next"
                  ? "left center"
                  : flipDirection === "prev"
                    ? "right center"
                    : "center center",
              transition:
                dragProgress !== 0
                  ? "none"
                  : "transform 260ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          >
            {/* Dynamic Page-Curl Shadow Sheen while turning */}
            {(flipDirection || Math.abs(dragProgress) > 0.08) && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-10 rounded-xl"
                style={{
                  background:
                    flipDirection === "next" || dragProgress < 0
                      ? "linear-gradient(90deg, rgba(0,0,0,0.28) 0%, rgba(255,255,255,0.22) 38%, rgba(0,0,0,0.18) 100%)"
                      : "linear-gradient(270deg, rgba(0,0,0,0.28) 0%, rgba(255,255,255,0.22) 38%, rgba(0,0,0,0.18) 100%)",
                }}
              />
            )}

            <div className="flex overflow-hidden rounded-xl border border-white/20 bg-white">
              <div className="relative bg-white">
                <img
                  src={buildPageImageUrl(currentPage)}
                  alt={`THIR30 Workbook Page ${currentPage}`}
                  draggable={false}
                  className={`block max-h-[75dvh] w-auto object-contain ${
                    twoPageDesktop ? "lg:max-w-[440px] xl:max-w-[490px]" : "max-w-[84vw] sm:max-w-[540px]"
                  }`}
                />
                {/* Subtle left spine highlight */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 w-4 bg-gradient-to-r from-black/15 to-transparent"
                />
              </div>

              {rightSpreadPage && (
                <div className="relative hidden border-l border-[#E5DDE0] bg-white lg:block">
                  <img
                    src={buildPageImageUrl(rightSpreadPage)}
                    alt={`THIR30 Workbook Page ${rightSpreadPage}`}
                    draggable={false}
                    className="block max-h-[75dvh] w-auto object-contain lg:max-w-[440px] xl:max-w-[490px]"
                  />
                  {/* Realistic center crease shadow */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 w-6 bg-gradient-to-r from-black/20 to-transparent"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Right Page Turn Control */}
          <button
            type="button"
            aria-label="Next page"
            onClick={() => turnPage(twoPageDesktop ? 2 : 1)}
            disabled={currentPage >= maxAllowedPage}
            className="z-20 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/25 bg-[#252126]/90 text-white shadow-lg transition hover:bg-[#A30F2D] disabled:opacity-25 sm:h-12 sm:w-12"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </div>

        {/* Free Sample Upgrade Gate Banner when reaching sample boundary */}
        {mode === "free_sample" && currentPage >= THIR30_FREE_SAMPLE_MAX_PAGE && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E63B50]/60 bg-[#252126] px-4 py-3 text-xs sm:max-w-2xl">
            <div className="flex items-center gap-2">
              <Lock className="h-4 w-4 shrink-0 text-[#E63B50]" />
              <span>
                You reached the end of the 6-page free sample. Unlock all <strong>93 pages + PDF Download + Excel Kit</strong> for ₹199.
              </span>
            </div>
            <Link
              href="/#offer"
              className="rounded-lg bg-[#8f1d22] px-3.5 py-2 font-bold text-white hover:bg-[#6e1418]"
            >
              Unlock Full Book — ₹199
            </Link>
          </div>
        )}

        {/* Quick Page Scrubber Bar */}
        <div className="mt-4 w-full max-w-xl px-2">
          <div className="mb-1 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-white/50">
            <span>{ctxInfo.sectionLabel}</span>
            <span>{readProgress}%</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-[11px] text-white/70">p.1</span>
            <input
              type="range"
              min={1}
              max={maxAllowedPage}
              value={currentPage}
              onChange={(e) => jumpDirectToPage(Number(e.target.value))}
              aria-label="Page scrubber"
              className="h-1.5 flex-1 cursor-pointer accent-[#E63B50]"
            />
            <span className="font-mono text-[11px] text-white/70">p.{maxAllowedPage}</span>
          </div>
        </div>
      </main>

      {/* SLIDE-UP BOTTOM SHEET DRAWER (Opened by top buttons above the ebook) */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDrawerOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label="THIR30 Interactive Tools Drawer"
            data-testid="thir30-bottom-sheet"
            className="flex max-h-[84dvh] w-full max-w-4xl flex-col overflow-hidden rounded-t-2xl border-t border-x border-[#E5DDE0] bg-white text-[#252126] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#E5DDE0] bg-[#FAF8F9] px-4 py-3 sm:px-6">
              <div>
                <div className="mx-auto mb-1.5 h-1 w-10 rounded-full bg-[#D8CED2] sm:hidden" />
                <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#A30F2D]">
                  Built-In Interactive Ebook Tools · {ctxInfo.sectionLabel}
                </div>
                <h2 className="text-base font-extrabold text-[#252126]">
                  Live Calculators, Day Tracker &amp; RBI KFS Scripts
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close tools drawer"
                onClick={() => setDrawerOpen(false)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5DDE0] bg-white text-[#252126] hover:bg-[#FFF2F3]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-6">
              <Thir30ToolsDrawerContent
                activeTab={drawerTab}
                onChangeTab={setDrawerTab}
                currentDay={ctxInfo.dayNumber}
                onJumpToPage={jumpDirectToPage}
              />
            </div>
          </section>
        </div>
      )}

      {/* VIDEO EXPLAINER MODAL */}
      {videoOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setVideoOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label="THIR30 Video Explainers"
            data-testid="thir30-video-modal"
            className="flex max-h-[88dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#B58A4A]/40 bg-[#1B1618] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 sm:px-5">
              <div>
                <div className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#B58A4A]">
                  Animated Explainers · {activeVideo?.chapterLabel ?? "All Chapters"}
                </div>
                <h2 className="text-base font-bold text-white">
                  {activeVideo?.title ?? "THIR30 Video Library"}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close video modal"
                onClick={() => setVideoOpen(false)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white hover:bg-white/15"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-5">
              {activeVideo && (
                <div className="mb-4 overflow-hidden rounded-xl border border-white/10 bg-black">
                  <video
                    key={activeVideo.id}
                    src={activeVideo.src}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="aspect-video w-full"
                  />
                  <p className="px-3 py-2 text-xs text-white/70">{activeVideo.description}</p>
                </div>
              )}

              <div className="grid gap-2 sm:grid-cols-2">
                {THIR30_VIDEOS.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setActiveVideoId(v.id)}
                    className={`rounded-xl border px-3 py-2.5 text-left transition ${
                      activeVideo?.id === v.id
                        ? "border-[#B58A4A]/70 bg-[#B58A4A]/15"
                        : "border-white/10 bg-white/5 hover:bg-white/10"
                    }`}
                  >
                    <div className="flex items-center gap-2 text-xs font-bold text-white">
                      <Clapperboard className="h-3.5 w-3.5 text-[#B58A4A]" />
                      {v.title}
                    </div>
                    <div className="mt-0.5 text-[10px] uppercase tracking-wider text-white/50">
                      {v.chapterLabel}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
