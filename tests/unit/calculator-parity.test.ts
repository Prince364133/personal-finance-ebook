import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  amortisationSchedule,
  comparePrepaymentOptions,
  compareSnowballVsAvalanche,
  creditCardMadSimulation,
  debtRepaymentRatio,
  flatRateToEffectiveApr,
  monthlySurplusAndCapacity,
  totalDebtSummary,
  type DebtAccountInput,
} from "@/lib/thir30/debt-calc";

interface PersonaRaw {
  id: string;
  name: string;
  net_monthly_income: number;
  essentials: number;
  obligatory_other: number;
  buffer_allocation: number;
  living_cap: number;
  debts: {
    name: string;
    category: string;
    principal: number;
    annual_rate_pct: number;
    monthly_due: number;
    overdue_arrears: number;
  }[];
}

const rootDataDir = path.resolve(__dirname, "../../data");
const personasJson = JSON.parse(
  readFileSync(path.join(rootDataDir, "personas.json"), "utf8"),
) as { personas: PersonaRaw[] };
const verifiedJson = JSON.parse(
  readFileSync(path.join(rootDataDir, "verified_numbers.json"), "utf8"),
) as {
  personas: Record<
    string,
    {
      debt_totals: Record<string, string>;
      drr: { drr_pct: string; band: string; warning: string };
      cash_flow: { true_surplus: string; additional_repayment_capacity: string; is_deficit: string };
      triage_required: boolean;
      avalanche_months: number | null;
      avalanche_interest: string | null;
      snowball_months: number | null;
      snowball_interest: string | null;
      interest_saved_avalanche: string | null;
    }
  >;
  special_worked_models: {
    rohan_card_110k_mad_vs_7000: {
      mad_months: number;
      mad_capped: boolean;
      mad_interest_gst: string;
      mad_total_paid: string;
      fixed_months: number;
      fixed_interest_gst: string;
      fixed_total_paid: string;
    };
    karthik_flat_9_5_to_effective: {
      quoted_flat_emi: string;
      effective_reducing_apr_pct: string;
      multiplier_vs_flat: string;
    };
    vikram_home_25L_year1: {
      emi: string;
      year1_interest: string;
      year1_principal: string;
      prepay_2L_months_saved: number;
      prepay_2L_interest_saved: string;
    };
  };
};

