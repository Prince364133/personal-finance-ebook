export interface ShowcaseImageMeta {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
  badge?: string;
}

export const THIR30_SHOWCASE_IMAGES = {
  hero: {
    src: "/images/showcase/hero-break-debt-cycle.jpg",
    width: 819,
    height: 1024,
    alt: "THIR30: Break the Debt Cycle — The 30-Day Money Laser System digital workbook for Indian loans and EMIs (₹199)",
    caption:
      "The 30-Day Money Laser System — understand your total debt, spot monthly leaks, and build a realistic 90-day plan.",
    badge: "India ₹ Edition",
  },
  problemMirror: {
    src: "/images/showcase/loans-controlling-life.jpg",
    width: 819,
    height: 1024,
    alt: "Are your loans controlling your life? Personal Loan EMI, Credit Card Bill, and Home Loan statements alongside the THIR30 workbook",
    caption:
      "Seeing every personal loan, credit card bill, and home loan statement in one calm system ends monthly guesswork.",
    badge: "Day 01 Clarity",
  },
  loanLoop: {
    src: "/images/showcase/loan-loop-30-day-journey.jpg",
    width: 935,
    height: 1024,
    alt: "Stuck in the Loan Loop infographic and The 30-Day Journey from Week 1 Know Your Numbers to Week 4 Execute and Stay Consistent",
    caption:
      "How Weeks 1–4 break the EMI -> Credit Card -> Personal Loan -> Higher Interest cycle.",
    badge: "30-Day Journey",
  },
  fourWeekSystem: {
    src: "/images/showcase/workbook-30-actions-system.jpg",
    width: 819,
    height: 1024,
    alt: "THIR30 30 Days, 30 Actions, A Smarter Repayment Plan workbook covering Home Loan EMI, Car Loan EMI, and Personal Loan schedules",
    caption:
      "30 daily 15-minute modules covering Home, Car, Personal & Credit Card EMIs without spreadsheet overwhelm.",
    badge: "30 Days · 30 Actions",
  },
  toolkit: {
    src: "/images/showcase/toolkit-worksheets-roadmap.jpg",
    width: 819,
    height: 1024,
    alt: "THIR30 toolkit worksheets including Debt Tracker, Monthly Budget, EMI Calendar, Money Leak Detector, Repayment Strategy, and 90-Day Roadmap",
    caption:
      "All 6 core worksheets and calculators inside your PDF workbook, 5-Tab Excel kit, and interactive Flipbook drawer.",
    badge: "Complete Toolkit",
  },
  day30Control: {
    src: "/images/showcase/loan-confusion-to-control.jpg",
    width: 819,
    height: 1024,
    alt: "Before and after comparison from Loan Confusion to Financial Control with THIR30: Stop Guessing, Start Planning",
    caption:
      "Stop guessing across scattered EMIs — walk out of Day 30 with a clear, prioritized financial control plan.",
    badge: "Day 1 -> Day 30",
  },
  offerDesk: {
    src: "/images/showcase/offer-desk-edition.jpg",
    width: 819,
    height: 1024,
    alt: "THIR30 digital workbook edition on a clean desk alongside calculator and My Financial Plan checklist for ₹199",
    caption:
      "One-time ₹199 digital edition: instant 93-page PDF, 5-tab Excel calculators, and 3D swipe flipbook access.",
    badge: "₹199 One-Time",
  },
} as const satisfies Record<string, ShowcaseImageMeta>;

export interface WeekPreview {
  week: number;
  title: string;
  daysRange: string;
  summary: string;
  highlights: { day: string; title: string; deliverable: string }[];
}

export const THIR30_PROBLEM_MIRROR_POINTS = [
  "Multiple EMIs hit your bank account before Week 2 finishes.",
  "You know the monthly EMI numbers, not the true APR or total rupee interest across years.",
  "One unexpected repair or clinic bill forces another BNPL click, card swipe, or quick loan.",
  "Opening bank or UPI statements feels heavy, so looking at the full picture gets postponed.",
  "Trying to pay extra randomly across three loans leaves balances feeling frozen.",
];

