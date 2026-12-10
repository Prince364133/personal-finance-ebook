import type { ReaderChapterJump } from "@/data/thir30-tools";

export const THIR30_TOTAL_PAGES = 93;
export const THIR30_FREE_SAMPLE_MAX_PAGE = 6;

export const THIR30_CHAPTER_JUMPS: ReaderChapterJump[] = [
  { label: "Cover & Orientation", sublabel: "Welcome & Honest Scope (pp. 1–4)", startPage: 1 },
  { label: "System Blueprint", sublabel: "Loan Loop, MONEY LASER & Scorecard (pp. 5–8)", startPage: 5, toolHint: "tracker" },
  { label: "Week 1 · Financial Truth", sublabel: "Days 01–07 · Financial X-Ray (pp. 9–23)", startPage: 9, toolHint: "calculators" },
  { label: "Week 2 · Money Reset", sublabel: "Days 08–14 · AutoPay & 14d Challenge (pp. 24–39)", startPage: 24, toolHint: "tracker" },
  { label: "Week 3 · Repayment Engine", sublabel: "Days 15–21 · Avalanche, KFS & Lender (pp. 40–56)", startPage: 40, toolHint: "calculators" },
  { label: "Week 4 · Execution System", sublabel: "Days 22–30 · Surplus, CIBIL & 90d Plan (pp. 57–75)", startPage: 57, toolHint: "lender" },
  { label: "Printable 14-Sheet Toolkit", sublabel: "Master Trackers, Scripts & Helplines (pp. 76–90)", startPage: 76, toolHint: "lender" },
  { label: "Bonus · After the Last EMI", sublabel: "NDC, 30-Day Deeds Rule & Redirect (pp. 91–93)", startPage: 91, toolHint: "lender" },
];

export interface PageContextInfo {
  page: number;
  sectionLabel: string;
  dayNumber: number | null;
  suggestedTool: "calculators" | "tracker" | "lender";
}

export function getPageContext(pageNumber: number): PageContextInfo {
  const p = Math.min(Math.max(1, pageNumber), THIR30_TOTAL_PAGES);
  if (p <= 8) {
    return { page: p, sectionLabel: "Front Matter & System Blueprint", dayNumber: null, suggestedTool: "tracker" };
  }
  if (p <= 23) {
    // Pages 9..23 cover Days 1..7 (2-3 pages per day)
    const dayMap: Record<number, number> = {
      9: 1, 10: 1,
      11: 2, 12: 2,
      13: 3, 14: 3, 15: 3,
      16: 4, 17: 4,
      18: 5, 19: 5,
      20: 6, 21: 6,
      22: 7, 23: 7,
    };
    const d = dayMap[p] ?? 1;
    return { page: p, sectionLabel: `Week 1 · Day ${String(d).padStart(2, "0")}`, dayNumber: d, suggestedTool: d === 5 || d === 6 ? "tracker" : "calculators" };
  }
  if (p <= 39) {
    const dayMap: Record<number, number> = {
      24: 8, 25: 8,
      26: 9, 27: 9,
      28: 10, 29: 10, 30: 10, 31: 10,
      32: 11, 33: 11,
      34: 12, 35: 12,
      36: 13, 37: 13,
      38: 14, 39: 14,
    };
    const d = dayMap[p] ?? 8;
    return {
      page: p,
      sectionLabel: `Week 2 · Day ${String(d).padStart(2, "0")}`,
      dayNumber: d,
      suggestedTool: d === 11 ? "lender" : d === 13 || d === 14 ? "calculators" : "tracker",
    };
  }
  if (p <= 56) {
    const dayMap: Record<number, number> = {
      40: 15, 41: 15,
      42: 16, 43: 16, 44: 16,
      45: 17, 46: 17,
      47: 18, 48: 18, 49: 18,
      50: 19, 51: 19,
      52: 20, 53: 20, 54: 20,
      55: 21, 56: 21,
    };
    const d = dayMap[p] ?? 15;
    return {
      page: p,
      sectionLabel: `Week 3 · Day ${String(d).padStart(2, "0")}`,
      dayNumber: d,
      suggestedTool: d === 20 ? "lender" : "calculators",
    };
  }
  if (p <= 75) {
    const dayMap: Record<number, number> = {
      57: 22, 58: 22,
      59: 23, 60: 23,
      61: 24, 62: 24,
      63: 25, 64: 25,
      65: 26, 66: 26,
      67: 27, 68: 27,
      69: 28, 70: 28, 71: 28,
      72: 29, 73: 29,
      74: 30, 75: 30,
    };
    const d = dayMap[p] ?? 22;
    return {
      page: p,
      sectionLabel: `Week 4 · Day ${String(d).padStart(2, "0")}`,
      dayNumber: d,
      suggestedTool: d === 26 || d === 27 ? "lender" : d === 22 || d === 29 ? "calculators" : "tracker",
    };
  }
  if (p <= 90) {
    return { page: p, sectionLabel: "Printable 14-Sheet Toolkit & Helplines", dayNumber: null, suggestedTool: "lender" };
  }
  return { page: p, sectionLabel: "Bonus · After the Last EMI", dayNumber: null, suggestedTool: "lender" };
}