describe("TypeScript debt calculator parity with Python calc/core.py", () => {
  it("matches all 7 personas (P-1 through P-7) within <= â‚¹0.05", () => {
    for (const p of personasJson.personas) {
      const expected = verifiedJson.personas[p.id];
      expect(expected).toBeDefined();

      const debts: DebtAccountInput[] = p.debts.map((d) => ({
        name: d.name,
        category: d.category,
        principal: d.principal,
        annualRatePct: d.annual_rate_pct,
        monthlyDue: d.monthly_due,
        overdueArrears: d.overdue_arrears,
      }));

      const tot = totalDebtSummary(debts);
      expect(tot.regularPrincipal).toBeCloseTo(Number(expected.debt_totals.regular_principal), 2);
      expect(tot.overdueArrears).toBeCloseTo(Number(expected.debt_totals.overdue_arrears), 2);
      expect(tot.totalDebt).toBeCloseTo(Number(expected.debt_totals.total_debt), 2);
      expect(tot.totalMonthlyDues).toBeCloseTo(Number(expected.debt_totals.total_monthly_dues), 2);

      const drr = debtRepaymentRatio(tot.totalMonthlyDues, p.net_monthly_income);
      expect(drr.drrPct).toBeCloseTo(Number(expected.drr.drr_pct), 1);
      expect(drr.band).toBe(expected.drr.band);
      expect(String(drr.warning)).toBe(expected.drr.warning.toLowerCase());

      const sur = monthlySurplusAndCapacity(
        p.net_monthly_income,
        p.essentials,
        tot.totalMonthlyDues,
        p.obligatory_other,
        p.buffer_allocation,
        p.living_cap,
      );
      expect(sur.trueSurplus).toBeCloseTo(Number(expected.cash_flow.true_surplus), 2);
      expect(sur.additionalRepaymentCapacity).toBeCloseTo(
        Number(expected.cash_flow.additional_repayment_capacity),
        2,
      );
      expect(String(sur.isDeficit)).toBe(expected.cash_flow.is_deficit.toLowerCase());

      const triage = sur.isDeficit || tot.overdueArrears > 0;
      expect(triage).toBe(expected.triage_required);

      if (!triage) {
        const strat = compareSnowballVsAvalanche(
          debts,
          Math.max(2000, sur.additionalRepaymentCapacity),
        );
        expect(strat.avalanche.totalMonths).toBe(expected.avalanche_months);
        expect(Math.abs(strat.avalanche.totalInterest - Number(expected.avalanche_interest))).toBeLessThanOrEqual(0.05);
        expect(strat.snowball.totalMonths).toBe(expected.snowball_months);
        expect(Math.abs(strat.snowball.totalInterest - Number(expected.snowball_interest))).toBeLessThanOrEqual(0.05);
        expect(
          Math.abs(strat.interestSavedAvalancheVsSnowball - Number(expected.interest_saved_avalanche)),
        ).toBeLessThanOrEqual(0.05);
      }
    }
  });

  it("matches Rohan 338-month MAD trap, Karthik 9.5% flat APR, and Vikram 25L prepayment models", () => {
    const { rohan_card_110k_mad_vs_7000, karthik_flat_9_5_to_effective, vikram_home_25L_year1 } =
      verifiedJson.special_worked_models;

    const mad = creditCardMadSimulation(110000, 3.3, 18, 7000, 5, 200, 360);
    expect(mad.minimumDueOnly.months).toBe(rohan_card_110k_mad_vs_7000.mad_months);
    expect(mad.minimumDueOnly.cappedAtMax).toBe(rohan_card_110k_mad_vs_7000.mad_capped);
    expect(
      Math.abs(mad.minimumDueOnly.totalInterestAndGst - Number(rohan_card_110k_mad_vs_7000.mad_interest_gst)),
    ).toBeLessThanOrEqual(0.25);
    expect(mad.fixedPayment.months).toBe(rohan_card_110k_mad_vs_7000.fixed_months);
    expect(
      Math.abs(mad.fixedPayment.totalInterestAndGst - Number(rohan_card_110k_mad_vs_7000.fixed_interest_gst)),
    ).toBeLessThanOrEqual(0.05);

    const flat = flatRateToEffectiveApr(420000, 9.5, 48);
    expect(flat.quotedFlatEmi).toBeCloseTo(Number(karthik_flat_9_5_to_effective.quoted_flat_emi), 2);
    expect(flat.effectiveReducingAprPct).toBeCloseTo(
      Number(karthik_flat_9_5_to_effective.effective_reducing_apr_pct),
      2,
    );
    expect(flat.multiplierVsFlat).toBeCloseTo(
      Number(karthik_flat_9_5_to_effective.multiplier_vs_flat),
      2,
    );

    const home = amortisationSchedule(2500000, 8.75, 216);
    expect(home.emi).toBeCloseTo(Number(vikram_home_25L_year1.emi), 2);
    const y1Int = home.schedule.slice(0, 12).reduce((a, r) => a + r.interest, 0);
    const y1Prin = home.schedule.slice(0, 12).reduce((a, r) => a + r.principal, 0);
    expect(Math.abs(y1Int - Number(vikram_home_25L_year1.year1_interest))).toBeLessThanOrEqual(0.05);
    expect(Math.abs(y1Prin - Number(vikram_home_25L_year1.year1_principal))).toBeLessThanOrEqual(0.05);

    const prepay = comparePrepaymentOptions(2500000, 8.75, 216, 200000);
    expect(prepay.monthsSaved).toBe(vikram_home_25L_year1.prepay_2L_months_saved);
    expect(
      Math.abs(prepay.netInterestSavedTenure - Number(vikram_home_25L_year1.prepay_2L_interest_saved)),
    ).toBeLessThanOrEqual(0.25);
  });
});

