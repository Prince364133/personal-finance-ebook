export interface Thir30Video {
  id: string;
  title: string;
  description: string;
  src: string;
  /** Page ranges where this explainer is most relevant */
  pageRanges: [number, number][];
  chapterLabel: string;
}

export const THIR30_VIDEOS: Thir30Video[] = [
  {
    id: "loan-loop",
    title: "The Loan Loop, Animated",
    description:
      "Watch how one unbuffered expense snowballs into bigger EMIs — and exactly where Days 10–13 break the cycle.",
    src: "/videos/loan-loop.mp4",
    pageRanges: [
      [1, 8],
      [9, 10],
    ],
    chapterLabel: "System Blueprint",
  },
  {
    id: "money-laser",
    title: "MONEY LASER in 60 Seconds",
    description:
      "Scattered extra payments versus one focused beam: how the Money Laser method retires debt fastest.",
    src: "/videos/money-laser.mp4",
    pageRanges: [
      [5, 8],
      [20, 23],
      [45, 46],
    ],
    chapterLabel: "Repayment Engine",
  },
  {
    id: "snowball-avalanche",
    title: "Snowball vs Avalanche — Real Numbers",
    description:
      "Two payoff strategies, one verified ₹5,45,000 debt stack. See which order actually saves more interest.",
    src: "/videos/snowball-avalanche.mp4",
    pageRanges: [
      [45, 46],
      [50, 56],
    ],
    chapterLabel: "Week 3 · Days 17–21",
  },
  {
    id: "debt-roadmap",
    title: "From Last EMI to Wealth — The 90-Day Redirect",
    description:
      "What happens after the final EMI: the 30-day document rule and the 70/30 wealth redirect, animated.",
    src: "/videos/debt-roadmap.mp4",
    pageRanges: [
      [69, 75],
      [91, 93],
    ],
    chapterLabel: "Bonus · After the Last EMI",
  },
];

export function getVideoForPage(page: number): Thir30Video | null {
  for (const v of THIR30_VIDEOS) {
    if (v.pageRanges.some(([a, b]) => page >= a && page <= b)) return v;
  }
  return null;
}
