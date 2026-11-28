'use client';

import { useEffect, useSyncExternalStore } from 'react';

export type RegionCode = 'GLOBAL' | 'US' | 'UK' | 'EU' | 'IN' | 'CA' | 'AU';

export interface RegionProfile {
  code: RegionCode;
  label: string;
  shortLabel: string;
  currencyCode: 'USD' | 'GBP' | 'EUR' | 'INR' | 'CAD' | 'AUD';
  currencySymbol: string;
  numberLocale: string;
  taxLabel: string;
  defaultTaxRate: number;
  photoPresetId: string;
  photoLabel: string;
  financeSlug: string;
  financeLabel: string;
  landPrimaryUnits: string[];
}

export const REGION_PROFILES: Record<RegionCode, RegionProfile> = {
  GLOBAL: {
    code: 'GLOBAL',
    label: 'Global (USD)',
    shortLabel: 'Global',
    currencyCode: 'USD',
    currencySymbol: '$',
    numberLocale: 'en-US',
    taxLabel: 'Sales Tax / VAT',
    defaultTaxRate: 10,
    photoPresetId: 'us-passport',
    photoLabel: '2x2" Global / US Passport',
    financeSlug: 'compound-interest-calculator',
    financeLabel: '401(k) & Compound Growth',
    landPrimaryUnits: ['sqft', 'sqm', 'acre', 'hectare'],
  },
  US: {
    code: 'US',
    label: 'United States (USD $)',
    shortLabel: 'US',
    currencyCode: 'USD',
    currencySymbol: '$',
    numberLocale: 'en-US',
    taxLabel: 'US Sales Tax',
    defaultTaxRate: 8.25,
    photoPresetId: 'us-passport',
    photoLabel: '2x2" US Passport (600x600px)',
    financeSlug: 'home-loan-emi-calculator',
    financeLabel: 'Mortgage & IRS 401(k) / Roth',
    landPrimaryUnits: ['acre', 'sqft', 'sqm', 'hectare'],
  },
  UK: {
    code: 'UK',
    label: 'United Kingdom (GBP £)',
    shortLabel: 'UK',
    currencyCode: 'GBP',
    currencySymbol: '£',
    numberLocale: 'en-GB',
    taxLabel: 'UK VAT',
    defaultTaxRate: 20,
    photoPresetId: 'uk-eu-passport',
    photoLabel: '35x45mm UK Passport / Visa',
    financeSlug: 'indian-income-tax-calculator-new-vs-old-regime',
    financeLabel: 'UK PAYE Tax & ISA Estimator',
    landPrimaryUnits: ['hectare', 'sqm', 'acre', 'sqft'],
  },
  EU: {
    code: 'EU',
    label: 'European Union (EUR €)',
    shortLabel: 'EU',
    currencyCode: 'EUR',
    currencySymbol: '€',
    numberLocale: 'en-IE',
    taxLabel: 'EU VAT',
    defaultTaxRate: 19,
    photoPresetId: 'uk-eu-passport',
    photoLabel: '35x45mm Schengen / EU Visa',
    financeSlug: 'compound-interest-calculator',
    financeLabel: 'EU VAT & Compound Wealth',
    landPrimaryUnits: ['hectare', 'sqm', 'acre', 'sqft'],
  },
  IN: {
    code: 'IN',
    label: 'India (INR ₹)',
    shortLabel: 'India',
    currencyCode: 'INR',
    currencySymbol: '₹',
    numberLocale: 'en-IN',
    taxLabel: 'GST (CGST + SGST)',
    defaultTaxRate: 18,
    photoPresetId: 'upsc-photo',
    photoLabel: 'UPSC / TNPSC / SSC Photo',
    financeSlug: 'indian-income-tax-calculator-new-vs-old-regime',
    financeLabel: 'FY 2026–27 Income Tax & SIP',
    landPrimaryUnits: ['cent', 'ground', 'bigha', 'guntha'],
  },
  CA: {
    code: 'CA',
    label: 'Canada (CAD $)',
    shortLabel: 'Canada',
    currencyCode: 'CAD',
    currencySymbol: 'C$',
    numberLocale: 'en-CA',
    taxLabel: 'GST / HST',
    defaultTaxRate: 13,
    photoPresetId: 'ca-passport',
    photoLabel: '50x70mm Canada Passport',
    financeSlug: 'home-loan-emi-calculator',
    financeLabel: 'TFSA / RRSP & Mortgage',
    landPrimaryUnits: ['acre', 'hectare', 'sqft', 'sqm'],
  },
  AU: {
    code: 'AU',
    label: 'Australia (AUD $)',
    shortLabel: 'Australia',
    currencyCode: 'AUD',
    currencySymbol: 'A$',
    numberLocale: 'en-AU',
    taxLabel: 'AU GST',
    defaultTaxRate: 10,
    photoPresetId: 'uk-eu-passport',
    photoLabel: '35x45mm Australia Passport',
    financeSlug: 'compound-interest-calculator',
    financeLabel: 'Superannuation & Mortgage',
    landPrimaryUnits: ['hectare', 'sqm', 'acre', 'sqft'],
  },
};

