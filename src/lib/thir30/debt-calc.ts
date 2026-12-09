export interface DebtAccountInput {
  name: string;
  category: string;
  principal: number;
  annualRatePct: number;
  monthlyDue: number;
  overdueArrears?: number;
}

export interface DrrResult {
  drrPct: number;
  band: "comfortable" | "moderate" | "tight" | "high_stress" | "crisis_zero_income";
  warning: boolean;
}

export interface SurplusResult {
  trueSurplus: number;
  additionalRepaymentCapacity: number;
  isDeficit: boolean;
}

export interface AmortisationRow {
  month: number;
  openingBalance: number;
  emiPlusExtra: number;
  interest: number;
  principal: number;
  closingBalance: number;
}

export interface AmortisationSummary {
  emi: number;
  months: number;
  totalInterest: number;
  totalPaid: number;
  negativeAmortisation: boolean;
  schedule: AmortisationRow[];
}

export interface PrepaymentComparison {
  baselineEmi: number;
  baselineMonths: number;
  baselineInterest: number;
  tenureCutMonths: number;
  monthsSaved: number;
  tenureCutInterest: number;
  grossInterestSavedTenure: number;
  prepaymentFeeInclGst: number;
  netInterestSavedTenure: number;
  reducedNewEmi: number;
  reduceEmiInterest: number;
  netInterestSavedReduceEmi: number;
}

export interface CreditCardMadResult {
  months: number;
  cappedAtMax: boolean;
  endingBalance: number;
  totalInterestAndGst: number;
  totalPaid: number;
}

export interface CreditCardMadComparison {
  minimumDueOnly: CreditCardMadResult;
  fixedPayment: CreditCardMadResult;
}

export interface FlatToEffectiveResult {
  quotedFlatEmi: number;
  effectiveReducingAprPct: number;
  multiplierVsFlat: number;
}

export interface StrategySimulationResult {
  totalMonths: number;
  firstClosureMonth: number;
  totalInterest: number;
  payoffOrder: { name: string; month: number }[];
}

export interface SnowballVsAvalancheResult {
  avalanche: StrategySimulationResult;
  snowball: StrategySimulationResult;
  interestSavedAvalancheVsSnowball: number;
}

export function roundPaise(amount: number): number {
  if (!Number.isFinite(amount) || Math.abs(amount) < 1e-12) return 0;
  const sign = amount < 0 ? -1 : 1;
  return (sign * Math.round((Math.abs(amount) + 1e-9) * 100)) / 100;
}

export function roundTenths(value: number): number {
  if (!Number.isFinite(value) || Math.abs(value) < 1e-12) return 0;
  const sign = value < 0 ? -1 : 1;
  return (sign * Math.round((Math.abs(value) + 1e-9) * 10)) / 10;
}

export function formatInr(amount: number, decimals = 0): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const neg = safe < 0;
  const abs = Math.abs(safe);
  const formatted = abs.toLocaleString("en-IN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return `${neg ? "-" : ""}₹${formatted}`;
}

export function totalDebtSummary(accounts: DebtAccountInput[]) {
  const regularPrincipal = roundPaise(
    accounts.reduce((acc, a) => acc + Math.max(0, a.principal || 0), 0),
  );
  const overdueArrears = roundPaise(
    accounts.reduce((acc, a) => acc + Math.max(0, a.overdueArrears || 0), 0),
  );
  const totalDebt = roundPaise(regularPrincipal + overdueArrears);
  const totalMonthlyDues = roundPaise(
    accounts.reduce((acc, a) => acc + Math.max(0, a.monthlyDue || 0), 0),
  );
  return {
    regularPrincipal,
    overdueArrears,
    totalDebt,
    totalMonthlyDues,
  };
}

export function computeEmi(
  principal: number,
  annualRatePct: number,
  tenureMonths: number,
): number {
  if (principal <= 0 || tenureMonths <= 0) return 0;
  if (annualRatePct <= 0) {
    return roundPaise(principal / tenureMonths);
  }
  const r = annualRatePct / 12 / 100;
  const factor = (1 + r) ** tenureMonths;
  return roundPaise((principal * r * factor) / (factor - 1));
}

