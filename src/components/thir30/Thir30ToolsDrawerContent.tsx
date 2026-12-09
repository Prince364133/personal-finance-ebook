"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  Calculator,
  CalendarCheck,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Flame,
  PhoneCall,
  Plus,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import {
  comparePrepaymentOptions,
  compareSnowballVsAvalanche,
  creditCardMadSimulation,
  debtRepaymentRatio,
  flatRateToEffectiveApr,
  formatInr,
  monthlySurplusAndCapacity,
  totalDebtSummary,
  type DebtAccountInput,
} from "@/lib/thir30/debt-calc";
import {
  THIR30_DAILY_ACTIONS,
  THIR30_HELPLINES,
  THIR30_LENDER_SCRIPTS,
} from "@/data/thir30-tools";
import { THIR30_CHAPTER_JUMPS } from "@/data/thir30-reader-index";

export type ToolsDrawerTab = "calculators" | "tracker" | "lender" | "chapters";

interface PresetProfile {
  id: string;
  label: string;
  netIncome: number;
  essentials: number;
  obligatoryOther: number;
  bufferAllocation: number;
  livingCap: number;
  extraFuel: number;
  debts: DebtAccountInput[];
  prepay: { principal: number; rate: number; months: number; lump: number };
  mad: { balance: number; monthlyRate: number; fixedPay: number };
  flat: { principal: number; flatRate: number; months: number };
}

const PRESETS: PresetProfile[] = [
  {
    id: "P-1",
    label: "Rohan (₹1.28L · Card+BNPL)",
    netIncome: 65000,
    essentials: 24000,
    obligatoryOther: 3000,
    bufferAllocation: 3000,
    livingCap: 2500,
    extraFuel: 23750,
    debts: [
      { name: "Credit Card Revolver", category: "credit_card", principal: 110000, annualRatePct: 39.6, monthlyDue: 5500, overdueArrears: 0 },
      { name: "Shopping App BNPL", category: "consumer_bnpl", principal: 18000, annualRatePct: 24, monthlyDue: 3250, overdueArrears: 0 },
    ],
    prepay: { principal: 110000, rate: 39.6, months: 24, lump: 25000 },
    mad: { balance: 110000, monthlyRate: 3.3, fixedPay: 7000 },
    flat: { principal: 150000, flatRate: 12, months: 24 },
  },
  {
    id: "P-2",
    label: "Ananya (₹5.45L · 3 Loans)",
    netIncome: 85000,
    essentials: 33000,
    obligatoryOther: 4000,
    bufferAllocation: 4000,
    livingCap: 3000,
    extraFuel: 23060,
    debts: [
      { name: "Personal Loan B (Credit Line)", category: "personal_loan", principal: 45000, annualRatePct: 14, monthlyDue: 2800, overdueArrears: 0 },
      { name: "Personal Loan A (App Loan)", category: "personal_loan", principal: 180000, annualRatePct: 18, monthlyDue: 6490, overdueArrears: 0 },
      { name: "Personal Loan C (Bank PL)", category: "personal_loan", principal: 320000, annualRatePct: 13.5, monthlyDue: 8650, overdueArrears: 0 },
    ],
    prepay: { principal: 180000, rate: 18, months: 36, lump: 50000 },
    mad: { balance: 95000, monthlyRate: 3.3, fixedPay: 6500 },
    flat: { principal: 180000, flatRate: 10.5, months: 36 },
  },
  {
    id: "P-3",
    label: "Vikram & Priya (₹26.5L Home)",
    netIncome: 140000,
    essentials: 52000,
    obligatoryOther: 12000,
    bufferAllocation: 8000,
    livingCap: 6000,
    extraFuel: 34050,
    debts: [
      { name: "Floating Home Loan", category: "home_loan", principal: 2500000, annualRatePct: 8.75, monthlyDue: 23000, overdueArrears: 0 },
      { name: "Home Renovation Top-Up", category: "personal_loan", principal: 150000, annualRatePct: 11.5, monthlyDue: 4950, overdueArrears: 0 },
    ],
    prepay: { principal: 2500000, rate: 8.75, months: 216, lump: 200000 },
    mad: { balance: 110000, monthlyRate: 3.3, fixedPay: 7000 },
    flat: { principal: 420000, flatRate: 9.5, months: 48 },
  },
  {
    id: "P-7",
    label: "Deepak (Severe Arrears Triage)",
    netIncome: 42000,
    essentials: 23000,
    obligatoryOther: 2000,
    bufferAllocation: 0,
    livingCap: 0,
    extraFuel: 0,
    debts: [
      { name: "Personal Loan 1 (45d Overdue)", category: "personal_loan", principal: 195000, annualRatePct: 17.5, monthlyDue: 8900, overdueArrears: 14800 },
      { name: "Personal Loan 2", category: "personal_loan", principal: 120000, annualRatePct: 19, monthlyDue: 6100, overdueArrears: 4800 },
      { name: "Credit Card 1 (Overdue)", category: "credit_card", principal: 75000, annualRatePct: 42, monthlyDue: 5000, overdueArrears: 8400 },
    ],
    prepay: { principal: 195000, rate: 17.5, months: 36, lump: 25000 },
    mad: { balance: 75000, monthlyRate: 3.5, fixedPay: 5000 },
    flat: { principal: 195000, flatRate: 11, months: 36 },
  },
];

