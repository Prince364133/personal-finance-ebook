function cleanEnv(value: string | undefined): string {
  return (value ?? "").replace(/^\uFEFF/, "").trim();
}

const rawSupportEmail = cleanEnv(process.env.NEXT_PUBLIC_SUPPORT_EMAIL) || "support@thir30.in";
const rawSiteUrl = cleanEnv(process.env.NEXT_PUBLIC_SITE_URL) || "http://localhost:3000";
const rawCheckoutFlag = cleanEnv(process.env.NEXT_PUBLIC_CHECKOUT_ENABLED) || "true";
const rawOneEightyClientId = cleanEnv(process.env.NEXT_PUBLIC_180_CLIENT_ID);

export interface NavItem {
  label: string;
  href: string;
}

export interface FooterColumn {
  heading: string;
  links: readonly NavItem[];
}

export const THIR30_OFFER = {
  id: "thir30-workbook",
  slug: "thir30-break-the-debt-cycle",
  name: "THIR30: Break the Debt Cycle",
  subtitle: "The 30-Day Money Laser Workbook & Interactive Tools Kit",
  priceInr: 199,
  originalPriceInr: 799,
  currency: "INR" as const,
  pagesCount: 93,
  inclusions: [
    "93-page fillable A4 Digital Workbook PDF saved directly to your device",
    "Interactive 3D Swipe Page-Flip Reader with paper-turn audio & slide-up Calculators Drawer",
    "5-Tab Verified Indian Debt Calculators (.xlsx) — DRR, Snowball vs Avalanche, Prepayment & MAD",
    "Built-in 30-Day Progress Tracker + RBI KFS & Lender Escalation Scripts",
  ],
} as const;

export const siteConfig = {
  brandName: "THIR30",
  fullBrandTitle: "THIR30: Break the Debt Cycle",
  tagline: "30 days. 30 actions. One smarter repayment plan.",
  description:
    "Know every rupee you owe, stop silent monthly cash leaks, choose what to pay first under Indian KFS rules, and build a verified 90-day repayment plan in 15–20 minutes daily.",
  siteUrl: rawSiteUrl.replace(/\/+$/, ""),
  locale: "en_IN",
  language: "en-IN",
  targetCurrency: "INR" as const,
  supportEmail: rawSupportEmail,
  isSupportEmailConfigured: Boolean(rawSupportEmail),
  checkoutEnvFlagEnabled: rawCheckoutFlag === "true",
  oneEightyClientId: rawOneEightyClientId,

  primaryNav: [
    { label: "30-Day System", href: "/#inside" },
    { label: "Free Calculator", href: "/calculator" },
    { label: "Swipe Reader (6p)", href: "/reader" },
    { label: "Contact", href: "/contact" },
  ] satisfies readonly NavItem[],

  footerColumns: [
    {
      heading: "THIR30 System",
      links: [
        { label: "Workbook Overview", href: "/" },
        { label: "The 5-Stage Laser Method", href: "/#method" },
        { label: "Free Indian Debt Calculator", href: "/calculator" },
        { label: "6-Page Swipe Reader Sample", href: "/reader" },
      ],
    },
    {
      heading: "Reader Support",
      links: [
        { label: "Honest FAQ", href: "/#faq" },
        { label: "Contact & Lender Queries", href: "/contact" },
        { label: "Already Purchased? Verify Order", href: "/thank-you" },
      ],
    },
    {
      heading: "Policies & Terms",
      links: [
        { label: "Terms & Disclaimer", href: "/terms" },
        { label: "Privacy Policy", href: "/privacy" },
        { label: "Digital Delivery Policy", href: "/delivery-policy" },
        { label: "Refund Policy", href: "/refund-policy" },
      ],
    },
  ] satisfies readonly FooterColumn[],
} as const;