export function debtRepaymentRatio(
  monthlyDebtDues: number,
  netMonthlyIncome: number,
): DrrResult {
  const dues = Math.max(0, monthlyDebtDues);
  if (netMonthlyIncome <= 0) {
    return { drrPct: 0, band: "crisis_zero_income", warning: true };
  }
  const drrPct = roundTenths((dues / netMonthlyIncome) * 100);
  let band: DrrResult["band"] = "comfortable";
  if (drrPct < 30) band = "comfortable";
  else if (drrPct <= 40) band = "moderate";
  else if (drrPct <= 50) band = "tight";
  else band = "high_stress";
  return {
    drrPct,
    band,
    warning: drrPct > 50,
  };
}

export function monthlySurplusAndCapacity(
  netIncome: number,
  essentials: number,
  minDebtPayments: number,
  obligatoryOther = 0,
  bufferAllocation = 0,
  livingCap = 0,
): SurplusResult {
  const s = roundPaise(netIncome - essentials - minDebtPayments - obligatoryOther);
  const a = roundPaise(Math.max(0, s - bufferAllocation - livingCap));
  return {
    trueSurplus: s,
    additionalRepaymentCapacity: a,
    isDeficit: s < 0,
  };
}

export function amortisationSchedule(
  principal: number,
  annualRatePct: number,
  tenureMonths: number,
  options?: {
    extraMonthly?: number;
    oneTimePrepayments?: Record<number, number>;
    overridePayment?: number | null;
    maxMonths?: number;
  },
): AmortisationSummary {
  let balance = Math.max(0, principal);
  const annual = Math.max(0, annualRatePct);
  const r = annual <= 0 ? 0 : annual / 12 / 100;
  const baseEmi =
    options?.overridePayment != null
      ? Math.max(0, options.overridePayment)
      : computeEmi(balance, annual, tenureMonths);
  const extra = Math.max(0, options?.extraMonthly ?? 0);
  const prepayMap = options?.oneTimePrepayments ?? {};
  const hasPrepay = Object.keys(prepayMap).length > 0;
  const maxMonths = options?.maxMonths ?? 600;

  if (balance <= 0) {
    return {
      emi: 0,
      months: 0,
      totalInterest: 0,
      totalPaid: 0,
      negativeAmortisation: false,
      schedule: [],
    };
  }

  const schedule: AmortisationRow[] = [];
  let totalInterest = 0;
  let totalPaid = 0;
  let negativeAmortisation = false;
  let month = 0;

  while (balance > 0.005 && month < maxMonths) {
    month += 1;
    const interest = roundPaise(balance * r);
    const plannedRegular = baseEmi + extra;
    const lump = Math.max(0, prepayMap[month] ?? 0);
    if (plannedRegular + lump <= interest && annual > 0) {
      negativeAmortisation = true;
    }

    const payNeeded = balance + interest;
    let actualPayment: number;
    if (
      options?.overridePayment == null &&
      extra === 0 &&
      !hasPrepay &&
      month === tenureMonths &&
      Math.abs(payNeeded - baseEmi) <= 1.0
    ) {
      actualPayment = payNeeded;
    } else {
      actualPayment = Math.min(payNeeded, plannedRegular + lump);
    }

    const principalPaid = actualPayment - interest;
    const closing = Math.max(0, roundPaise(balance - principalPaid));

    totalInterest += interest;
    totalPaid += actualPayment;

    schedule.push({
      month,
      openingBalance: roundPaise(balance),
      emiPlusExtra: roundPaise(actualPayment),
      interest,
      principal: roundPaise(principalPaid),
      closingBalance: closing,
    });

    balance = closing;
    if (negativeAmortisation && month >= 120) break;
  }

  return {
    emi: roundPaise(baseEmi),
    months: month,
    totalInterest: roundPaise(totalInterest),
    totalPaid: roundPaise(totalPaid),
    negativeAmortisation,
    schedule,
  };
}