const STORAGE_KEY = "thir30_progress_v1";

interface ProgressState {
  completedDays: number[];
  dayMetrics: Record<number, string>;
}

function num(v: string, fallback = 0): number {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

export function Thir30ToolsDrawerContent({
  activeTab,
  onChangeTab,
  currentDay,
  onJumpToPage,
}: {
  activeTab: ToolsDrawerTab;
  onChangeTab: (tab: ToolsDrawerTab) => void;
  currentDay: number | null;
  onJumpToPage?: (page: number) => void;
}) {
  const [calcSub, setCalcSub] = useState<"drr" | "strategy" | "prepay" | "traps">("drr");
  const [presetId, setPresetId] = useState("P-1");
  const [netIncome, setNetIncome] = useState(PRESETS[0].netIncome);
  const [essentials, setEssentials] = useState(PRESETS[0].essentials);
  const [obligatoryOther, setObligatoryOther] = useState(PRESETS[0].obligatoryOther);
  const [bufferAllocation, setBufferAllocation] = useState(PRESETS[0].bufferAllocation);
  const [livingCap, setLivingCap] = useState(PRESETS[0].livingCap);
  const [extraFuel, setExtraFuel] = useState(PRESETS[0].extraFuel);
  const [debts, setDebts] = useState<DebtAccountInput[]>(PRESETS[0].debts);

  const [prepayPrincipal, setPrepayPrincipal] = useState(2500000);
  const [prepayRate, setPrepayRate] = useState(8.75);
  const [prepayMonths, setPrepayMonths] = useState(216);
  const [prepayLump, setPrepayLump] = useState(200000);
  const [prepayFeePct, setPrepayFeePct] = useState(0);

  const [madBalance, setMadBalance] = useState(110000);
  const [madMonthlyRate, setMadMonthlyRate] = useState(3.3);
  const [madFixedPay, setMadFixedPay] = useState(7000);

  const [flatPrincipal, setFlatPrincipal] = useState(420000);
  const [flatRate, setFlatRate] = useState(9.5);
  const [flatMonths, setFlatMonths] = useState(48);

  // Value-providing Tool #5: 30-Day Progress & Daily Metric Tracker (localStorage)
  const [progress, setProgress] = useState<ProgressState>({ completedDays: [], dayMetrics: {} });
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<ProgressState>;
        setProgress({
          completedDays: Array.isArray(parsed.completedDays) ? parsed.completedDays : [],
          dayMetrics: parsed.dayMetrics && typeof parsed.dayMetrics === "object" ? parsed.dayMetrics : {},
        });
      }
    } catch {}
  }, []);

  function persistProgress(next: ProgressState) {
    setProgress(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}
  }

  function toggleDayDone(day: number) {
    const exists = progress.completedDays.includes(day);
    persistProgress({
      ...progress,
      completedDays: exists
        ? progress.completedDays.filter((d) => d !== day)
        : [...progress.completedDays, day].sort((a, b) => a - b),
    });
  }

  // Value-providing Tool #6: EMI Bounce Gap & 30-Day Ombudsman Countdown + Script Copy
  const [salaryDay, setSalaryDay] = useState(1);
  const [emiDueDay, setEmiDueDay] = useState(5);
  const [grievanceDate, setGrievanceDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const debtTotals = useMemo(() => totalDebtSummary(debts), [debts]);
  const drr = useMemo(
    () => debtRepaymentRatio(debtTotals.totalMonthlyDues, netIncome),
    [debtTotals.totalMonthlyDues, netIncome],
  );
  const surplus = useMemo(
    () =>
      monthlySurplusAndCapacity(
        netIncome,
        essentials,
        debtTotals.totalMonthlyDues,
        obligatoryOther,
        bufferAllocation,
        livingCap,
      ),
    [netIncome, essentials, debtTotals.totalMonthlyDues, obligatoryOther, bufferAllocation, livingCap],
  );
  const triageActive = surplus.isDeficit || debtTotals.overdueArrears > 0 || drr.warning;
  const strategy = useMemo(
    () => compareSnowballVsAvalanche(debts, triageActive ? 0 : extraFuel),
    [debts, extraFuel, triageActive],
  );
  const prepayRes = useMemo(
    () =>
      comparePrepaymentOptions(
        prepayPrincipal,
        prepayRate,
        Math.max(1, prepayMonths),
        prepayLump,
        1,
        prepayFeePct,
        18,
      ),
    [prepayPrincipal, prepayRate, prepayMonths, prepayLump, prepayFeePct],
  );
  const madRes = useMemo(
    () => creditCardMadSimulation(madBalance, madMonthlyRate, 18, madFixedPay, 5, 200, 360),
    [madBalance, madMonthlyRate, madFixedPay],
  );
  const flatRes = useMemo(
    () => flatRateToEffectiveApr(flatPrincipal, flatRate, Math.max(1, flatMonths)),
    [flatPrincipal, flatRate, flatMonths],
  );

  const ombudsmanDate = useMemo(() => {
    const dt = new Date(`${grievanceDate}T00:00:00`);
    if (Number.isNaN(dt.getTime())) return "Invalid date";
    dt.setDate(dt.getDate() + 30);
    return dt.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  }, [grievanceDate]);

  const gapDays = emiDueDay >= salaryDay ? emiDueDay - salaryDay : 30 - salaryDay + emiDueDay;

  function applyPreset(p: PresetProfile) {
    setPresetId(p.id);
    setNetIncome(p.netIncome);
    setEssentials(p.essentials);
    setObligatoryOther(p.obligatoryOther);
    setBufferAllocation(p.bufferAllocation);
    setLivingCap(p.livingCap);
    setExtraFuel(p.extraFuel);
    setDebts(p.debts.map((d) => ({ ...d })));
    setPrepayPrincipal(p.prepay.principal);
    setPrepayRate(p.prepay.rate);
    setPrepayMonths(p.prepay.months);
    setPrepayLump(p.prepay.lump);
    setMadBalance(p.mad.balance);
    setMadMonthlyRate(p.mad.monthlyRate);
    setMadFixedPay(p.mad.fixedPay);
    setFlatPrincipal(p.flat.principal);
    setFlatRate(p.flat.flatRate);
    setFlatMonths(p.flat.months);
  }

  function copyScript(id: string, subject: string, body: string) {
    const full = `Subject: ${subject}\n\n${body}`;
    void navigator.clipboard?.writeText(full).then(() => {
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1800);
    });
  }

  return (
    <div className="space-y-4">
      {/* Drawer Main Tool Tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-[#E5DDE0] pb-3">
        {(
          [
            { id: "calculators", label: "Debt Calculators", icon: Calculator },
            { id: "tracker", label: `30-Day Tracker (${progress.completedDays.length}/30)`, icon: CalendarCheck },
            { id: "lender", label: "Lender Scripts & EMI Shield", icon: PhoneCall },
            { id: "chapters", label: "Jump to Chapter", icon: BookOpen },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeTab(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold ${
                active
                  ? "bg-[#A30F2D] text-white"
                  : "border border-[#E5DDE0] bg-white text-[#252126] hover:border-[#A30F2D]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: DEBT CALCULATORS */}
      {activeTab === "calculators" && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p)}
                className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold ${
                  presetId === p.id
                    ? "border-[#A30F2D] bg-[#FFF2F3] text-[#A30F2D]"
                    : "border-[#E5DDE0] bg-white text-[#554F57]"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {triageActive && (
            <div className="flex items-start gap-2 rounded-lg border border-[#E63B50] bg-[#FFF2F3] p-3 text-xs text-[#252126]">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#A30F2D]" />
              <span>
                <strong className="text-[#A30F2D]">Gate 1 Triage Mode:</strong> Overdue arrears, negative surplus, or DRR &gt; 50%. Pause extra prepayments, protect essentials, and use written hardship scripts.
              </span>
            </div>
          )}

          {/* KPI Summary Row */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-lg border border-[#E5DDE0] bg-[#FAF8F9] p-2.5">
              <div className="text-[11px] text-[#554F57]">Total Debt</div>
              <div className="font-mono text-sm font-extrabold text-[#252126]">{formatInr(debtTotals.totalDebt)}</div>
            </div>
            <div className="rounded-lg border border-[#E5DDE0] bg-[#FAF8F9] p-2.5">
              <div className="text-[11px] text-[#554F57]">DRR Score</div>
              <div className="font-mono text-sm font-extrabold text-[#A30F2D]">{drr.drrPct.toFixed(1)}%</div>
            </div>
            <div className="rounded-lg border border-[#E5DDE0] bg-[#FAF8F9] p-2.5">
              <div className="text-[11px] text-[#554F57]">True Surplus</div>
              <div className={`font-mono text-sm font-extrabold ${surplus.isDeficit ? "text-[#A30F2D]" : "text-emerald-700"}`}>
                {formatInr(surplus.trueSurplus)}
              </div>
            </div>
            <div className="rounded-lg border border-[#E5DDE0] bg-[#FAF8F9] p-2.5">
              <div className="text-[11px] text-[#554F57]">Avalanche Exit</div>
              <div className="font-mono text-sm font-extrabold text-[#252126]">
                {triageActive ? "Triage First" : `${strategy.avalanche.totalMonths} mo`}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "drr", label: "DRR & Surplus" },
                { id: "strategy", label: "Avalanche vs Snowball" },
                { id: "prepay", label: "Tenure vs EMI Cut" },
                { id: "traps", label: "MAD & Flat-Rate APR" },
              ] as const
            ).map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => setCalcSub(sub.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-bold ${
                  calcSub === sub.id
                    ? "bg-[#252126] text-white"
                    : "border border-[#E5DDE0] bg-white text-[#252126]"
                }`}
              >
                {sub.label}
              </button>
            ))}
          </div>

          {calcSub === "drr" && (
            <div className="grid gap-3 sm:grid-cols-3">
              <label className="text-xs font-semibold text-[#554F57]">
                Net Monthly Income ₹
                <input type="number" min={0} value={netIncome} onChange={(e) => { setPresetId("custom"); setNetIncome(num(e.target.value)); }} className="font-mono mt-1 w-full rounded border border-[#E5DDE0] px-2.5 py-1.5 text-sm font-bold text-[#252126]" />
              </label>
              <label className="text-xs font-semibold text-[#554F57]">
                Essentials (Food/Rent) ₹
                <input type="number" min={0} value={essentials} onChange={(e) => { setPresetId("custom"); setEssentials(num(e.target.value)); }} className="font-mono mt-1 w-full rounded border border-[#E5DDE0] px-2.5 py-1.5 text-sm font-bold text-[#252126]" />
              </label>
              <label className="text-xs font-semibold text-[#554F57]">
                Obligatory &amp; Taxes ₹
                <input type="number" min={0} value={obligatoryOther} onChange={(e) => { setPresetId("custom"); setObligatoryOther(num(e.target.value)); }} className="font-mono mt-1 w-full rounded border border-[#E5DDE0] px-2.5 py-1.5 text-sm font-bold text-[#252126]" />
              </label>
              <label className="text-xs font-semibold text-[#554F57]">
                Buffer Savings ₹
                <input type="number" min={0} value={bufferAllocation} onChange={(e) => { setPresetId("custom"); setBufferAllocation(num(e.target.value)); }} className="font-mono mt-1 w-full rounded border border-[#E5DDE0] px-2.5 py-1.5 text-sm font-bold text-[#252126]" />
              </label>
              <label className="text-xs font-semibold text-[#554F57]">
                Discretionary Cap ₹
                <input type="number" min={0} value={livingCap} onChange={(e) => { setPresetId("custom"); setLivingCap(num(e.target.value)); }} className="font-mono mt-1 w-full rounded border border-[#E5DDE0] px-2.5 py-1.5 text-sm font-bold text-[#252126]" />
              </label>
              <div className="rounded-lg border border-[#E5DDE0] bg-[#FAF8F9] p-2.5 text-xs">
                <div className="text-[#554F57]">Attack Fuel (A)</div>
                <div className="font-mono mt-1 text-base font-extrabold text-[#A30F2D]">{formatInr(surplus.additionalRepaymentCapacity)}/mo</div>
              </div>
            </div>
          )}

          {calcSub === "strategy" && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="flex items-center gap-2 text-xs font-bold text-[#252126]">
                  <span>Extra Monthly Attack Fuel ₹:</span>
                  <input
                    type="number"
                    min={0}
                    disabled={triageActive}
                    value={triageActive ? 0 : extraFuel}
                    onChange={(e) => { setPresetId("custom"); setExtraFuel(num(e.target.value)); }}
                    className="font-mono w-28 rounded border border-[#E5DDE0] px-2 py-1 text-xs font-extrabold text-[#A30F2D]"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => debts.length < 6 && setDebts([...debts, { name: `Loan #${debts.length + 1}`, category: "personal_loan", principal: 50000, annualRatePct: 16, monthlyDue: 2500, overdueArrears: 0 }])}
                  className="inline-flex items-center gap-1 rounded border border-[#A30F2D] bg-[#FFF2F3] px-2.5 py-1 text-xs font-bold text-[#A30F2D]"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Loan
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[540px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E5DDE0] text-[#554F57]">
                      <th className="py-1.5 pr-2">Loan Name</th>
                      <th className="py-1.5 pr-2">Balance ₹</th>
                      <th className="py-1.5 pr-2">APR %</th>
                      <th className="py-1.5 pr-2">EMI ₹</th>
                      <th className="py-1.5 pr-2">Arrears ₹</th>
                      <th className="py-1.5 text-right">Del</th>
                    </tr>
                  </thead>
                  <tbody>
                    {debts.map((row, idx) => (
                      <tr key={idx} className="border-b border-[#E5DDE0]/60">
                        <td className="py-1.5 pr-2"><input type="text" value={row.name} onChange={(e) => setDebts(debts.map((d, i) => i === idx ? { ...d, name: e.target.value } : d))} className="w-full rounded border border-[#E5DDE0] px-2 py-1" /></td>
                        <td className="py-1.5 pr-2"><input type="number" min={0} value={row.principal} onChange={(e) => setDebts(debts.map((d, i) => i === idx ? { ...d, principal: num(e.target.value) } : d))} className="font-mono w-24 rounded border border-[#E5DDE0] px-2 py-1 font-bold" /></td>
                        <td className="py-1.5 pr-2"><input type="number" min={0} step="0.1" value={row.annualRatePct} onChange={(e) => setDebts(debts.map((d, i) => i === idx ? { ...d, annualRatePct: num(e.target.value) } : d))} className="font-mono w-16 rounded border border-[#E5DDE0] px-2 py-1 font-bold" /></td>
                        <td className="py-1.5 pr-2"><input type="number" min={0} value={row.monthlyDue} onChange={(e) => setDebts(debts.map((d, i) => i === idx ? { ...d, monthlyDue: num(e.target.value) } : d))} className="font-mono w-20 rounded border border-[#E5DDE0] px-2 py-1 font-bold" /></td>
                        <td className="py-1.5 pr-2"><input type="number" min={0} value={row.overdueArrears ?? 0} onChange={(e) => setDebts(debts.map((d, i) => i === idx ? { ...d, overdueArrears: num(e.target.value) } : d))} className="font-mono w-20 rounded border border-[#E5DDE0] px-2 py-1 font-bold text-[#A30F2D]" /></td>
                        <td className="py-1.5 text-right">
                          <button type="button" disabled={debts.length <= 1} onClick={() => setDebts(debts.filter((_, i) => i !== idx))} className="p-1 text-[#554F57] hover:text-[#A30F2D] disabled:opacity-30">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {!triageActive && (
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-lg border-2 border-[#A30F2D] bg-[#FFF2F3] p-3 text-xs">
                    <div className="flex items-center justify-between font-bold text-[#A30F2D]">
                      <span>AVALANCHE (Highest APR)</span>
                      <Flame className="h-4 w-4" />
                    </div>
                    <div className="font-mono mt-1.5 text-lg font-extrabold text-[#252126]">
                      {strategy.avalanche.totalMonths} mo · {formatInr(strategy.avalanche.totalInterest, 2)} interest
                    </div>
                  </div>
                  <div className="rounded-lg border border-[#E5DDE0] bg-white p-3 text-xs">
                    <div className="font-bold text-[#252126]">SNOWBALL (Smallest First)</div>
                    <div className="font-mono mt-1.5 text-lg font-extrabold text-[#252126]">
                      {strategy.snowball.totalMonths} mo · {formatInr(strategy.snowball.totalInterest, 2)} interest
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {calcSub === "prepay" && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                <label className="text-xs font-semibold text-[#554F57]">Principal ₹<input type="number" min={1000} value={prepayPrincipal} onChange={(e) => setPrepayPrincipal(num(e.target.value, 1000))} className="font-mono mt-1 w-full rounded border border-[#E5DDE0] px-2 py-1 font-bold" /></label>
                <label className="text-xs font-semibold text-[#554F57]">Rate %<input type="number" min={0} step="0.05" value={prepayRate} onChange={(e) => setPrepayRate(num(e.target.value))} className="font-mono mt-1 w-full rounded border border-[#E5DDE0] px-2 py-1 font-bold" /></label>
                <label className="text-xs font-semibold text-[#554F57]">Months Left<input type="number" min={1} max={480} value={prepayMonths} onChange={(e) => setPrepayMonths(Math.max(1, Math.round(num(e.target.value, 12))))} className="font-mono mt-1 w-full rounded border border-[#E5DDE0] px-2 py-1 font-bold" /></label>
                <label className="text-xs font-semibold text-[#554F57]">Lump Sum ₹<input type="number" min={0} value={prepayLump} onChange={(e) => setPrepayLump(num(e.target.value))} className="font-mono mt-1 w-full rounded border border-[#E5DDE0] px-2 py-1 font-bold text-[#A30F2D]" /></label>
                <label className="text-xs font-semibold text-[#554F57]">Fee % (+GST)<input type="number" min={0} step="0.25" value={prepayFeePct} onChange={(e) => setPrepayFeePct(num(e.target.value))} className="font-mono mt-1 w-full rounded border border-[#E5DDE0] px-2 py-1 font-bold" /></label>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg border-2 border-[#A30F2D] bg-[#FFF2F3] p-3 text-xs">
                  <div className="flex items-center gap-1 font-bold text-[#A30F2D]"><CheckCircle2 className="h-3.5 w-3.5" /> Keep EMI · Cut Tenure</div>
                  <div className="font-mono mt-1 text-lg font-extrabold text-[#A30F2D]">{formatInr(prepayRes.netInterestSavedTenure, 2)} saved</div>
                  <div className="mt-0.5 text-[#252126]">Closes <strong>{prepayRes.monthsSaved} months earlier</strong></div>
                </div>
                <div className="rounded-lg border border-[#E5DDE0] bg-white p-3 text-xs">
                  <div className="font-bold text-[#554F57]">Lower EMI · Same Tenure</div>
                  <div className="font-mono mt-1 text-lg font-extrabold text-[#252126]">{formatInr(prepayRes.netInterestSavedReduceEmi, 2)} saved</div>
                  <div className="mt-0.5 text-[#554F57]">New EMI: {formatInr(prepayRes.reducedNewEmi, 2)}/mo</div>
                </div>
              </div>
            </div>
          )}

          {calcSub === "traps" && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-[#E5DDE0] bg-white p-3 text-xs">
                <div className="flex items-center gap-1.5 font-bold text-[#A30F2D]"><CreditCard className="h-4 w-4" /> Card 5% Minimum-Due Trap (Incl. 18% GST)</div>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  <label>Bal ₹<input type="number" value={madBalance} onChange={(e) => setMadBalance(num(e.target.value))} className="font-mono mt-0.5 w-full rounded border border-[#E5DDE0] px-1.5 py-1 font-bold" /></label>
                  <label>Mo %<input type="number" step="0.1" value={madMonthlyRate} onChange={(e) => setMadMonthlyRate(num(e.target.value))} className="font-mono mt-0.5 w-full rounded border border-[#E5DDE0] px-1.5 py-1 font-bold" /></label>
                  <label>Fix ₹<input type="number" value={madFixedPay} onChange={(e) => setMadFixedPay(num(e.target.value))} className="font-mono mt-0.5 w-full rounded border border-[#E5DDE0] px-1.5 py-1 font-bold" /></label>
                </div>
                <div className="font-mono mt-2.5 flex justify-between rounded bg-[#FFF2F3] p-2 font-bold text-[#A30F2D]">
                  <span>5% MAD: {madRes.minimumDueOnly.months} mo ({formatInr(madRes.minimumDueOnly.totalInterestAndGst)} cost)</span>
                </div>
                <div className="font-mono mt-1 flex justify-between rounded bg-emerald-50 p-2 font-bold text-emerald-800">
                  <span>Fixed {formatInr(madFixedPay)}: {madRes.fixedPayment.months} mo ({formatInr(madRes.fixedPayment.totalInterestAndGst)})</span>
                </div>
              </div>
              <div className="rounded-lg border border-[#E5DDE0] bg-white p-3 text-xs">
                <div className="flex items-center gap-1.5 font-bold text-[#252126]"><AlertTriangle className="h-4 w-4 text-[#A30F2D]" /> Quoted Flat-Rate vs Effective APR</div>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  <label>Loan ₹<input type="number" value={flatPrincipal} onChange={(e) => setFlatPrincipal(num(e.target.value))} className="font-mono mt-0.5 w-full rounded border border-[#E5DDE0] px-1.5 py-1 font-bold" /></label>
                  <label>Flat %<input type="number" step="0.25" value={flatRate} onChange={(e) => setFlatRate(num(e.target.value))} className="font-mono mt-0.5 w-full rounded border border-[#E5DDE0] px-1.5 py-1 font-bold" /></label>
                  <label>Mo<input type="number" value={flatMonths} onChange={(e) => setFlatMonths(Math.max(3, num(e.target.value, 12)))} className="font-mono mt-0.5 w-full rounded border border-[#E5DDE0] px-1.5 py-1 font-bold" /></label>
                </div>
                <div className="font-mono mt-2.5 rounded bg-[#FAF8F9] p-2 font-bold text-[#252126]">
                  Flat EMI: {formatInr(flatRes.quotedFlatEmi, 2)}/mo · True Reducing APR:{" "}
                  <span className="text-[#A30F2D]">{flatRes.effectiveReducingAprPct.toFixed(2)}% ({flatRes.multiplierVsFlat.toFixed(2)}×)</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: 30-DAY PROGRESS & DAILY METRIC TRACKER (Value Tool #5) */}
      {activeTab === "tracker" && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E5DDE0] bg-[#FAF8F9] p-3 text-xs">
            <span>
              <strong>Saved Locally on Your Device:</strong> Check off each 15–20 min daily mission and record the exact real number you calculated.
              {currentDay ? ` Currently reading Day ${String(currentDay).padStart(2, "0")}.` : ""}
            </span>
            <span className="font-mono font-extrabold text-[#A30F2D]">
              {progress.completedDays.length} / 30 Done
            </span>
          </div>

          <div className="grid max-h-[340px] gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
            {THIR30_DAILY_ACTIONS.map((item) => {
              const done = progress.completedDays.includes(item.day);
              const isCurrent = currentDay === item.day;
              return (
                <div
                  key={item.day}
                  className={`rounded-lg border p-2.5 text-xs ${
                    isCurrent
                      ? "border-[#A30F2D] bg-[#FFF2F3]"
                      : done
                        ? "border-emerald-200 bg-emerald-50/50"
                        : "border-[#E5DDE0] bg-white"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => toggleDayDone(item.day)}
                      className="flex items-start gap-2 text-left"
                    >
                      <span
                        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                          done
                            ? "border-emerald-600 bg-emerald-600 text-white"
                            : "border-[#554F57] bg-white"
                        }`}
                      >
                        {done ? <Check className="h-3 w-3" /> : null}
                      </span>
                      <span>
                        <strong className="text-[#252126]">
                          Day {String(item.day).padStart(2, "0")}: {item.title}
                        </strong>
                        <span className="block text-[11px] text-[#554F57]">{item.metricPrompt}</span>
                      </span>
                    </button>
                  </div>
                  <input
                    type="text"
                    placeholder="Record today's exact ₹ / % / count..."
                    value={progress.dayMetrics[item.day] ?? ""}
                    onChange={(e) =>
                      persistProgress({
                        ...progress,
                        dayMetrics: { ...progress.dayMetrics, [item.day]: e.target.value },
                      })
                    }
                    className="font-mono mt-2 w-full rounded border border-[#E5DDE0] bg-white px-2 py-1 text-[11px]"
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: LENDER SCRIPTS, EMI BUFFER GAP & OMBUDSMAN TIMER (Value Tool #6) */}
      {activeTab === "lender" && (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-[#E5DDE0] bg-[#FAF8F9] p-3 text-xs">
              <div className="font-bold text-[#252126]">EMI Protection Buffer Checker (Day 11)</div>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <label>Salary Day (1–28)<input type="number" min={1} max={31} value={salaryDay} onChange={(e) => setSalaryDay(Math.min(31, Math.max(1, num(e.target.value, 1))))} className="font-mono mt-0.5 w-full rounded border border-[#E5DDE0] bg-white px-2 py-1 font-bold" /></label>
                <label>EMI NACH Day<input type="number" min={1} max={31} value={emiDueDay} onChange={(e) => setEmiDueDay(Math.min(31, Math.max(1, num(e.target.value, 5))))} className="font-mono mt-0.5 w-full rounded border border-[#E5DDE0] bg-white px-2 py-1 font-bold" /></label>
              </div>
              <div className={`mt-2 font-semibold ${gapDays >= 3 && gapDays <= 10 ? "text-emerald-700" : "text-[#A30F2D]"}`}>
                Gap: {gapDays} day(s) — {gapDays >= 3 && gapDays <= 10 ? "Safe clearance window" : "Request lender due-date shift 3–5 days after payday"}
              </div>
            </div>

            <div className="rounded-lg border border-[#E5DDE0] bg-[#FAF8F9] p-3 text-xs">
              <div className="font-bold text-[#252126]">30-Day RBI Ombudsman Escalation Timer (Day 20)</div>
              <label className="mt-2 block">
                Date Written Complaint Sent to Lender:
                <input type="date" value={grievanceDate} onChange={(e) => setGrievanceDate(e.target.value)} className="font-mono mt-1 w-full rounded border border-[#E5DDE0] bg-white px-2 py-1 font-bold" />
              </label>
              <div className="mt-2 text-[#252126]">
                Free <strong>RB-IOS 2026 (cms.rbi.org.in / 14448)</strong> Eligibility Date:{" "}
                <strong className="font-mono text-[#A30F2D]">{ombudsmanDate}</strong>
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            {THIR30_LENDER_SCRIPTS.map((sc) => (
              <div key={sc.id} className="rounded-lg border border-[#E5DDE0] bg-white p-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <strong className="text-[#252126]">{sc.title}</strong>
                  <button
                    type="button"
                    onClick={() => copyScript(sc.id, sc.subject, sc.body)}
                    className="inline-flex items-center gap-1 rounded border border-[#A30F2D] bg-[#FFF2F3] px-2.5 py-1 text-[11px] font-bold text-[#A30F2D]"
                  >
                    {copiedId === sc.id ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    <span>{copiedId === sc.id ? "Copied" : "Copy Email"}</span>
                  </button>
                </div>
                <pre className="mt-2 whitespace-pre-wrap rounded bg-[#FAF8F9] p-2.5 font-sans text-[11px] leading-relaxed text-[#554F57]">
                  Subject: {sc.subject}{"\n\n"}{sc.body}
                </pre>
              </div>
            ))}
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            {THIR30_HELPLINES.map((h) => (
              <div key={h.name} className="rounded-lg border border-[#E5DDE0] bg-[#FFF2F3]/60 p-2.5 text-xs">
                <div className="font-bold text-[#A30F2D]">{h.name}</div>
                <div className="font-mono font-extrabold text-[#252126]">{h.contact}</div>
                <div className="text-[11px] text-[#554F57]">{h.note}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: CHAPTER JUMPS */}
      {activeTab === "chapters" && (
        <div className="grid gap-2.5 sm:grid-cols-2">
          {THIR30_CHAPTER_JUMPS.map((ch) => (
            <button
              key={ch.label}
              type="button"
              onClick={() => onJumpToPage?.(ch.startPage)}
              className="flex items-center justify-between rounded-lg border border-[#E5DDE0] bg-white p-3 text-left text-xs transition hover:border-[#A30F2D] hover:bg-[#FFF2F3]"
            >
              <div>
                <div className="font-bold text-[#252126]">{ch.label}</div>
                <div className="text-[11px] text-[#554F57]">{ch.sublabel}</div>
              </div>
              <span className="font-mono rounded bg-[#A30F2D] px-2 py-0.5 text-[11px] font-bold text-white">
                p.{ch.startPage}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