export const THIR30_MONEY_LASER_STAGES = [
  { step: "01", name: "Discover", desc: "Face every loan, card, arrears tag & UPI leak without judgement (Week 1)." },
  { step: "02", name: "Control", desc: "Protect rent, food & health insurance first; kill silent auto-debits (Week 2)." },
  { step: "03", name: "Strategise", desc: "Choose one Priority Target via Avalanche vs Quick-Win math & KFS check (Week 3)." },
  { step: "04", name: "Execute", desc: "Install business/irregular firewalls, credit report checks & crisis rules (Week 4)." },
  { step: "05", name: "Stay Consistent", desc: "Lock 15-min Sunday check-ins across your Days 31–120 roadmap." },
];

export const THIR30_WEEKS_DATA: WeekPreview[] = [
  {
    week: 1,
    title: "Financial Truth",
    daysRange: "Days 01–07",
    summary: "Replace vague dread with a clean one-page Financial X-Ray in 15–20 minutes daily.",
    highlights: [
      { day: "Day 01–02", title: "Face Numbers & Reality", deliverable: "Consolidated Principal + Separated Arrears" },
      { day: "Day 03", title: "Cost of Borrowing", deliverable: "KFS APR & Minimum-Due (338-mo trap check)" },
      { day: "Day 04", title: "EMI Burden Score", deliverable: "Personal Debt Repayment Ratio (DRR %)" },
      { day: "Day 05–07", title: "Cash Map & X-Ray", deliverable: "True Monthly Surplus / Deficit (S)" },
    ],
  },
  {
    week: 2,
    title: "Money Reset",
    daysRange: "Days 08–14",
    summary: "Stop invisible UPI leaks, protect due dates from bounce charges, and pause stress credit.",
    highlights: [
      { day: "Day 08", title: "Give Every Rupee a Job", deliverable: "Protected Baseline Floor (E + P + EMIs)" },
      { day: "Day 09", title: "Subscription Kill Switch", deliverable: "Revoked UPI AutoPay & annual ₹ saved" },
      { day: "Day 10", title: "14-Day Borrowing Challenge", deliverable: "Unlinked 1-click checkout + 24h wait rule" },
      { day: "Day 11–14", title: "EMI Calendar & Buffer", deliverable: "Stage-1 Mini-Buffer + Attack Fuel (A)" },
    ],
  },
  {
    week: 3,
    title: "Repayment Engine",
    daysRange: "Days 15–21",
    summary: "Aim 100% of verified surplus at one Priority Loan using Indian contract & RBI rules.",
    highlights: [
      { day: "Day 15", title: "Understand Loan Types", deliverable: "Separate 40% cards from 9% home & MSME" },
      { day: "Day 16–18", title: "Avalanche vs Snowball", deliverable: "Locked Priority Target #1 via 5-Gate Tree" },
      { day: "Day 19", title: "Prepayment Guide", deliverable: "Jan 1, 2026 KFS Check + Tenure vs EMI Cut" },
      { day: "Day 20–21", title: "Lender Scripts & Timeline", deliverable: "Written Ticket Log + Real Exit Months" },
    ],
  },
  {
    week: 4,
    title: "Execution System",
    daysRange: "Days 22–30",
    summary: "Lock irregular income boundaries, verify free credit reports, and launch Days 31–120.",
    highlights: [
      { day: "Day 22–23", title: "Surplus Boost & Income", deliverable: "Ethical Month-1 Principal Push (+₹500–₹2k+)" },
      { day: "Day 24", title: "Business / Variable Draw", deliverable: "GST/Supplier Hub vs Fixed Home Draw" },
      { day: "Day 25–27", title: "Prevention, Bureau & Crisis", deliverable: "Annual Free FFCR Audit + 48h Playbook" },
      { day: "Day 28–30", title: "Results & 90-Day Mission", deliverable: "Days 31–120 Plan + Sunday 15-Min Check" },
    ],
  },
];