export function comparePrepaymentOptions(
  principal: number,
  annualRatePct: number,
  remainingMonths: number,
  lumpSumPrepayment: number,
  prepaymentMonth = 1,
  feePct = 0,
  feeGstPct = 18,
): PrepaymentComparison {
  const lump = Math.max(0, lumpSumPrepayment);
  const fee = roundPaise(lump * (Math.max(0, feePct) / 100) * (1 + feeGstPct / 100));

  const baseline = amortisationSchedule(principal, annualRatePct, remainingMonths);
  const reduceTenure = amortisationSchedule(principal, annualRatePct, remainingMonths, {
    oneTimePrepayments: { [prepaymentMonth]: lump },
  });

  let lowerEmi = baseline.emi;
  let reduceEmiInterest = baseline.totalInterest;

  if (prepaymentMonth >= 1 && prepaymentMonth <= baseline.schedule.length) {
    const balAfterPrepay = Math.max(
      0,
      baseline.schedule[prepaymentMonth - 1].closingBalance - lump,
    );
    const remAfter = Math.max(1, remainingMonths - prepaymentMonth);
    const preInterest = baseline.schedule
      .slice(0, prepaymentMonth)
      .reduce((acc, row) => acc + row.interest, 0);
    lowerEmi = computeEmi(balAfterPrepay, annualRatePct, remAfter);
    const tail = amortisationSchedule(balAfterPrepay, annualRatePct, remAfter, {
      overridePayment: lowerEmi,
    });
    reduceEmiInterest = roundPaise(preInterest + tail.totalInterest);
  }

  const grossSavedTenure = roundPaise(baseline.totalInterest - reduceTenure.totalInterest);
  const netSavedTenure = roundPaise(grossSavedTenure - fee);
  const netSavedEmi = roundPaise(baseline.totalInterest - reduceEmiInterest - fee);

  return {
    baselineEmi: baseline.emi,
    baselineMonths: baseline.months,
    baselineInterest: baseline.totalInterest,
    tenureCutMonths: reduceTenure.months,
    monthsSaved: baseline.months - reduceTenure.months,
    tenureCutInterest: reduceTenure.totalInterest,
    grossInterestSavedTenure: grossSavedTenure,
    prepaymentFeeInclGst: fee,
    netInterestSavedTenure: netSavedTenure,
    reducedNewEmi: lowerEmi,
    reduceEmiInterest,
    netInterestSavedReduceEmi: netSavedEmi,
  };
}

export function creditCardMadSimulation(
  balance: number,
  monthlyRatePct = 3.5,
  gstOnInterestPct = 18,
  fixedPayment = 6000,
  minDuePct = 5,
  minFloor = 200,
  maxMonths = 360,
): CreditCardMadComparison {
  const startBal = Math.max(0, balance);
  const monthlyRate = Math.max(0, monthlyRatePct) / 100;
  const gstMult = 1 + Math.max(0, gstOnInterestPct) / 100;

  const simulate = (useFixed: boolean): CreditCardMadResult => {
    let bal = startBal;
    let months = 0;
    let interestAndGstTotal = 0;
    let totalPaid = 0;

    while (bal > 0.5 && months < maxMonths) {
      months += 1;
      const financeCharge = roundPaise(bal * monthlyRate * gstMult);
      const totalDue = bal + financeCharge;
      let pay: number;
      if (useFixed) {
        pay = Math.min(totalDue, Math.max(fixedPayment, financeCharge + 100));
      } else {
        const computedMad = roundPaise(bal * (minDuePct / 100));
        pay = Math.min(totalDue, Math.max(minFloor, computedMad));
      }
      interestAndGstTotal += financeCharge;
      totalPaid += pay;
      bal = Math.max(0, roundPaise(totalDue - pay));
    }

    return {
      months,
      cappedAtMax: months >= maxMonths && bal > 0.5,
      endingBalance: roundPaise(bal),
      totalInterestAndGst: roundPaise(interestAndGstTotal),
      totalPaid: roundPaise(totalPaid),
    };
  };

  return {
    minimumDueOnly: simulate(false),
    fixedPayment: simulate(true),
  };
}

