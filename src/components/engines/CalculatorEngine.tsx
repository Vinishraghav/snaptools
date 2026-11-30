'use client';

import React, { useMemo, useState } from 'react';
import { ToolDef } from '@/data/toolsRegistry';
import { useRegion } from '@/lib/regionContext';
import {
  Calculator,
  Calendar,
  Activity,
  DollarSign,
  Download,
  FileSpreadsheet,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Info,
  CheckCircle2,
} from 'lucide-react';

type CalcKind =
  | 'income-tax'
  | 'emi'
  | 'sip'
  | '401k'
  | 'ppf'
  | 'epf'
  | 'nps'
  | 'fd'
  | 'rd'
  | 'compound'
  | 'cagr'
  | 'discount'
  | 'tip'
  | 'percentage'
  | 'margin'
  | 'gst'
  | 'salary'
  | 'inflation'
  | 'electricity-bill'
  | 'gpa-4'
  | 'bmi'
  | 'bmr'
  | 'water'
  | 'sleep'
  | 'pace'
  | 'date-diff'
  | 'age';

interface YearRow {
  year: number;
  investedOrPrincipal: number;
  interestOrGain: number;
  closingBalance: number;
}

function toWinAnsiSafe(input: string): string {
  return input
    .replace(/\u20B9/g, 'Rs.')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2013|\u2014/g, '-')
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, '');
}

function formatCurrency(num: number, symbol = '₹', locale = 'en-IN'): string {
  if (!Number.isFinite(num)) return `${symbol}0`;
  return `${symbol}${Math.round(num).toLocaleString(locale)}`;
}

function formatINR(num: number): string {
  return formatCurrency(num, '₹', 'en-IN');
}

function computeUsFederalTax2026(gross: number, contrib401k: number): {
  stdDed: number;
  taxable: number;
  federalTax: number;
  effectivePct: number;
} {
  const stdDed = 15000;
  const taxable = Math.max(0, gross - Math.min(23500, Math.max(0, contrib401k)) - stdDed);
  const brackets: Array<[number, number]> = [
    [11925, 0.1],
    [48475, 0.12],
    [103350, 0.22],
    [197300, 0.24],
    [250525, 0.32],
    [626350, 0.35],
    [Infinity, 0.37],
  ];
  let prev = 0;
  let tax = 0;
  for (const [cap, r] of brackets) {
    if (taxable <= prev) break;
    tax += (Math.min(taxable, cap) - prev) * r;
    prev = cap;
  }
  return {
    stdDed,
    taxable,
    federalTax: tax,
    effectivePct: gross > 0 ? (tax / gross) * 100 : 0,
  };
}

function computeUkPayeTax(gross: number): {
  personalAllowance: number;
  incomeTax: number;
  nationalInsurance: number;
  totalTax: number;
} {
  const personalAllowance = gross > 100000 ? Math.max(0, 12570 - (gross - 100000) / 2) : 12570;
  const taxable = Math.max(0, gross - personalAllowance);
  let tax = 0;
  if (taxable > 0) tax += Math.min(taxable, 37700) * 0.2;
  if (taxable > 37700) tax += Math.min(taxable - 37700, 125140 - personalAllowance - 37700) * 0.4;
  if (taxable > 125140 - personalAllowance) {
    tax += (taxable - Math.max(0, 125140 - personalAllowance)) * 0.45;
  }
  let ni = 0;
  if (gross > 12570) ni += Math.min(gross - 12570, 50270 - 12570) * 0.08;
  if (gross > 50270) ni += (gross - 50270) * 0.02;
  return {
    personalAllowance,
    incomeTax: tax,
    nationalInsurance: ni,
    totalTax: tax + ni,
  };
}

function computeNewRegimeTaxFY2627(grossIncome: number, isSalaried: boolean): {
  stdDed: number;
  taxable: number;
  slabTax: number;
  rebate87A: number;
  surcharge: number;
  cess: number;
  totalTax: number;
  slabs: Array<{ range: string; rate: string; tax: number }>;
} {
  const stdDed = isSalaried ? 75000 : 0;
  const taxable = Math.max(0, grossIncome - stdDed);

  const bands = [
    { limit: 400000, rate: 0, label: 'Up to ₹4,00,000' },
    { limit: 800000, rate: 0.05, label: '₹4,00,001 – ₹8,00,000' },
    { limit: 1200000, rate: 0.1, label: '₹8,00,001 – ₹12,00,000' },
    { limit: 1600000, rate: 0.15, label: '₹12,00,001 – ₹16,00,000' },
    { limit: 2000000, rate: 0.2, label: '₹16,00,001 – ₹20,00,000' },
    { limit: 2400000, rate: 0.25, label: '₹20,00,001 – ₹24,00,000' },
    { limit: Infinity, rate: 0.3, label: 'Above ₹24,00,000' },
  ];

  let prev = 0;
  let slabTax = 0;
  const slabs: Array<{ range: string; rate: string; tax: number }> = [];
  for (const b of bands) {
    const portion = Math.max(0, Math.min(taxable, b.limit) - prev);
    const t = portion * b.rate;
    slabTax += t;
    slabs.push({ range: b.label, rate: `${Math.round(b.rate * 100)}%`, tax: t });
    prev = b.limit;
  }

  let rebate87A = 0;
  let afterRebate = slabTax;
  if (taxable <= 1200000) {
    rebate87A = Math.min(60000, slabTax);
    afterRebate = 0;
  } else {
    // Marginal relief right above ₹12,00,000 taxable income
    const excess = taxable - 1200000;
    if (afterRebate > excess) {
      rebate87A = afterRebate - excess;
      afterRebate = excess;
    }
  }

  let surchargeRate = 0;
  if (taxable > 20000000) surchargeRate = 0.25;
  else if (taxable > 10000000) surchargeRate = 0.15;
  else if (taxable > 5000000) surchargeRate = 0.1;

  const surcharge = afterRebate * surchargeRate;
  const cess = (afterRebate + surcharge) * 0.04;
  return {
    stdDed,
    taxable,
    slabTax,
    rebate87A,
    surcharge,
    cess,
    totalTax: afterRebate + surcharge + cess,
    slabs,
  };
}

function computeOldRegimeTaxFY2627(
  grossIncome: number,
  isSalaried: boolean,
  deductions80C: number,
  deductions80D: number,
  otherDeductions: number,
  ageGroup: 'under60' | 'senior' | 'super'
): {
  stdDed: number;
  totalDeductions: number;
  taxable: number;
  slabTax: number;
  rebate87A: number;
  surcharge: number;
  cess: number;
  totalTax: number;
} {
  const stdDed = isSalaried ? 50000 : 0;
  const totalDeductions = stdDed + Math.min(150000, deductions80C) + deductions80D + otherDeductions;
  const taxable = Math.max(0, grossIncome - totalDeductions);

  const basicExempt = ageGroup === 'super' ? 500000 : ageGroup === 'senior' ? 300000 : 250000;
  let slabTax = 0;
  if (taxable > basicExempt && ageGroup !== 'super') {
    slabTax += Math.max(0, Math.min(taxable, 500000) - basicExempt) * 0.05;
  }
  if (taxable > 500000) {
    slabTax += Math.max(0, Math.min(taxable, 1000000) - 500000) * 0.2;
  }
  if (taxable > 1000000) {
    slabTax += (taxable - 1000000) * 0.3;
  }

  let rebate87A = 0;
  let afterRebate = slabTax;
  if (taxable <= 500000) {
    rebate87A = Math.min(12500, slabTax);
    afterRebate = Math.max(0, slabTax - rebate87A);
  }

  let surchargeRate = 0;
  if (taxable > 50000000) surchargeRate = 0.37;
  else if (taxable > 20000000) surchargeRate = 0.25;
  else if (taxable > 10000000) surchargeRate = 0.15;
  else if (taxable > 5000000) surchargeRate = 0.1;

  const surcharge = afterRebate * surchargeRate;
  const cess = (afterRebate + surcharge) * 0.04;
  return {
    stdDed,
    totalDeductions,
    taxable,
    slabTax,
    rebate87A,
    surcharge,
    cess,
    totalTax: afterRebate + surcharge + cess,
  };
}

