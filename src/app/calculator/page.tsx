import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import { DebtCalculatorPageClient } from "@/components/thir30/DebtCalculatorPageClient";

export const metadata: Metadata = buildPageMetadata({
  title: "Free Indian Debt, Avalanche & Prepayment Calculator",
  description:
    "Calculate your Debt Repayment Ratio (DRR %), compare Avalanche vs Snowball savings, Cut Tenure vs Cut EMI prepayments, and Credit Card 5% Minimum-Due traps.",
  path: "/calculator",
});

export default function CalculatorPage() {
  return <DebtCalculatorPageClient />;
}