export function flatRateToEffectiveApr(
  principal: number,
  flatAnnualRatePct: number,
  tenureMonths: number,
): FlatToEffectiveResult {
  if (principal <= 0 || flatAnnualRatePct <= 0 || tenureMonths <= 0) {
    return {
      quotedFlatEmi: computeEmi(principal, 0, tenureMonths),
      effectiveReducingAprPct: 0,
      multiplierVsFlat: 0,
    };
  }
  const flat = flatAnnualRatePct / 100;
  const years = tenureMonths / 12;
  const totalInterest = principal * flat * years;
  const flatEmi = roundPaise((principal + totalInterest) / tenureMonths);

  let low = 0.000001;
  let high = 0.1;
  for (let i = 0; i < 80; i += 1) {
    const mid = (low + high) / 2;
    const onePlus = (1 + mid) ** tenureMonths;
    const estEmi = (principal * mid * onePlus) / (onePlus - 1);
    if (estEmi < flatEmi) low = mid;
    else high = mid;
  }

  const effectiveApr = roundPaise(((low + high) / 2) * 12 * 100);
  const multiplier = roundPaise(effectiveApr / flatAnnualRatePct);
  return {
    quotedFlatEmi: flatEmi,
    effectiveReducingAprPct: effectiveApr,
    multiplierVsFlat: multiplier,
  };
}

export function compareSnowballVsAvalanche(
  debts: DebtAccountInput[],
  extraMonthlySurplus: number,
  maxMonths = 360,
): SnowballVsAvalancheResult {
  const extra = Math.max(0, extraMonthlySurplus);

  const simulate = (strategy: "avalanche" | "snowball"): StrategySimulationResult => {
    const state = debts
      .filter((d) => d.principal > 0)
      .map((d) => ({
        name: d.name,
        bal: d.principal,
        rateM: d.annualRatePct / 12 / 100,
        minEmi: d.monthlyDue,
        ratePct: d.annualRatePct,
        closedMonth: null as number | null,
      }));

    const fixedMonthlyPool = state.reduce((acc, item) => acc + item.minEmi, 0) + extra;
    let totalInterest = 0;
    const payoffOrder: { name: string; month: number }[] = [];
    let month = 0;

    while (state.some((item) => item.bal > 0.005) && month < maxMonths) {
      month += 1;
      const active = state.filter((item) => item.bal > 0.005);

      for (const item of active) {
        const interest = roundPaise(item.bal * item.rateM);
        item.bal = roundPaise(item.bal + interest);
        totalInterest += interest;
      }

      let remainingPool = fixedMonthlyPool;
      for (const item of active) {
        const minPay = Math.min(item.bal, item.minEmi, remainingPool);
        item.bal = roundPaise(item.bal - minPay);
        remainingPool = roundPaise(remainingPool - minPay);
      }

      while (remainingPool > 0.005) {
        const targets = state.filter((item) => item.bal > 0.005);
        if (targets.length === 0) break;
        if (strategy === "avalanche") {
          targets.sort((a, b) => b.ratePct - a.ratePct || a.bal - b.bal);
        } else {
          targets.sort((a, b) => a.bal - b.bal || b.ratePct - a.ratePct);
        }
        const top = targets[0];
        const attack = Math.min(top.bal, remainingPool);
        top.bal = roundPaise(top.bal - attack);
        remainingPool = roundPaise(remainingPool - attack);
      }

      for (const item of active) {
        if (item.bal <= 0.005 && item.closedMonth === null) {
          item.bal = 0;
          item.closedMonth = month;
          payoffOrder.push({ name: item.name, month });
        }
      }
    }

    return {
      totalMonths: month,
      firstClosureMonth: payoffOrder[0]?.month ?? 0,
      totalInterest: roundPaise(totalInterest),
      payoffOrder,
    };
  };

  const avalanche = simulate("avalanche");
  const snowball = simulate("snowball");
  return {
    avalanche,
    snowball,
    interestSavedAvalancheVsSnowball: roundPaise(
      snowball.totalInterest - avalanche.totalInterest,
    ),
  };
}