function detectCalcType(tool: ToolDef): CalcKind {
  const formula = typeof tool.spec?.formula === 'string' ? tool.spec.formula : '';
  if (formula === 'us-federal-tax' || formula === 'uk-paye') return 'income-tax';
  if (formula === '401k' || formula === 'roth-ira') return '401k';
  if (formula === 'mortgage') return 'emi';
  if (formula === 'vat') return 'gst';
  if (formula === 'tip-split') return 'tip';
  if (formula === 'discount') return 'discount';
  if (formula === 'margin' || formula === 'markup-target') return 'margin';
  if (formula === 'electricity-bill') return 'electricity-bill';
  if (formula === 'gpa-4' || formula === 'cgpa') return 'gpa-4';

  const slug = tool.slug.toLowerCase();
  if (
    slug.includes('income-tax') ||
    slug.includes('federal-tax') ||
    slug.includes('paycheck-tax') ||
    slug.includes('paye') ||
    slug.includes('1099') ||
    slug.includes('tax-regime') ||
    slug.includes('itr-')
  ) {
    return 'income-tax';
  }
  if (
    slug.includes('401k') ||
    slug.includes('roth-ira') ||
    slug.includes('traditional-ira') ||
    slug.includes('superannuation') ||
    slug.includes('fire-early-retirement') ||
    slug.includes('hsa-')
  ) {
    return '401k';
  }
  if (slug.includes('ppf') || slug.includes('public-provident')) return 'ppf';
  if (slug.includes('epf') || slug.includes('employee-provident') || slug.includes('pf-calculator')) return 'epf';
  if (slug.includes('nps') || slug.includes('national-pension')) return 'nps';
  if (slug.includes('sip') || slug.includes('mutual-fund') || slug.includes('isa-calculator') || slug.includes('rrsp') || slug.includes('529')) return 'sip';
  if (
    slug.includes('mortgage') ||
    slug.includes('stamp-duty') ||
    slug.includes('emi') ||
    slug.includes('home-loan') ||
    slug.includes('car-loan') ||
    slug.includes('personal-loan') ||
    slug.includes('loan')
  ) {
    return 'emi';
  }
  if (slug.includes('fd-') || slug.includes('fixed-deposit')) return 'fd';
  if (slug.includes('rd-') || slug.includes('recurring-deposit')) return 'rd';
  if (slug.includes('compound') || slug.includes('dividend')) return 'compound';
  if (slug.includes('cagr')) return 'cagr';
  if (slug.includes('discount') || slug.includes('sale')) return 'discount';
  if (slug.includes('tip-') || slug.includes('-tip-')) return 'tip';
  if (slug.includes('electricity') || slug.includes('kwh')) return 'electricity-bill';
  if (slug.includes('gpa') || slug.includes('cgpa') || slug.includes('honours-degree')) return 'gpa-4';
  if (slug.includes('percentage')) return 'percentage';
  if (slug.includes('margin') || slug.includes('markup') || slug.includes('stripe-') || slug.includes('paypal-') || slug.includes('amazon-fba') || slug.includes('shopify-') || slug.includes('etsy-') || slug.includes('ebay-')) return 'margin';
  if (slug.includes('gst') || slug.includes('vat') || slug.includes('sales-tax')) return 'gst';
  if (slug.includes('salary') || slug.includes('paycheck') || slug.includes('brutto-netto')) return 'salary';
  if (slug.includes('inflation')) return 'inflation';
  if (slug.includes('bmi')) return 'bmi';
  if (slug.includes('bmr') || slug.includes('tdee') || slug.includes('calorie')) return 'bmr';
  if (slug.includes('water-intake')) return 'water';
  if (slug.includes('sleep')) return 'sleep';
  if (slug.includes('pace')) return 'pace';
  if (slug.includes('days-between') || slug.includes('countdown') || slug.includes('date-calculator') || slug.includes('schengen')) return 'date-diff';
  if (slug.includes('age') || tool.category === 'date-time-calculators') return 'age';
  if (tool.category === 'health-fitness-nutrition') return 'bmi';
  return 'emi';
}