export const REGION_ORDER: RegionCode[] = ['GLOBAL', 'US', 'UK', 'EU', 'IN', 'CA', 'AU'];

const REGION_STORAGE_KEY = 'snaptools_region';
const REGION_EVENT = 'snaptools-region-update';

let cachedRegion: RegionCode | null = null;

export function detectBrowserRegion(): RegionCode {
  if (typeof window === 'undefined') return 'GLOBAL';
  try {
    const tz = (Intl.DateTimeFormat().resolvedOptions().timeZone || '').toLowerCase();
    const lang = (navigator.language || '').toLowerCase();

    if (tz.includes('kolkata') || tz.includes('calcutta') || lang.endsWith('-in')) return 'IN';
    if (tz === 'europe/london' || lang === 'en-gb') return 'UK';
    if (tz.startsWith('australia/') || lang === 'en-au') return 'AU';
    if (
      tz.includes('toronto') ||
      tz.includes('vancouver') ||
      tz.includes('edmonton') ||
      tz.includes('winnipeg') ||
      tz.includes('halifax') ||
      lang === 'en-ca' ||
      lang === 'fr-ca'
    ) {
      return 'CA';
    }
    if (tz.startsWith('europe/') || /^(de|fr|es|it|nl|pt-pt)/.test(lang)) return 'EU';
    if (tz.startsWith('america/') || lang === 'en-us') return 'US';
    return 'GLOBAL';
  } catch {
    return 'GLOBAL';
  }
}

export function getRegionSnapshot(): RegionCode {
  if (typeof window === 'undefined') return 'GLOBAL';
  if (cachedRegion) return cachedRegion;
  try {
    const saved = localStorage.getItem(REGION_STORAGE_KEY) as RegionCode | null;
    if (saved && REGION_PROFILES[saved]) {
      cachedRegion = saved;
      return saved;
    }
    const detected = detectBrowserRegion();
    cachedRegion = detected;
    return detected;
  } catch {
    return 'GLOBAL';
  }
}

export function setActiveRegion(next: RegionCode): void {
  if (!REGION_PROFILES[next]) return;
  cachedRegion = next;
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(REGION_STORAGE_KEY, next);
    } catch {
      // ignore
    }
    window.dispatchEvent(new Event(REGION_EVENT));
  }
}

function subscribeRegion(cb: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener(REGION_EVENT, cb);
  window.addEventListener('storage', cb);
  return () => {
    window.removeEventListener(REGION_EVENT, cb);
    window.removeEventListener('storage', cb);
  };
}

export function useRegion(): {
  region: RegionCode;
  profile: RegionProfile;
  setRegion: (code: RegionCode) => void;
} {
  const region = useSyncExternalStore(
    subscribeRegion,
    getRegionSnapshot,
    () => 'GLOBAL' as RegionCode
  );

  // Persist initial auto-detected region silently after hydration
  useEffect(() => {
    try {
      if (!localStorage.getItem(REGION_STORAGE_KEY)) {
        const detected = detectBrowserRegion();
        cachedRegion = detected;
      }
    } catch {
      // ignore
    }
  }, []);

  return {
    region,
    profile: REGION_PROFILES[region] || REGION_PROFILES.GLOBAL,
    setRegion: setActiveRegion,
  };
}
