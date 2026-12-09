export interface DailyActionMeta {
  day: number;
  week: number;
  title: string;
  metricPrompt: string;
  recommendedTool: "calculators" | "tracker" | "lender";
}

export interface ReaderChapterJump {
  label: string;
  sublabel: string;
  startPage: number;
  toolHint?: "calculators" | "tracker" | "lender";
}

export const THIR30_DAILY_ACTIONS: DailyActionMeta[] = [
  { day: 1, week: 1, title: "Face the Numbers", metricPrompt: "Total open accounts counted (#)", recommendedTool: "tracker" },
  { day: 2, week: 1, title: "Total Debt Reality", metricPrompt: "Regular Principal + Overdue Arrears (₹)", recommendedTool: "calculators" },
  { day: 3, week: 1, title: "Cost of Borrowing", metricPrompt: "Highest true APR across loans (%)", recommendedTool: "calculators" },
  { day: 4, week: 1, title: "EMI Burden Score", metricPrompt: "Debt Repayment Ratio (DRR %)", recommendedTool: "calculators" },
  { day: 5, week: 1, title: "Follow the Money", metricPrompt: "30-day UPI/card inflow vs outflow gap (₹)", recommendedTool: "tracker" },
  { day: 6, week: 1, title: "Find Money Leaks", metricPrompt: "Monthly leak × 12 annual cost (₹)", recommendedTool: "tracker" },
  { day: 7, week: 1, title: "Financial X-Ray", metricPrompt: "True Monthly Surplus or Deficit S (₹)", recommendedTool: "calculators" },
  { day: 8, week: 2, title: "Give Every Rupee a Job", metricPrompt: "Protected Survival Floor E + P + EMIs (₹)", recommendedTool: "calculators" },
  { day: 9, week: 2, title: "Subscription Kill Switch", metricPrompt: "Annual ₹ saved from cancelled mandates", recommendedTool: "tracker" },
  { day: 10, week: 2, title: "14-Day Borrowing Pause", metricPrompt: "Unlinked checkouts + 24h rule active (#)", recommendedTool: "tracker" },
  { day: 11, week: 2, title: "EMI Protection Calendar", metricPrompt: "Monthly salary vs EMI bounce gap (days)", recommendedTool: "lender" },
  { day: 12, week: 2, title: "Lifestyle Leak Detector", metricPrompt: "Top 2 realistic lifestyle swap savings (₹)", recommendedTool: "tracker" },
  { day: 13, week: 2, title: "Emergency Buffer", metricPrompt: "Stage-1 Starter Buffer target set (₹)", recommendedTool: "calculators" },
  { day: 14, week: 2, title: "New Monthly Cash Flow", metricPrompt: "Verified Additional Attack Fuel A (₹/mo)", recommendedTool: "calculators" },
  { day: 15, week: 3, title: "Understand Loan Types", metricPrompt: "Loans sorted into Bucket A/B/C (#)", recommendedTool: "calculators" },
  { day: 16, week: 3, title: "Avalanche Attack", metricPrompt: "Avalanche total future interest (₹)", recommendedTool: "calculators" },
  { day: 17, week: 3, title: "Snowball Momentum", metricPrompt: "Avalanche vs Snowball rupee delta (₹)", recommendedTool: "calculators" },
  { day: 18, week: 3, title: "Choose Laser Strategy", metricPrompt: "Locked Single Priority Target #1", recommendedTool: "calculators" },
  { day: 19, week: 3, title: "Prepayment Guide", metricPrompt: "Cut-Tenure net interest saved (₹)", recommendedTool: "calculators" },
  { day: 20, week: 3, title: "Talk to Your Lender", metricPrompt: "Written Ticket ID + +30d escalation date", recommendedTool: "lender" },
  { day: 21, week: 3, title: "Debt-Free Timeline", metricPrompt: "Projected closure month for Target #1", recommendedTool: "calculators" },
  { day: 22, week: 4, title: "Find Repayment Surplus", metricPrompt: "Month-1 ethical principal push (₹)", recommendedTool: "calculators" },
  { day: 23, week: 4, title: "Increase Money Power", metricPrompt: "90-day skill/extra income target (₹)", recommendedTool: "tracker" },
  { day: 24, week: 4, title: "Business/Variable Draw", metricPrompt: "Ring-fenced fixed monthly draw (₹)", recommendedTool: "tracker" },
  { day: 25, week: 4, title: "New Loan Prevention", metricPrompt: "Cooling-off + spouse/family firewall set", recommendedTool: "tracker" },
  { day: 26, week: 4, title: "Credit Report Audit", metricPrompt: "Annual Free FFCR downloaded + disputes (#)", recommendedTool: "lender" },
  { day: 27, week: 4, title: "Emergency Playbook", metricPrompt: "48-hour freeze plan + helplines saved", recommendedTool: "lender" },
  { day: 28, week: 4, title: "30-Day Results Audit", metricPrompt: "Principal retired + leak ₹ saved in 30d", recommendedTool: "tracker" },
  { day: 29, week: 4, title: "Next 90-Day Mission", metricPrompt: "Days 31–120 total attack scheduled (₹)", recommendedTool: "calculators" },
  { day: 30, week: 4, title: "Operating System", metricPrompt: "15-min Sunday weekly check-in time", recommendedTool: "tracker" },
];