export const THIR30_TOOLKIT_CARDS = [
  { title: "Master Debt Tracker", metric: "D = Regular + Arrears", svg: "/diagrams/v05-debt-stack-bars.svg" },
  { title: "EMI Protection Calendar", metric: "Zero NACH Bounces", svg: "/diagrams/v11-emi-calendar-layout.svg" },
  { title: "Snowball vs Avalanche Sheet", metric: "Exact ₹ Interest Delta", svg: "/diagrams/v15-snowball-vs-avalanche-curves.svg" },
  { title: "4-Bucket Priority Budget", metric: "Essentials Protected First", svg: "/diagrams/v02-money-flow-map.svg" },
  { title: "Money Leak Detector", metric: "Annual ×12 Reveal", svg: "/diagrams/v07-leak-categories-grid.svg" },
  { title: "Starter Buffer Thermometer", metric: "Stage 1 -> 2 -> 3", svg: "/diagrams/v12-emergency-buffer-ladder.svg" },
  { title: "90-Day Execution Roadmap", metric: "Days 31–120 Rollover", svg: "/diagrams/v24-90-day-roadmap-columns.svg" },
];

export const THIR30_DAY30_OUTPUTS = [
  { num: "01", title: "Complete Debt Dashboard", desc: "All loans, separated overdue penalties, effective APR & sanction dates." },
  { num: "02", title: "Monthly Money Map", desc: "Four-bucket allocation protecting food, rent, health cover & minimums." },
  { num: "03", title: "Monthly Leak Report", desc: "Cancelled silent mandates + realistic top-2 lifestyle swaps." },
  { num: "04", title: "Locked Repayment Strategy", desc: "One clear Priority Target backed by Snowball vs. Avalanche math." },
  { num: "05", title: "Lender Action Log", desc: "Written KFS, tenure-cut, due-date shift & escalation references." },
  { num: "06", title: "90-Day Repayment Roadmap", desc: "Exact Days 31–120 transfer dates + 15-min Sunday maintenance habit." },
];

export const THIR30_HONEST_FAQS = [
  {
    q: "Will I be debt-free in 30 days?",
    a: "Not necessarily — and we will never pretend otherwise. If you carry a ₹25 lakh home loan or multi-year personal loans, 30 days will not wipe them out. In 30 days you WILL map every rupee owed, cut silent spending leaks, lock the cheapest mathematically checked repayment target, and run an actionable 90-day repayment plan.",
  },
  {
    q: "How do I receive the Ebook, Swipe Flipbook & Built-in Tools after buying?",
    a: "Right after ₹199 payment confirmation via 180 Pay, you automatically land on your verified Thank-You page where two modes unlock exclusively for your order: (1) direct device download of the 93-page PDF Workbook + 5-Tab Excel Calculators, and (2) the Interactive Page-Flip Reader featuring swipe/corner page-turn animations, paper-flip sound effects, top toolbar buttons, and a slide-up bottom sheet housing all live calculators & trackers.",
  },
  {
    q: "Does this cover Home Loans, Car Loans, Credit Cards & Business MSME Debt?",
    a: "Yes. Day 15 explicitly separates toxic 39%+ revolving credit cards from fixed-rate auto/personal loans, floating home loans, and MSME cash-flow debt, plus checks RBI's Jan 1, 2026 prepayment fee scope against your Key Facts Statement (KFS).",
  },
  {
    q: "Do I need financial or Excel expertise?",
    a: "Zero. Every calculation uses four simple steps explained in plain English, plus both browser-based interactive tools inside the bottom-sheet drawer and formula-locked 5-Tab Excel spreadsheets.",
  },
  {
    q: "What if I already have 30+ day overdue dues or recovery notices?",
    a: "THIR30 includes a dedicated Gate 1 Severe Arrears Triage protocol (Days 04, 20 & 27): it instructs you to pause voluntary extra prepayments, protect food/rent/minimums first, use written lender hardship scripts, and points directly to free NALSA legal aid (15100), RBI Ombudsman (14448 / cms.rbi.org.in), and Tele-MANAS (14416).",
  },
];