function SvgDonutAndBars({
  primaryLabel,
  secondaryLabel,
  primaryVal,
  secondaryVal,
  rows,
  barTitle = 'Year-by-Year Progression',
  xLabels,
  fmt = formatINR,
}: {
  primaryLabel: string;
  secondaryLabel: string;
  primaryVal: number;
  secondaryVal: number;
  rows: YearRow[];
  barTitle?: string;
  xLabels?: string[];
  fmt?: (n: number) => string;
}) {
  const total = Math.max(1, primaryVal + secondaryVal);
  const pFrac = Math.min(1, Math.max(0, primaryVal / total));
  const r = 42;
  const c = 2 * Math.PI * r;
  const pDash = c * pFrac;
  const sDash = c - pDash;

  const displayBars = rows.length > 15
    ? rows.filter((_, i) => i === 0 || i === rows.length - 1 || i % Math.ceil(rows.length / 12) === 0)
    : rows;
  const maxBar = Math.max(1, ...displayBars.map((row) => row.closingBalance));

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800">
      {/* Donut Breakdown */}
      <div className="md:col-span-5 flex items-center gap-4">
        <svg viewBox="0 0 110 110" className="w-28 h-28 shrink-0 -rotate-90" aria-label="Breakdown chart">
          <circle cx="55" cy="55" r={r} fill="none" stroke="currentColor" strokeWidth="14" className="text-neutral-200 dark:text-neutral-800" />
          <circle
            cx="55"
            cy="55"
            r={r}
            fill="none"
            stroke="#2563eb"
            strokeWidth="14"
            strokeDasharray={`${pDash} ${sDash}`}
          />
          <circle
            cx="55"
            cy="55"
            r={r}
            fill="none"
            stroke="#10b981"
            strokeWidth="14"
            strokeDasharray={`${sDash} ${pDash}`}
            strokeDashoffset={-pDash}
          />
        </svg>
        <div className="space-y-2 text-xs min-w-0">
          <div>
            <div className="flex items-center gap-1.5 text-neutral-500">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600 shrink-0" />
              <span className="truncate">{primaryLabel}</span>
            </div>
            <div className="font-mono font-bold text-neutral-900 dark:text-white">
              {fmt(primaryVal)} ({Math.round(pFrac * 100)}%)
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5 text-neutral-500">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
              <span className="truncate">{secondaryLabel}</span>
            </div>
            <div className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
              {fmt(secondaryVal)} ({Math.round((1 - pFrac) * 100)}%)
            </div>
          </div>
        </div>
      </div>

      {/* Growth / Comparison SVG Bar Chart */}
      <div className="md:col-span-7 flex flex-col justify-between">
        <div className="text-[11px] font-bold uppercase text-neutral-400 mb-2">
          {barTitle}
        </div>
        <div className="w-full h-28 flex items-end gap-1.5 pt-2">
          {displayBars.map((row, idx) => {
            const totalH = Math.max(8, Math.round((row.closingBalance / maxBar) * 100));
            const basePart =
              row.closingBalance > 0
                ? Math.min(100, Math.round((row.investedOrPrincipal / row.closingBalance) * 100))
                : 50;
            const axisLabel = xLabels?.[idx] ?? `Y${row.year}`;
            return (
              <div
                key={row.year}
                title={`${axisLabel}: ${fmt(row.closingBalance)}`}
                className="flex-1 flex flex-col items-center gap-1 h-full justify-end min-w-[14px]"
              >
                <div
                  style={{ height: `${totalH}%` }}
                  className="w-full rounded-t-md overflow-hidden flex flex-col-reverse bg-emerald-500/85"
                >
                  <div style={{ height: `${basePart}%` }} className="w-full bg-blue-600/90" />
                </div>
                <span className="text-[9px] font-mono text-neutral-400">{axisLabel}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: '$',
  GBP: '£',
  EUR: '€',
  INR: '₹',
  CAD: 'C$',
  AUD: 'A$',
  JPY: '¥',
  CHF: 'CHF ',
  SGD: 'S$',
  AED: 'AED ',
  SAR: 'SAR ',
};

export default function CalculatorEngine({ tool }: { tool: ToolDef }) {
  const calcType = detectCalcType(tool);
  const { region, profile } = useRegion();
  const slugLower = tool.slug.toLowerCase();
  const spec = (tool.spec ?? {}) as Record<string, string | number | boolean | undefined>;
  const specV1 = typeof spec.v1 === 'number' ? spec.v1 : undefined;
  const specV2 = typeof spec.v2 === 'number' ? spec.v2 : undefined;
  const specV3 = typeof spec.v3 === 'number' ? spec.v3 : undefined;
  const specCurrency = typeof spec.currency === 'string' ? spec.currency : undefined;

  const isIndiaSpecificSlug = /indian-|ppf|epf|nps|lakhs|crore|gratuity|-lpa-|\bgst-\d|-percent-gst|\bbima\b/i.test(tool.slug);
  const isGlobalForcedUsd = /^us-|\bus-|\b401k\b|\broth-ira\b|-usd\b|\bhsa-\b|\b529-/.test(slugLower);
  const isUkForced = /^uk-|stamp-duty|paye/.test(slugLower);
  const isEuForced = /^eu-|germany-|france-|spain-|italy-|netherlands-/.test(slugLower);

  const activeCurrencySym = isIndiaSpecificSlug
    ? '₹'
    : specCurrency && CURRENCY_SYMBOLS[specCurrency]
      ? CURRENCY_SYMBOLS[specCurrency]
      : specCurrency
        ? `${specCurrency} `
        : isGlobalForcedUsd
          ? '$'
          : isUkForced
            ? '£'
            : isEuForced
              ? '€'
              : profile.currencySymbol;
  const activeNumberLocale = isIndiaSpecificSlug
    ? 'en-IN'
    : isGlobalForcedUsd
      ? 'en-US'
      : isUkForced
        ? 'en-GB'
        : profile.numberLocale;
  const fmtMoney = (n: number) => formatCurrency(n, activeCurrencySym, activeNumberLocale);

  const initialTaxCountry: 'IN' | 'US' | 'UK' = isIndiaSpecificSlug
    ? 'IN'
    : isUkForced
      ? 'UK'
      : isGlobalForcedUsd || !isIndiaSpecificSlug
        ? region === 'IN'
          ? 'IN'
          : region === 'UK' || region === 'EU'
            ? 'UK'
            : 'US'
        : 'US';

  const [taxCountry, setTaxCountry] = useState<'IN' | 'US' | 'UK'>(initialTaxCountry);
  const [usContrib401k, setUsContrib401k] = useState<number>(specV2 ?? 6000);

  const isIndiaFinance =
    isIndiaSpecificSlug ||
    ((calcType === 'income-tax' && taxCountry === 'IN') ||
      calcType === 'ppf' ||
      calcType === 'epf' ||
      calcType === 'nps');

  // Common Financial Inputs honoring tool.spec defaults & regional scales
  const defaultPrincipal =
    specV1 !== undefined
      ? specV1
      : calcType === '401k'
        ? 95000
        : calcType === 'sip'
          ? isIndiaSpecificSlug || region === 'IN'
            ? 15000
            : 600
          : calcType === 'ppf'
            ? 150000
            : calcType === 'nps'
              ? 10000
              : calcType === 'emi'
                ? isIndiaSpecificSlug || region === 'IN'
                  ? 3500000
                  : 400000
                : calcType === 'tip' || calcType === 'discount' || calcType === 'margin'
                  ? 120
                  : calcType === 'electricity-bill'
                    ? 1500
                    : calcType === 'gpa-4'
                      ? 3.7
                      : 1000;

  const defaultRate =
    specV2 !== undefined
      ? specV2
      : calcType === 'emi'
        ? isIndiaSpecificSlug || region === 'IN'
          ? 8.5
          : 6.5
        : calcType === '401k'
          ? 6
          : calcType === 'sip'
            ? isIndiaSpecificSlug || region === 'IN'
              ? 12
              : 8
            : calcType === 'ppf'
              ? 7.1
              : calcType === 'epf'
                ? 8.25
                : calcType === 'nps'
                  ? 10
                  : calcType === 'tip'
                    ? 18
                    : calcType === 'discount'
                      ? 25
                      : 7;

  const defaultTenure =
    specV3 !== undefined
      ? specV3
      : calcType === 'ppf'
        ? 15
        : calcType === 'epf' || calcType === 'nps' || calcType === '401k'
          ? 25
          : calcType === 'emi'
            ? isIndiaSpecificSlug || region === 'IN'
              ? 20
              : 30
            : calcType === 'tip'
              ? 2
              : calcType === 'electricity-bill'
                ? 0.16
                : 20;

  const [principal, setPrincipal] = useState<number>(defaultPrincipal);
  const [rate, setRate] = useState<number>(defaultRate);
  const [tenureYears, setTenureYears] = useState<number>(defaultTenure);

  // EPF specific
  const [basicMonthly, setBasicMonthly] = useState<number>(45000);
  const [empContribPct, setEmpContribPct] = useState<number>(12);
  const [annualHikePct, setAnnualHikePct] = useState<number>(6);

  // Income Tax (US Federal / UK PAYE / India FY 2026-27)
  const [grossSalary, setGrossSalary] = useState<number>(
    specV1 ?? (initialTaxCountry === 'IN' ? 1500000 : initialTaxCountry === 'UK' ? 55000 : 95000)
  );
  const [isSalaried, setIsSalaried] = useState<boolean>(true);
  const [ded80C, setDed80C] = useState<number>(150000);
  const [ded80D, setDed80D] = useState<number>(25000);
  const [otherDed, setOtherDed] = useState<number>(50000);
  const [ageGroup, setAgeGroup] = useState<'under60' | 'senior' | 'super'>('under60');

  // Misc calc states
  const [cagrEnd, setCagrEnd] = useState<number>(1200000);
  const [gstRate, setGstRate] = useState<number>(
    specV2 !== undefined ? specV2 : isIndiaSpecificSlug ? 18 : profile.defaultTaxRate
  );
  const [gstInclusive, setGstInclusive] = useState<boolean>(false);
  const [pctA, setPctA] = useState<number>(specV1 ?? 25);
  const [pctB, setPctB] = useState<number>(specV2 ?? 400);
  const [birthDate, setBirthDate] = useState<string>('1998-06-15');
  const [endDate, setEndDate] = useState<string>('2026-11-28');
  const [weightKg, setWeightKg] = useState<number>(70);
  const [heightCm, setHeightCm] = useState<number>(172);
  const [ageNum, setAgeNum] = useState<number>(28);
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [showSchedule, setShowSchedule] = useState<boolean>(false);
  const [exportMsg, setExportMsg] = useState<string>('');

  // Yearly calculation model for India finance instruments
  const financeModel = useMemo((): {
    headlineLabel: string;
    headlineVal: string;
    kpiA: { label: string; val: string; raw: number };
    kpiB: { label: string; val: string; raw: number };
    kpiC: { label: string; val: string; raw: number };
    formula: string;
    rows: YearRow[];
  } | null => {
    if (calcType === '401k') {
      const salary = Math.max(0, principal);
      const contribPct = Math.min(50, Math.max(0, rate));
      const matchPct = 4;
      const annualReturn = 0.08 / 12;
      const monthlyTotal = (salary * ((contribPct + matchPct) / 100)) / 12;
      const monthlyOwn = (salary * (contribPct / 100)) / 12;
      const yrs = Math.max(1, Math.min(45, Math.round(tenureYears)));
      const rows: YearRow[] = [];
      let bal = 0;
      let ownTotal = 0;
      for (let yr = 1; yr <= yrs; yr++) {
        for (let m = 0; m < 12; m++) {
          bal = (bal + monthlyTotal) * (1 + annualReturn);
          ownTotal += monthlyOwn;
        }
        rows.push({
          year: yr,
          investedOrPrincipal: ownTotal,
          interestOrGain: Math.max(0, bal - ownTotal),
          closingBalance: bal,
        });
      }
      const matchTotal = (salary * (matchPct / 100)) * yrs;
      return {
        headlineLabel: 'Projected Retirement Balance',
        headlineVal: formatCurrency(bal, activeCurrencySym, activeNumberLocale),
        kpiA: { label: 'Your Contributions', val: formatCurrency(ownTotal, activeCurrencySym, activeNumberLocale), raw: ownTotal },
        kpiB: { label: 'Employer Match + Growth', val: formatCurrency(Math.max(0, bal - ownTotal), activeCurrencySym, activeNumberLocale), raw: Math.max(0, bal - ownTotal) },
        kpiC: { label: 'Safe 4% Annual Income', val: `${formatCurrency(bal * 0.04, activeCurrencySym, activeNumberLocale)}/yr`, raw: matchTotal },
        formula: `Monthly contribution (${contribPct}% self + ${matchPct}% employer match) compounded @ 8% p.a.`,
        rows,
      };
    }

    if (calcType === 'emi') {
      const P = Math.max(0, principal);
      const r = Math.max(0.01, rate) / 1200;
      const n = Math.max(1, Math.round(tenureYears * 12));
      const emi = (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
      const totalPayment = emi * n;
      const totalInterest = totalPayment - P;

      const rows: YearRow[] = [];
      let bal = P;
      for (let yr = 1; yr <= tenureYears; yr++) {
        let yrInterest = 0;
        let yrPrincipal = 0;
        for (let m = 0; m < 12; m++) {
          const mInt = bal * r;
          const mPrin = Math.min(bal, emi - mInt);
          yrInterest += mInt;
          yrPrincipal += mPrin;
          bal = Math.max(0, bal - mPrin);
        }
        rows.push({
          year: yr,
          investedOrPrincipal: yrPrincipal,
          interestOrGain: yrInterest,
          closingBalance: bal,
        });
      }

      return {
        headlineLabel: slugLower.includes('mortgage') ? 'Monthly Mortgage Payment' : 'Monthly Loan Payment',
        headlineVal: formatCurrency(emi, activeCurrencySym, activeNumberLocale),
        kpiA: { label: 'Principal Loan', val: formatCurrency(P, activeCurrencySym, activeNumberLocale), raw: P },
        kpiB: { label: 'Total Interest', val: formatCurrency(totalInterest, activeCurrencySym, activeNumberLocale), raw: totalInterest },
        kpiC: { label: 'Total Repayment', val: formatCurrency(totalPayment, activeCurrencySym, activeNumberLocale), raw: totalPayment },
        formula: 'Payment = [P × r × (1 + r)^n] / [(1 + r)^n - 1], where r = Annual Rate / 1200, n = Years × 12',
        rows,
      };
    }

    if (calcType === 'sip') {
      const monthly = Math.max(0, principal);
      const r = Math.max(0.01, rate) / 1200;
      const rows: YearRow[] = [];
      let bal = 0;
      for (let yr = 1; yr <= tenureYears; yr++) {
        for (let m = 0; m < 12; m++) {
          bal = (bal + monthly) * (1 + r);
        }
        const inv = monthly * yr * 12;
        rows.push({
          year: yr,
          investedOrPrincipal: inv,
          interestOrGain: Math.max(0, bal - inv),
          closingBalance: bal,
        });
      }
      const totalInv = monthly * tenureYears * 12;
      const estGains = Math.max(0, bal - totalInv);
      return {
        headlineLabel: 'Estimated Maturity Value',
        headlineVal: formatCurrency(bal, activeCurrencySym, activeNumberLocale),
        kpiA: { label: 'Total Invested', val: formatCurrency(totalInv, activeCurrencySym, activeNumberLocale), raw: totalInv },
        kpiB: { label: 'Wealth Gained', val: formatCurrency(estGains, activeCurrencySym, activeNumberLocale), raw: estGains },
        kpiC: { label: 'ROI Multiple', val: `${(bal / Math.max(1, totalInv)).toFixed(2)}x`, raw: bal },
        formula: 'FV = P × [((1 + i)^n - 1) / i] × (1 + i), compounded monthly',
        rows,
      };
    }

    if (calcType === 'ppf') {
      const annualDeposit = Math.min(150000, Math.max(500, principal));
      const r = rate / 100;
      const rows: YearRow[] = [];
      let bal = 0;
      for (let yr = 1; yr <= tenureYears; yr++) {
        bal = (bal + annualDeposit) * (1 + r);
        const inv = annualDeposit * yr;
        rows.push({
          year: yr,
          investedOrPrincipal: inv,
          interestOrGain: Math.max(0, bal - inv),
          closingBalance: bal,
        });
      }
      const totalInv = annualDeposit * tenureYears;
      const totalInt = Math.max(0, bal - totalInv);
      return {
        headlineLabel: 'PPF Tax-Free Maturity (E-E-E)',
        headlineVal: formatINR(bal),
        kpiA: { label: 'Total Deposited', val: formatINR(totalInv), raw: totalInv },
        kpiB: { label: 'PPF Interest Earned', val: formatINR(totalInt), raw: totalInt },
        kpiC: { label: 'Annual Cap (80C)', val: '₹1,50,000', raw: totalInv },
        formula: 'Annual Compounding (Govt notified 7.1% p.a.): Bal(y) = (Bal(y-1) + AnnualDeposit) × (1 + r)',
        rows,
      };
    }

    if (calcType === 'epf') {
      const rMonthly = rate / 1200;
      const rows: YearRow[] = [];
      let bal = 0;
      let cumContrib = 0;
      let curBasic = basicMonthly;
      for (let yr = 1; yr <= tenureYears; yr++) {
        const empM = curBasic * (empContribPct / 100);
        const erTotal = curBasic * 0.12;
        const epsCap = Math.min(1250, curBasic * 0.0833);
        const erEpfM = Math.max(0, erTotal - epsCap);
        const mTotal = empM + erEpfM;
        for (let m = 0; m < 12; m++) {
          bal = (bal + mTotal) * (1 + rMonthly);
          cumContrib += mTotal;
        }
        rows.push({
          year: yr,
          investedOrPrincipal: cumContrib,
          interestOrGain: Math.max(0, bal - cumContrib),
          closingBalance: bal,
        });
        curBasic *= 1 + annualHikePct / 100;
      }
      return {
        headlineLabel: 'Projected EPF Corpus',
        headlineVal: formatINR(bal),
        kpiA: { label: 'Employee + Employer EPF', val: formatINR(cumContrib), raw: cumContrib },
        kpiB: { label: 'EPF Interest (8.25%)', val: formatINR(bal - cumContrib), raw: bal - cumContrib },
        kpiC: { label: 'Monthly EPS Split', val: '8.33% (Max ₹1,250)', raw: bal },
        formula: 'EPFO Monthly Accrual: Employee 12% + Employer (12% - EPS 8.33% capped at ₹1,250/mo) @ 8.25% p.a.',
        rows,
      };
    }

    if (calcType === 'nps') {
      const monthly = Math.max(500, principal);
      const rM = rate / 1200;
      const rows: YearRow[] = [];
      let bal = 0;
      for (let yr = 1; yr <= tenureYears; yr++) {
        for (let m = 0; m < 12; m++) {
          bal = (bal + monthly) * (1 + rM);
        }
        const inv = monthly * yr * 12;
        rows.push({
          year: yr,
          investedOrPrincipal: inv,
          interestOrGain: Math.max(0, bal - inv),
          closingBalance: bal,
        });
      }
      const totalInv = monthly * tenureYears * 12;
      const lump60 = bal * 0.6;
      const annuity40 = bal * 0.4;
      const estMonthlyPension = (annuity40 * 0.06) / 12;
      return {
        headlineLabel: 'NPS Corpus & Monthly Pension',
        headlineVal: formatINR(bal),
        kpiA: { label: '60% Tax-Free Lumpsum', val: formatINR(lump60), raw: lump60 },
        kpiB: { label: '40% Annuity Fund', val: formatINR(annuity40), raw: annuity40 },
        kpiC: { label: 'Est. Pension (@6% Annuity)', val: `${formatINR(estMonthlyPension)}/mo`, raw: totalInv },
        formula: 'Corpus = Monthly SIP × [((1+i)^n - 1)/i] × (1+i); Split: 60% Exempt Lumpsum + 40% Annuity',
        rows,
      };
    }

    return null;
  }, [
    calcType,
    principal,
    rate,
    tenureYears,
    basicMonthly,
    empContribPct,
    annualHikePct,
    activeCurrencySym,
    activeNumberLocale,
    slugLower,
  ]);

  const taxReport = useMemo(() => {
    if (calcType !== 'income-tax') return null;
    const newReg = computeNewRegimeTaxFY2627(grossSalary, isSalaried);
    const oldReg = computeOldRegimeTaxFY2627(grossSalary, isSalaried, ded80C, ded80D, otherDed, ageGroup);
    const diff = oldReg.totalTax - newReg.totalTax;
    const best = diff >= 0 ? 'New Tax Regime' : 'Old Tax Regime';
    return {
      newReg,
      oldReg,
      best,
      savings: Math.abs(diff),
    };
  }, [calcType, grossSalary, isSalaried, ded80C, ded80D, otherDed, ageGroup]);

  const exportCsv = () => {
    let csv = '';
    if (taxReport) {
      csv = [
        'Regime,Gross Income,Taxable Income,Slab Tax,Rebate 87A,Surcharge,4% Cess,Total Tax Payable',
        `New Regime (FY 2026-27),${grossSalary},${taxReport.newReg.taxable},${Math.round(taxReport.newReg.slabTax)},${Math.round(taxReport.newReg.rebate87A)},${Math.round(taxReport.newReg.surcharge)},${Math.round(taxReport.newReg.cess)},${Math.round(taxReport.newReg.totalTax)}`,
        `Old Regime (FY 2026-27),${grossSalary},${taxReport.oldReg.taxable},${Math.round(taxReport.oldReg.slabTax)},${Math.round(taxReport.oldReg.rebate87A)},${Math.round(taxReport.oldReg.surcharge)},${Math.round(taxReport.oldReg.cess)},${Math.round(taxReport.oldReg.totalTax)}`,
      ].join('\n');
    } else if (financeModel) {
      csv = [
        'Year,Principal or Invested (INR),Interest or Gain (INR),Closing Balance (INR)',
        ...financeModel.rows.map(
          (r) =>
            `${r.year},${Math.round(r.investedOrPrincipal)},${Math.round(r.interestOrGain)},${Math.round(r.closingBalance)}`
        ),
      ].join('\n');
    } else {
      return;
    }

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `snaptools-${calcType}-fy2026-27.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    setExportMsg('Exported CSV spreadsheet locally!');
    setTimeout(() => setExportMsg(''), 3000);
  };

  const exportPdfReport = async () => {
    try {
      const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
      const doc = await PDFDocument.create();
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const bold = await doc.embedFont(StandardFonts.HelveticaBold);
      let page = doc.addPage([595.28, 841.89]);
      let y = 785;

      page.drawText(toWinAnsiSafe(`SnapTools Financial Report - ${tool.title}`), {
        x: 45,
        y,
        size: 16,
        font: bold,
        color: rgb(0.1, 0.28, 0.72),
      });
      y -= 20;
      page.drawText(
        isIndiaFinance
          ? 'Updated for FY 2026-27 (AY 2027-28) | 100% Client-Side Computation'
          : '100% Client-Side Financial Computation | Zero Server Uploads',
        {
          x: 45,
          y,
          size: 10,
          font,
          color: rgb(0.35, 0.35, 0.4),
        }
      );
      y -= 28;

      if (taxReport) {
        const lines = [
          `Gross Annual Income: ${toWinAnsiSafe(fmtMoney(grossSalary))}`,
          `Recommended Regime: ${taxReport.best} (Saves ${toWinAnsiSafe(fmtMoney(taxReport.savings))})`,
          '',
          `NEW REGIME (Sec 115BAC): Taxable = Rs. ${Math.round(taxReport.newReg.taxable).toLocaleString('en-IN')} | Total Tax = Rs. ${Math.round(taxReport.newReg.totalTax).toLocaleString('en-IN')}`,
          `OLD REGIME (with Deductions): Taxable = Rs. ${Math.round(taxReport.oldReg.taxable).toLocaleString('en-IN')} | Total Tax = Rs. ${Math.round(taxReport.oldReg.totalTax).toLocaleString('en-IN')}`,
          '',
          'New Regime FY 2026-27 Slab Breakdown:',
          ...taxReport.newReg.slabs.map((s) => `  - ${toWinAnsiSafe(s.range)} (${s.rate}): Rs. ${Math.round(s.tax).toLocaleString('en-IN')}`),
        ];
        for (const ln of lines) {
          page.drawText(toWinAnsiSafe(ln), { x: 45, y, size: 10.5, font, color: rgb(0.1, 0.1, 0.1) });
          y -= 18;
        }
      } else if (financeModel) {
        const summaryLines = [
          `${financeModel.headlineLabel}: ${toWinAnsiSafe(financeModel.headlineVal)}`,
          `${financeModel.kpiA.label}: ${toWinAnsiSafe(financeModel.kpiA.val)}`,
          `${financeModel.kpiB.label}: ${toWinAnsiSafe(financeModel.kpiB.val)}`,
          `${financeModel.kpiC.label}: ${toWinAnsiSafe(financeModel.kpiC.val)}`,
          `Formula: ${toWinAnsiSafe(financeModel.formula)}`,
          '',
          'Year  | Principal / Invested      | Interest / Gain          | Closing Balance',
          '--------------------------------------------------------------------------------',
        ];
        for (const ln of summaryLines) {
          page.drawText(ln, { x: 45, y, size: 10, font: ln.startsWith('Year') ? bold : font, color: rgb(0.12, 0.12, 0.12) });
          y -= 16;
        }
        for (const row of financeModel.rows) {
          if (y < 52) {
            page = doc.addPage([595.28, 841.89]);
            y = 790;
          }
          const line = `Yr ${String(row.year).padStart(2, '0')} | ${toWinAnsiSafe(fmtMoney(row.investedOrPrincipal)).padEnd(23)} | ${toWinAnsiSafe(fmtMoney(row.interestOrGain)).padEnd(22)} | ${toWinAnsiSafe(fmtMoney(row.closingBalance))}`;
          page.drawText(line, { x: 45, y, size: 9.5, font, color: rgb(0.15, 0.15, 0.15) });
          y -= 15;
        }
      }

      const bytes = await doc.save();
      const copy = new Uint8Array(bytes.byteLength);
      copy.set(bytes);
      const blob = new Blob([copy.buffer], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `snaptools-${calcType}-report.pdf`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 2500);
      setExportMsg('Downloaded formatted PDF report!');
      setTimeout(() => setExportMsg(''), 3000);
    } catch {
      setExportMsg('Could not export PDF report.');
    }
  };

  return (
    <div className="p-5 sm:p-8 rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-xl space-y-6">
      {/* Header Badge + Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 dark:border-neutral-800 pb-4">
        <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-neutral-900 dark:text-white">
          <Calculator className="w-5 h-5 text-blue-600" />
          <span>{tool.title}</span>
          {isIndiaFinance ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-800 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
              <Sparkles className="w-3 h-3" /> Updated for FY 2026&ndash;27 (AY 2027&ndash;28)
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-950/70 border border-blue-200 dark:border-blue-800 text-[11px] font-bold text-blue-700 dark:text-blue-300">
              {profile.shortLabel} ({activeCurrencySym})
            </span>
          )}
        </div>

        {(financeModel || taxReport) && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={exportCsv}
              className="min-h-[44px] px-3.5 py-2 rounded-xl border border-neutral-200 dark:border-neutral-700 hover:border-blue-500 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-600" /> Export CSV
            </button>
            <button
              type="button"
              onClick={exportPdfReport}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <Download className="w-4 h-4" /> PDF Report
            </button>
          </div>
        )}
      </div>

      {exportMsg && (
        <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-900 text-xs font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {exportMsg}
        </div>
      )}

      {/* 1. GLOBAL & INDIA INCOME TAX CALCULATOR */}
      {calcType === 'income-tax' && taxReport && (
        <div className="space-y-6">
          {/* Jurisdiction Switcher */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-bold text-neutral-500">Tax Regime:</span>
            {(
              [
                { id: 'US', label: 'US Federal 2026 ($)' },
                { id: 'UK', label: 'UK PAYE + NI (£)' },
                { id: 'IN', label: 'India FY 2026–27 (₹)' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTaxCountry(opt.id)}
                className={`min-h-[36px] px-3 py-1.5 rounded-xl font-bold cursor-pointer transition ${
                  taxCountry === opt.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {taxCountry === 'US' && (() => {
            const us = computeUsFederalTax2026(grossSalary, usContrib401k);
            return (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-bold text-neutral-500 uppercase mb-1">
                      Gross Annual Income (USD $)
                    </label>
                    <input
                      type="number"
                      value={grossSalary}
                      onChange={(e) => setGrossSalary(Math.max(0, Number(e.target.value)))}
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 font-mono font-bold text-base"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-neutral-500 uppercase mb-1">
                      Traditional 401(k) Contribution ($)
                    </label>
                    <input
                      type="number"
                      value={usContrib401k}
                      onChange={(e) => setUsContrib401k(Math.max(0, Number(e.target.value)))}
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 font-mono font-bold text-base"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-4 rounded-2xl bg-blue-600 text-white">
                    <div className="text-blue-100 uppercase font-bold">Est. US Federal Tax</div>
                    <div className="text-2xl font-mono font-black mt-1">
                      {formatCurrency(us.federalTax, '$', 'en-US')}
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800">
                    <div className="text-neutral-500 font-bold">Taxable Income (After $15k Std Ded)</div>
                    <div className="text-lg font-mono font-bold mt-1">
                      {formatCurrency(us.taxable, '$', 'en-US')}
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800">
                    <div className="text-neutral-500 font-bold">Effective Federal Rate</div>
                    <div className="text-lg font-mono font-bold mt-1">{us.effectivePct.toFixed(1)}%</div>
                  </div>
                </div>
              </div>
            );
          })()}

          {taxCountry === 'UK' && (() => {
            const usedGross = grossSalary;
            const uk = computeUkPayeTax(usedGross);
            return (
              <div className="space-y-4">
                <div className="text-xs max-w-xs">
                  <label className="block font-bold text-neutral-500 uppercase mb-1">
                    Annual Salary (GBP £)
                  </label>
                  <input
                    type="number"
                    value={grossSalary}
                    onChange={(e) => setGrossSalary(Math.max(0, Number(e.target.value)))}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 font-mono font-bold text-base"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-4 rounded-2xl bg-blue-600 text-white">
                    <div className="text-blue-100 uppercase font-bold">Income Tax + Class 1 NI</div>
                    <div className="text-2xl font-mono font-black mt-1">
                      {formatCurrency(uk.totalTax, '£', 'en-GB')}
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800">
                    <div className="text-neutral-500 font-bold">Annual Take-Home</div>
                    <div className="text-lg font-mono font-bold mt-1">
                      {formatCurrency(Math.max(0, usedGross - uk.totalTax), '£', 'en-GB')}
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800">
                    <div className="text-neutral-500 font-bold">Personal Allowance</div>
                    <div className="text-lg font-mono font-bold mt-1">
                      {formatCurrency(uk.personalAllowance, '£', 'en-GB')}
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {taxCountry === 'IN' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-bold text-neutral-500 uppercase mb-1">
                Gross Annual Income (₹)
              </label>
              <input
                type="number"
                value={grossSalary}
                onChange={(e) => setGrossSalary(Math.max(0, Number(e.target.value)))}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-base font-mono font-bold"
              />
            </div>
            <div>
              <label className="block font-bold text-neutral-500 uppercase mb-1">
                Age Bracket (Old Regime Exemption)
              </label>
              <select
                value={ageGroup}
                onChange={(e) => setAgeGroup(e.target.value as 'under60' | 'senior' | 'super')}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 font-semibold"
              >
                <option value="under60">Below 60 Years (₹2.5L Exempt)</option>
                <option value="senior">Senior Citizen 60–80 (₹3L Exempt)</option>
                <option value="super">Super Senior 80+ (₹5L Exempt)</option>
              </select>
            </div>
            <label className="flex items-center gap-2 font-bold text-neutral-700 dark:text-neutral-200 cursor-pointer pt-5">
              <input
                type="checkbox"
                checked={isSalaried}
                onChange={(e) => setIsSalaried(e.target.checked)}
                className="w-4 h-4 accent-blue-600"
              />
              Salaried Employee (Std Ded ₹75k New / ₹50k Old)
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800">
            <div>
              <label className="block font-bold text-neutral-500 uppercase mb-1">
                Section 80C (Old Regime, Max ₹1.5L)
              </label>
              <input
                type="number"
                max={150000}
                value={ded80C}
                onChange={(e) => setDed80C(Math.min(150000, Math.max(0, Number(e.target.value))))}
                className="w-full min-h-[44px] px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-neutral-500 uppercase mb-1">
                Section 80D Health Insurance (Old)
              </label>
              <input
                type="number"
                value={ded80D}
                onChange={(e) => setDed80D(Math.max(0, Number(e.target.value)))}
                className="w-full min-h-[44px] px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-neutral-500 uppercase mb-1">
                HRA / Sec 24(b) / NPS 80CCD(1B) (Old)
              </label>
              <input
                type="number"
                value={otherDed}
                onChange={(e) => setOtherDed(Math.max(0, Number(e.target.value)))}
                className="w-full min-h-[44px] px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 font-mono"
              />
            </div>
          </div>

          {/* Winner Banner */}
          <div className="p-5 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-blue-500/10 to-indigo-500/10 border border-emerald-400/40 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs font-bold uppercase text-emerald-700 dark:text-emerald-300">
                FY 2026&ndash;27 Recommendation
              </div>
              <div className="text-xl sm:text-2xl font-black text-neutral-900 dark:text-white mt-0.5">
                {taxReport.best} saves {formatINR(taxReport.savings)}/year
              </div>
            </div>
            <div className="flex gap-4 text-xs">
              <div>
                <div className="text-neutral-500">New Regime Tax</div>
                <div className="text-lg font-mono font-extrabold text-blue-600">{formatINR(taxReport.newReg.totalTax)}</div>
              </div>
              <div>
                <div className="text-neutral-500">Old Regime Tax</div>
                <div className="text-lg font-mono font-extrabold text-neutral-800 dark:text-neutral-200">{formatINR(taxReport.oldReg.totalTax)}</div>
              </div>
            </div>
          </div>

          <SvgDonutAndBars
            primaryLabel="Annual Take-Home"
            secondaryLabel="New Regime Tax Payable"
            primaryVal={Math.max(0, grossSalary - taxReport.newReg.totalTax)}
            secondaryVal={taxReport.newReg.totalTax}
            barTitle="Take-Home vs Tax: New vs Old Regime"
            xLabels={['New Regime', 'Old Regime']}
            rows={[
              { year: 1, investedOrPrincipal: Math.max(0, grossSalary - taxReport.newReg.totalTax), interestOrGain: taxReport.newReg.totalTax, closingBalance: grossSalary },
              { year: 2, investedOrPrincipal: Math.max(0, grossSalary - taxReport.oldReg.totalTax), interestOrGain: taxReport.oldReg.totalTax, closingBalance: grossSalary },
            ]}
          />

          <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 text-xs space-y-2">
            <div className="font-bold flex items-center gap-1.5 text-neutral-800 dark:text-neutral-200">
              <Info className="w-4 h-4 text-blue-600" /> Official FY 2026&ndash;27 Formula (Sec 115BAC New vs Old)
            </div>
            <p className="text-neutral-600 dark:text-neutral-400">
              New Regime Tax Slabs: 0–₹4L (0%), ₹4L–₹8L (5%), ₹8L–₹12L (10%), ₹12L–₹16L (15%), ₹16L–₹20L (20%), ₹20L–₹24L (25%), &gt;₹24L (30%) + Sec 87A Rebate zeroing tax up to ₹12L taxable (₹12.75L salaried) + Surcharge + 4% Cess.
            </p>
          </div>
            </>
          )}
        </div>
      )}

      {/* 2. EMI / SIP / PPF / EPF / NPS FINANCIAL WORKBENCH */}
      {financeModel && (
        <div className="space-y-6">
          {calcType === 'epf' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              <div>
                <label className="block font-bold text-neutral-500 uppercase mb-1">Basic + DA (Monthly ₹)</label>
                <input
                  type="number"
                  value={basicMonthly}
                  onChange={(e) => setBasicMonthly(Number(e.target.value) || 0)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-mono font-bold"
                />
              </div>
              <div>
                <label className="block font-bold text-neutral-500 uppercase mb-1">Employee Share (%)</label>
                <input
                  type="number"
                  min={12}
                  max={100}
                  value={empContribPct}
                  onChange={(e) => setEmpContribPct(Number(e.target.value) || 12)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-mono"
                />
              </div>
              <div>
                <label className="block font-bold text-neutral-500 uppercase mb-1">EPF Interest (% p.a.)</label>
                <input
                  type="number"
                  step={0.05}
                  value={rate}
                  onChange={(e) => setRate(Number(e.target.value) || 8.25)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-mono"
                />
              </div>
              <div>
                <label className="block font-bold text-neutral-500 uppercase mb-1">
                  Annual Salary Hike ({annualHikePct}%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={30}
                  value={annualHikePct}
                  onChange={(e) => setAnnualHikePct(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-mono"
                />
              </div>
              <div className="sm:col-span-2 lg:col-span-4">
                <label className="block font-bold text-neutral-500 uppercase mb-1">Years to Retirement ({tenureYears}y)</label>
                <input
                  type="range"
                  min={1}
                  max={38}
                  value={tenureYears}
                  onChange={(e) => setTenureYears(Number(e.target.value))}
                  className="w-full h-11 accent-blue-600"
                />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="block font-bold text-neutral-500 uppercase mb-1">
                  {calcType === 'emi'
                    ? `Loan / Mortgage Amount (${activeCurrencySym})`
                    : calcType === '401k'
                      ? `Annual Salary / Corpus (${activeCurrencySym})`
                      : calcType === 'ppf'
                        ? 'Yearly PPF Deposit (Max ₹1.5L)'
                        : `Monthly Contribution (${activeCurrencySym})`}
                </label>
                <input
                  type="number"
                  value={principal}
                  onChange={(e) => setPrincipal(Math.max(0, Number(e.target.value)))}
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-base font-mono font-bold"
                />
              </div>
              <div>
                <label className="block font-bold text-neutral-500 uppercase mb-1">
                  {calcType === '401k'
                    ? `Your Contribution (${rate}% + 4% Match)`
                    : `Interest / Expected Return (${rate}% p.a.)`}
                </label>
                <input
                  type="number"
                  step={0.1}
                  min={0.5}
                  max={40}
                  value={rate}
                  onChange={(e) => setRate(Number(e.target.value) || 0)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-base font-mono font-bold"
                />
              </div>
              <div>
                <label className="block font-bold text-neutral-500 uppercase mb-1">
                  Tenure: {tenureYears} Years
                </label>
                <input
                  type="range"
                  min={1}
                  max={40}
                  value={tenureYears}
                  onChange={(e) => setTenureYears(Number(e.target.value))}
                  className="w-full h-11 accent-blue-600 cursor-pointer"
                />
              </div>
            </div>
          )}

          {/* KPI Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-md">
              <div className="text-[11px] font-semibold text-blue-100 uppercase">{financeModel.headlineLabel}</div>
              <div className="text-2xl font-mono font-black mt-1">{financeModel.headlineVal}</div>
            </div>
            {[financeModel.kpiA, financeModel.kpiB, financeModel.kpiC].map((k) => (
              <div
                key={k.label}
                className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-950/70"
              >
                <div className="text-[11px] font-bold text-neutral-500 uppercase">{k.label}</div>
                <div className="text-lg font-mono font-extrabold text-neutral-900 dark:text-white mt-1">
                  {k.val}
                </div>
              </div>
            ))}
          </div>

          <SvgDonutAndBars
            primaryLabel={financeModel.kpiA.label}
            secondaryLabel={financeModel.kpiB.label}
            primaryVal={financeModel.kpiA.raw}
            secondaryVal={financeModel.kpiB.raw}
            rows={financeModel.rows}
            fmt={fmtMoney}
          />

          {/* Formula Disclosure + Expandable Amortization / Projection Table */}
          <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 text-xs space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold flex items-center gap-1.5 text-neutral-800 dark:text-neutral-200">
                <Info className="w-4 h-4 text-blue-600" /> Mathematical Formula
              </span>
              <button
                type="button"
                onClick={() => setShowSchedule((s) => !s)}
                className="min-h-[36px] px-3 rounded-lg bg-neutral-100 dark:bg-neutral-800 font-bold flex items-center gap-1 cursor-pointer"
              >
                {showSchedule ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                <span>{showSchedule ? 'Hide Schedule Table' : `View ${financeModel.rows.length}-Year Schedule`}</span>
              </button>
            </div>
            <code className="block font-mono text-[11px] text-neutral-600 dark:text-neutral-400">
              {financeModel.formula}
            </code>

            {showSchedule && (
              <div className="max-h-72 overflow-y-auto pt-2 border-t border-neutral-100 dark:border-neutral-800">
                <table className="w-full text-left font-mono text-[11px]">
                  <thead className="text-neutral-500 border-b border-neutral-200 dark:border-neutral-800">
                    <tr>
                      <th className="py-2 pr-3">Year</th>
                      <th className="py-2 pr-3">{financeModel.kpiA.label}</th>
                      <th className="py-2 pr-3">{financeModel.kpiB.label}</th>
                      <th className="py-2">Closing Balance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/60">
                    {financeModel.rows.map((r) => (
                      <tr key={r.year}>
                        <td className="py-1.5 pr-3 font-bold">Y{r.year}</td>
                        <td className="py-1.5 pr-3">{fmtMoney(r.investedOrPrincipal)}</td>
                        <td className="py-1.5 pr-3 text-emerald-600 dark:text-emerald-400">
                          {fmtMoney(r.interestOrGain)}
                        </td>
                        <td className="py-1.5 font-bold">{fmtMoney(r.closingBalance)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. GLOBAL VAT / SALES TAX & GST CALCULATORS */}
      {calcType === 'gst' && (
        <div className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-bold text-neutral-500 uppercase mb-1">Amount ({activeCurrencySym})</label>
              <input
                type="number"
                value={principal}
                onChange={(e) => setPrincipal(Number(e.target.value) || 0)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-mono text-base font-bold"
              />
            </div>
            <div>
              <label className="block font-bold text-neutral-500 uppercase mb-1">Tax / VAT / GST Slab (%)</label>
              <div className="flex gap-1.5">
                {[5, 8.25, 10, 13, 18, 20].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setGstRate(s)}
                    className={`flex-1 min-h-[44px] rounded-xl font-bold cursor-pointer ${
                      gstRate === s ? 'bg-blue-600 text-white' : 'bg-neutral-100 dark:bg-neutral-800'
                    }`}
                  >
                    {s}%
                  </button>
                ))}
              </div>
            </div>
            <label className="flex items-center gap-2 font-bold pt-5 cursor-pointer">
              <input
                type="checkbox"
                checked={gstInclusive}
                onChange={(e) => setGstInclusive(e.target.checked)}
                className="w-4 h-4 accent-blue-600"
              />
              Amount Already Includes Tax
            </label>
          </div>
          {(() => {
            const base = gstInclusive ? principal / (1 + gstRate / 100) : principal;
            const gstAmt = base * (gstRate / 100);
            return (
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800">
                  <div className="text-neutral-500">Taxable Base (Net)</div>
                  <div className="text-lg font-mono font-bold mt-1">{fmtMoney(base)}</div>
                </div>
                <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800">
                  <div className="text-neutral-500">
                    {isIndiaSpecificSlug || region === 'IN' ? `CGST / SGST (${gstRate / 2}%)` : `Tax Share (${gstRate}%)`}
                  </div>
                  <div className="text-lg font-mono font-bold mt-1">
                    {isIndiaSpecificSlug || region === 'IN' ? fmtMoney(gstAmt / 2) : `${gstRate}%`}
                  </div>
                </div>
                <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800">
                  <div className="text-neutral-500">Total Tax / VAT ({gstRate}%)</div>
                  <div className="text-lg font-mono font-bold mt-1">{fmtMoney(gstAmt)}</div>
                </div>
                <div className="p-4 rounded-2xl bg-blue-600 text-white">
                  <div className="text-blue-100">Grand Invoice Total</div>
                  <div className="text-lg font-mono font-black mt-1">{fmtMoney(base + gstAmt)}</div>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* 4. HEALTH & FITNESS (BMI / BMR / WATER / SLEEP / PACE) */}
      {(calcType === 'bmi' || calcType === 'bmr' || calcType === 'water' || calcType === 'sleep' || calcType === 'pace') && (
        <div className="space-y-4 text-xs">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block font-bold text-neutral-500 uppercase mb-1">Weight (kg)</label>
              <input
                type="number"
                value={weightKg}
                onChange={(e) => setWeightKg(Number(e.target.value) || 0)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-neutral-500 uppercase mb-1">Height (cm)</label>
              <input
                type="number"
                value={heightCm}
                onChange={(e) => setHeightCm(Number(e.target.value) || 0)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-neutral-500 uppercase mb-1">Age (Years)</label>
              <input
                type="number"
                value={ageNum}
                onChange={(e) => setAgeNum(Number(e.target.value) || 0)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-neutral-500 uppercase mb-1">Sex</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as 'male' | 'female')}
                className="w-full min-h-[44px] px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-semibold"
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>
          </div>
          {(() => {
            const hm = Math.max(0.5, heightCm / 100);
            const bmi = weightKg / (hm * hm);
            const bmr = 10 * weightKg + 6.25 * heightCm - 5 * ageNum + (gender === 'male' ? 5 : -161);
            const waterLiters = weightKg * 0.033;
            return (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-4 rounded-2xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/40 dark:bg-emerald-950/30">
                  <div className="flex items-center gap-1.5 font-bold text-emerald-700 dark:text-emerald-300">
                    <Activity className="w-4 h-4" /> BMI Index
                  </div>
                  <div className="text-2xl font-mono font-black mt-1">{bmi.toFixed(1)}</div>
                </div>
                <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800">
                  <div className="font-bold text-neutral-500">BMR (Basal Calories)</div>
                  <div className="text-2xl font-mono font-black mt-1">{Math.round(bmr)} kcal/day</div>
                </div>
                <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800">
                  <div className="font-bold text-neutral-500">Recommended Water</div>
                  <div className="text-2xl font-mono font-black mt-1">{waterLiters.toFixed(2)} L/day</div>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* 5. AGE & DATE DIFFERENCE */}
      {(calcType === 'age' || calcType === 'date-diff') && (
        <div className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-neutral-500 uppercase mb-1">Start / Birth Date</label>
              <input
                type="date"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-neutral-500 uppercase mb-1">Target Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-mono"
              />
            </div>
          </div>
          {(() => {
            const d1 = new Date(birthDate);
            const d2 = new Date(endDate);
            const diffDays = Math.round(Math.abs(d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24));
            const years = Math.floor(diffDays / 365.25);
            const months = Math.floor((diffDays % 365.25) / 30.4375);
            return (
              <div className="p-5 rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 flex items-center gap-3">
                <Calendar className="w-6 h-6 text-blue-600 shrink-0" />
                <div className="text-sm sm:text-base font-bold text-neutral-900 dark:text-white">
                  {years} Years, {months} Months ({diffDays.toLocaleString()} Total Days)
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* 6. REMAINING GENERAL FINANCIAL / MATH CALCULATORS (FD, RD, COMPOUND, CAGR, DISCOUNT, TIP, PERCENTAGE, MARGIN, SALARY, INFLATION) */}
      {!taxReport &&
        !financeModel &&
        calcType !== 'gst' &&
        calcType !== 'bmi' &&
        calcType !== 'bmr' &&
        calcType !== 'water' &&
        calcType !== 'sleep' &&
        calcType !== 'pace' &&
        calcType !== 'age' &&
        calcType !== 'date-diff' && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block font-bold text-neutral-500 uppercase mb-1">
                  {calcType === 'percentage'
                    ? 'Percentage (%)'
                    : calcType === 'electricity-bill'
                      ? 'Device Power (Watts)'
                      : calcType === 'gpa-4'
                        ? 'GPA Score / Percentage'
                        : calcType === 'tip'
                          ? `Bill Subtotal (${activeCurrencySym})`
                          : `Primary Value (${activeCurrencySym})`}
                </label>
                <input
                  type="number"
                  step="any"
                  value={calcType === 'percentage' ? pctA : principal}
                  onChange={(e) =>
                    calcType === 'percentage'
                      ? setPctA(Number(e.target.value) || 0)
                      : setPrincipal(Number(e.target.value) || 0)
                  }
                  className="w-full min-h-[44px] px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-mono text-base font-bold"
                />
              </div>
              <div>
                <label className="block font-bold text-neutral-500 uppercase mb-1">
                  {calcType === 'percentage'
                    ? 'Of Base Value'
                    : calcType === 'cagr'
                      ? 'Final Value'
                      : calcType === 'electricity-bill'
                        ? 'Daily Usage (Hours)'
                        : calcType === 'gpa-4'
                          ? 'Scale Max (4.0 / 10.0 / 100)'
                          : calcType === 'tip'
                            ? 'Tip Rate (%)'
                            : 'Rate / Discount (%)'}
                </label>
                <input
                  type="number"
                  step="any"
                  value={
                    calcType === 'percentage' ? pctB : calcType === 'cagr' ? cagrEnd : rate
                  }
                  onChange={(e) => {
                    const v = Number(e.target.value) || 0;
                    if (calcType === 'percentage') setPctB(v);
                    else if (calcType === 'cagr') setCagrEnd(v);
                    else setRate(v);
                  }}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-mono text-base font-bold"
                />
              </div>
              <div>
                <label className="block font-bold text-neutral-500 uppercase mb-1">
                  {calcType === 'tip'
                    ? 'Split Between (People)'
                    : calcType === 'electricity-bill'
                      ? `Electricity Tariff (${activeCurrencySym}/kWh)`
                      : 'Years / Scale Factor'}
                </label>
                <input
                  type="number"
                  step="any"
                  min={0}
                  value={tenureYears}
                  onChange={(e) => setTenureYears(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-mono text-base font-bold"
                />
              </div>
            </div>

            {(() => {
              let label = 'Computed Result';
              let valueText = '';
              if (calcType === 'percentage') {
                label = `${pctA}% of ${pctB}`;
                valueText = ((pctA / 100) * pctB).toLocaleString(undefined, { maximumFractionDigits: 4 });
              } else if (calcType === 'cagr') {
                const cagr = principal > 0 && cagrEnd > 0 ? (Math.pow(cagrEnd / principal, 1 / Math.max(1, tenureYears)) - 1) * 100 : 0;
                label = `${tenureYears}-Year CAGR`;
                valueText = `${cagr.toFixed(2)}% p.a.`;
              } else if (calcType === 'discount' || calcType === 'margin') {
                const finalP = principal * (1 - rate / 100);
                label = calcType === 'margin' ? 'Net Payout After Fee' : `Final Price After ${rate}% Off`;
                valueText = `${fmtMoney(finalP)} (Saved/Fee: ${fmtMoney(principal * (rate / 100))})`;
              } else if (calcType === 'tip') {
                const tip = principal * (rate / 100);
                const people = Math.max(1, Math.round(tenureYears));
                const grand = principal + tip;
                label = `Total With ${rate}% Tip (${people} ${people === 1 ? 'Person' : 'People'})`;
                valueText = `${fmtMoney(grand)} • ${fmtMoney(grand / people)}/person (Tip: ${fmtMoney(tip)})`;
              } else if (calcType === 'electricity-bill') {
                const monthlyKwh = (principal * rate * 30) / 1000;
                const monthlyCost = monthlyKwh * tenureYears;
                label = `Monthly Usage (${monthlyKwh.toFixed(1)} kWh / 30 days)`;
                valueText = `${activeCurrencySym}${monthlyCost.toFixed(2)}/mo • ${activeCurrencySym}${(monthlyCost * 12).toFixed(2)}/yr`;
              } else if (calcType === 'gpa-4') {
                const pct = principal <= 4 ? (principal / 4) * 100 : principal <= 10 ? principal * 10 : principal;
                const gpa4 = Math.min(4, Math.max(0, (pct / 100) * 4));
                const ukClass = pct >= 70 ? 'First Class (1st)' : pct >= 60 ? 'Upper Second (2:1)' : pct >= 50 ? 'Lower Second (2:2)' : 'Pass / Third';
                label = `International Grade Equivalent (${pct.toFixed(1)}%)`;
                valueText = `${gpa4.toFixed(2)} / 4.0 US GPA • UK: ${ukClass}`;
              } else if (calcType === 'inflation') {
                const futureCost = principal * Math.pow(1 + rate / 100, tenureYears);
                label = `Inflation-Adjusted Cost (${tenureYears}y)`;
                valueText = fmtMoney(futureCost);
              } else if (calcType === 'salary') {
                label = 'Estimated Monthly Gross';
                valueText = `${fmtMoney(principal / 12)}/month`;
              } else {
                const maturity = principal * Math.pow(1 + rate / 400, tenureYears * 4);
                label = 'Compounded Maturity Value';
                valueText = fmtMoney(maturity);
              }
              return (
                <div className="p-5 rounded-2xl bg-blue-600 text-white flex items-center gap-3">
                  <DollarSign className="w-6 h-6 shrink-0 text-blue-200" />
                  <div>
                    <div className="text-[11px] uppercase font-bold text-blue-100">{label}</div>
                    <div className="text-2xl font-mono font-black">{valueText}</div>
                  </div>
                </div>
              );
            })()}
          </div>
        )}
    </div>
  );
}