export const THIR30_LENDER_SCRIPTS = [
  {
    id: "kfs",
    title: "Email #1 — Request KFS, Principal Split & Prepayment Clause",
    subject: "Request for Latest Key Fact Statement (KFS) & Loan Schedule – A/c [XXXX]",
    body: `Dear Customer Service Team,

Regarding my Loan Account [XXXX], please email within 7 working days:
1. My latest Key Fact Statement (KFS) and current sanction/renewal date,
2. Exact principal outstanding versus accrued interest/charges breakdown,
3. Current effective reducing-balance ROI (%) and interest-rate type (Fixed/Floating), and
4. Applicable part-prepayment and foreclosure charges under current RBI guidelines.

Please share a written Ticket Reference ID for this request.

Regards,
[Your Full Name] · [Registered Mobile]`,
  },
  {
    id: "tenure",
    title: "Email #2 — Confirm Part-Prepayment Cuts Tenure (Keep EMI Same)",
    subject: "Part-Prepayment Mode Confirmation (Reduce Tenure) – Loan A/c [XXXX]",
    body: `Dear Customer Service / Loan Servicing Team,

I intend to make a voluntary part-prepayment of ₹[Amount] toward Loan Account [XXXX] on [Date].

Before I initiate the transfer, please confirm in writing on this ticket that:
1. 100% of this payment adjusts immediately against outstanding principal (and is NOT parked as advance EMIs), and
2. My monthly EMI amount stays unchanged while remaining loan tenure reduces.

Kindly confirm applicable fee (if any) as per my sanction/renewal date and KFS.

Regards,
[Your Full Name] · [Registered Mobile]`,
  },
  {
    id: "hardship",
    title: "Email #3 — Calm Hardship / Due-Date Reset Request (Arrears Triage)",
    subject: "Written Request for Due-Date Alignment / Temporary Restructuring – A/c [XXXX]",
    body: `Dear Credit / Nodal Grievance Officer,

Due to a documented cash-flow disruption, my account [XXXX] has experienced temporary repayment strain. I am committed to regularizing payments transparently and protecting priority obligations.

Please place this written request on record:
1. Confirm any overdue break-up (principal vs penal interest/charges) in writing,
2. Confirm whether EMI auto-debit date can align with my salary/inflow date of [Day of Month], or share formal restructuring options under bank policy.

Per RBI Fair Practices guidelines, kindly keep all follow-ups between 08:00 AM and 07:00 PM on my registered number and send written updates here.

Regards,
[Your Full Name] · [Registered Mobile]`,
  },
];

export const THIR30_HELPLINES = [
  { name: "Tele-MANAS Mental Health (24×7 Free)", contact: "14416 / 1800-89-14416", note: "Govt of India · 20+ languages · Call first if debt panic or overwhelm feels heavy." },
  { name: "NALSA Free Legal Aid", contact: "15100 · nalsa.gov.in", note: "Free legal representation & Lok Adalat assistance on recovery/summons notices." },
  { name: "RBI Integrated Ombudsman (RB-IOS 2026)", contact: "14448 · cms.rbi.org.in", note: "Free escalation if written bank/NBFC grievance remains unresolved after 30 calendar days." },
  { name: "National Cybercrime / Extortion Apps", contact: "1930 · sachet.rbi.org.in", note: "Verify unregulated lending apps on RBI Sachet and report digital harassment/fraud immediately." },
];
