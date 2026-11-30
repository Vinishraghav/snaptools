import type { CompactToolSeed, ToolEngine, ToolSpec } from './expandedToolsBuilder';
import { WORLD_COUNTRIES } from './worldCountries';

type AddFn = (
  list: CompactToolSeed[],
  seenSlugs: Set<string>,
  nextId: { value: number },
  slug: string,
  title: string,
  category: string,
  engine: ToolEngine,
  spec?: ToolSpec
) => void;

function parsePassportDims(passportSize: string): { w: number; h: number } {
  const s = passportSize.toLowerCase();
  if (s.includes('2x2')) return { w: 600, h: 600 };
  if (s.includes('50x70')) return { w: 420, h: 588 };
  if (s.includes('40x60')) return { w: 472, h: 709 };
  if (s.includes('40x50')) return { w: 472, h: 591 };
  if (s.includes('40x40') || s.includes('45x45')) return { w: 500, h: 500 };
  if (s.includes('33x48')) return { w: 390, h: 567 };
  if (s.includes('35x50')) return { w: 413, h: 591 };
  if (s.includes('50x60')) return { w: 591, h: 709 };
  return { w: 413, h: 531 };
}

function parseTaxRate(taxStandard: string): number {
  const m = taxStandard.match(/(\d+(?:\.\d+)?)\s*%/);
  return m ? Number(m[1]) : 15;
}

export function appendInternationalTools(
  list: CompactToolSeed[],
  seenSlugs: Set<string>,
  nextId: { value: number },
  add: AddFn
) {
  // =========================================================================
  // 1. FLAGSHIP GLOBAL WORKBENCH & REDIRECT TARGETS
  // =========================================================================
  const flagships: Array<[string, string, string, ToolEngine, ToolSpec?]> = [
    ['global-passport-photo-studio', 'Global Passport, Visa & ID Photo Studio (All Countries)', 'image-editing-optimization', 'image', { width: 600, height: 600, targetKb: 200, outputFormat: 'image/jpeg' }],
    ['us-passport-photo-maker', 'US Passport & DS-160 Visa Photo Maker (2x2 in / 600x600px)', 'image-editing-optimization', 'image', { width: 600, height: 600, targetKb: 180, presetId: 'us-passport', outputFormat: 'image/jpeg' }],
    ['uk-passport-photo-maker', 'UK Passport & Visa Digital Photo Resizer (35x45mm)', 'image-editing-optimization', 'image', { width: 413, height: 531, targetKb: 220, presetId: 'uk-eu-passport', outputFormat: 'image/jpeg' }],
    ['schengen-eu-passport-photo-maker', 'Schengen & EU Visa Biometric Photo Maker (35x45mm)', 'image-editing-optimization', 'image', { width: 413, height: 531, targetKb: 220, presetId: 'uk-eu-passport', outputFormat: 'image/jpeg' }],
    ['canada-passport-photo-maker', 'Canada Passport & IRCC PR Photo Maker (50x70mm)', 'image-editing-optimization', 'image', { width: 420, height: 540, targetKb: 220, presetId: 'ca-passport', outputFormat: 'image/jpeg' }],
    ['australia-passport-photo-maker', 'Australia Online Passport Photo Resizer (35x45mm)', 'image-editing-optimization', 'image', { width: 413, height: 531, targetKb: 200, presetId: 'au-passport', outputFormat: 'image/jpeg' }],
    ['global-land-area-converter', 'Global Land & Property Area Converter (Acres, Hectares, Sq Ft, m²)', 'construction-home-land-measurement', 'converter', { mode: 'unit-pair', group: 'area', from: 'acre', to: 'hectare', defaultVal: 1 }],
    ['us-federal-income-tax-calculator', '2026 US Federal Income Tax & Take-Home Calculator', 'indian-finance-tax-calculators', 'calculator', { formula: 'us-federal-tax', v1: 95000, v2: 6000, v3: 15000 }],
    ['uk-paye-income-tax-calculator', 'UK PAYE Income Tax, National Insurance & Take-Home Calculator', 'indian-finance-tax-calculators', 'calculator', { formula: 'uk-paye', v1: 55000, v2: 5, v3: 20 }],
    ['us-401k-retirement-calculator', 'US 401(k) Contribution, Employer Match & Retirement Calculator', 'indian-finance-tax-calculators', 'calculator', { formula: '401k', v1: 95000, v2: 6, v3: 25 }],
    ['roth-ira-growth-calculator', 'Roth IRA Tax-Free Growth & Compound Retirement Calculator', 'indian-finance-tax-calculators', 'calculator', { formula: 'roth-ira', v1: 7000, v2: 8, v3: 25 }],
    ['traditional-ira-calculator', 'Traditional IRA Tax Deduction & Balance Projector', 'indian-finance-tax-calculators', 'calculator', { formula: 'roth-ira', v1: 7000, v2: 7.5, v3: 25 }],
    ['us-1099-self-employment-tax-calculator', 'US 1099 Self-Employment & Quarterly Estimated Tax Calculator', 'indian-finance-tax-calculators', 'calculator', { formula: 'us-federal-tax', v1: 85000, v2: 0, v3: 15.3 }],
    ['us-mortgage-payment-calculator', 'US Fixed Mortgage Payment, PITI & Amortization Calculator', 'indian-finance-tax-calculators', 'calculator', { formula: 'mortgage', v1: 400000, v2: 6.5, v3: 30 }],
    ['mortgage-amortization-schedule-calculator', 'Mortgage Amortization Schedule Generator (PDF & CSV Export)', 'indian-finance-tax-calculators', 'calculator', { formula: 'mortgage', v1: 350000, v2: 6.5, v3: 30 }],
    ['mortgage-refinance-breakeven-calculator', 'Mortgage Refinance Monthly Savings & Break-Even Calculator', 'indian-finance-tax-calculators', 'calculator', { formula: 'mortgage', v1: 320000, v2: 5.75, v3: 30 }],
    ['global-vat-sales-tax-calculator', 'Global VAT, GST & US Sales Tax Reverse/Forward Calculator', 'business-ecommerce-accounting', 'calculator', { formula: 'vat', v1: 1000, v2: 20, v3: 1 }],
    ['eu-vat-calculator', 'European Union (EU) Multi-Country VAT Calculator (17%–27%)', 'business-ecommerce-accounting', 'calculator', { formula: 'vat', v1: 1000, v2: 19, v3: 1 }],
    ['uk-vat-calculator', 'UK Standard (20%) & Reduced (5%) VAT Calculator', 'business-ecommerce-accounting', 'calculator', { formula: 'vat', v1: 1000, v2: 20, v3: 1 }],
    ['us-sales-tax-calculator', 'US Sales Tax Forward & Reverse Price Calculator', 'business-ecommerce-accounting', 'calculator', { formula: 'vat', v1: 250, v2: 8.25, v3: 1 }],
    ['us-tip-split-bill-calculator', 'US & Global Restaurant Tip & Split Bill Calculator', 'business-ecommerce-accounting', 'calculator', { formula: 'tip-split', v1: 120, v2: 18, v3: 2 }],
    ['discount-sale-price-calculator', 'Global Retail Discount, Promo Stack & Final Price Calculator', 'business-ecommerce-accounting', 'calculator', { formula: 'discount', v1: 250, v2: 25, v3: 1 }],
    ['global-appliance-electricity-cost-calculator', 'Home Appliance Wattage & Monthly kWh Electricity Cost Calculator', 'hardware-browser-utilities', 'calculator', { formula: 'electricity-bill', v1: 1200, v2: 6, v3: 0.16 }],
    ['us-4-0-gpa-calculator', 'US 4.0 Scale Unweighted & Weighted AP College GPA Calculator', 'education-academic-tools', 'calculator', { formula: 'gpa-4', v1: 3.6, v2: 25, v3: 4 }],
    ['uk-honours-degree-grade-calculator', 'UK University Honours Degree (First / 2:1 / 2:2) Classifier', 'education-academic-tools', 'calculator', { formula: 'gpa-4', v1: 68, v2: 1, v3: 100 }],
    ['fire-early-retirement-calculator', 'FIRE Early Retirement & 4% Safe Withdrawal Rule Calculator', 'indian-finance-tax-calculators', 'calculator', { formula: '401k', v1: 120000, v2: 15, v3: 20 }],
    ['dividend-drip-reinvestment-calculator', 'Dividend Yield, Passive Income & DRIP Compounding Calculator', 'indian-finance-tax-calculators', 'calculator', { formula: 'compound', v1: 50000, v2: 8.5, v3: 20 }],
    ['hsa-triple-tax-advantage-calculator', 'US HSA (Health Savings Account) Retirement Growth Calculator', 'indian-finance-tax-calculators', 'calculator', { formula: 'roth-ira', v1: 4300, v2: 7.5, v3: 20 }],
    ['us-529-college-savings-calculator', 'US 529 College Savings Plan Growth Calculator', 'indian-finance-tax-calculators', 'calculator', { formula: 'sip', v1: 500, v2: 7, v3: 18 }],
    ['uk-stocks-shares-isa-calculator', 'UK Stocks & Shares ISA Tax-Free Growth Calculator', 'indian-finance-tax-calculators', 'calculator', { formula: 'sip', v1: 500, v2: 7.5, v3: 20 }],
    ['uk-stamp-duty-sdlt-calculator', 'UK Stamp Duty Land Tax (SDLT) Residential Estimator', 'indian-finance-tax-calculators', 'calculator', { formula: 'mortgage', v1: 350000, v2: 5.0, v3: 25 }],
    ['canada-rrsp-tfsa-calculator', 'Canada RRSP & TFSA Tax-Advantaged Growth Calculator', 'indian-finance-tax-calculators', 'calculator', { formula: 'sip', v1: 800, v2: 7.5, v3: 25 }],
    ['canada-mortgage-calculator', 'Canada Semi-Annual Compounding Mortgage Payment Calculator', 'indian-finance-tax-calculators', 'calculator', { formula: 'mortgage', v1: 550000, v2: 5.25, v3: 25 }],
    ['australia-superannuation-tax-calculator', 'Australia Superannuation & Voluntary Salary Sacrifice Calculator', 'indian-finance-tax-calculators', 'calculator', { formula: '401k', v1: 110000, v2: 11.5, v3: 25 }],
    ['germany-brutto-netto-salary-calculator', 'Germany Brutto-Netto Take-Home Salary Estimator', 'indian-finance-tax-calculators', 'calculator', { formula: 'salary-ctc', v1: 65000, v2: 20, v3: 0 }],
    ['world-country-standards-directory', 'World 195-Country Standards Lookup (Tax, Passport, Plug, TZ)', 'date-time-travel-utilities', 'converter', { mode: 'timezone', fromTz: 'UTC', toTz: 'EST', defaultTime: '09:00' }],
  ];
  for (const [slug, title, cat, eng, spec] of flagships) {
    add(list, seenSlugs, nextId, slug, title, cat, eng, spec);
  }

  // =========================================================================
  // 2. ALL 195 SOVEREIGN COUNTRIES -> PASSPORT PHOTO + TAX/VAT TOOLS (390 Tools)
  // =========================================================================
  for (const c of WORLD_COUNTRIES) {
    const dims = parsePassportDims(c.passportSize);
    add(
      list,
      seenSlugs,
      nextId,
      `${c.slug}-passport-visa-photo-maker`,
      `${c.name} Passport & Visa Photo Maker (${c.passportSize})`,
      'image-editing-optimization',
      'image',
      {
        width: dims.w,
        height: dims.h,
        targetKb: 220,
        outputFormat: 'image/jpeg',
        countryCode: c.iso,
      }
    );

    const taxRate = parseTaxRate(c.taxStandard);
    add(
      list,
      seenSlugs,
      nextId,
      `${c.slug}-vat-tax-calculator`,
      `${c.name} VAT & Tax Calculator (${c.taxStandard}, ${c.currencyCode})`,
      'business-ecommerce-accounting',
      'calculator',
      {
        formula: 'vat',
        v1: 1000,
        v2: taxRate,
        v3: 1,
        currency: c.currencyCode,
      }
    );
  }

  // =========================================================================
  // 3. ALL 50 US STATES + DC PAYCHECK & SALES TAX CALCULATORS (102 Tools)
  // =========================================================================
  const usStates: Array<[string, number, number]> = [
    ['Alabama', 5.0, 4.0], ['Alaska', 0.0, 0.0], ['Arizona', 2.5, 5.6], ['Arkansas', 3.9, 6.5],
    ['California', 9.3, 7.25], ['Colorado', 4.4, 2.9], ['Connecticut', 5.5, 6.35], ['Delaware', 6.6, 0.0],
    ['Florida', 0.0, 6.0], ['Georgia', 5.39, 4.0], ['Hawaii', 8.25, 4.0], ['Idaho', 5.69, 6.0],
    ['Illinois', 4.95, 6.25], ['Indiana', 3.05, 7.0], ['Iowa', 3.8, 6.0], ['Kansas', 5.58, 6.5],
    ['Kentucky', 4.0, 6.0], ['Louisiana', 3.0, 4.45], ['Maine', 7.15, 5.5], ['Maryland', 4.75, 6.0],
    ['Massachusetts', 5.0, 6.25], ['Michigan', 4.25, 6.0], ['Minnesota', 7.85, 6.88], ['Mississippi', 4.4, 7.0],
    ['Missouri', 4.8, 4.23], ['Montana', 5.9, 0.0], ['Nebraska', 5.2, 5.5], ['Nevada', 0.0, 6.85],
    ['New Hampshire', 0.0, 0.0], ['New Jersey', 6.37, 6.625], ['New Mexico', 4.9, 4.875], ['New York', 6.5, 4.0],
    ['North Carolina', 4.25, 4.75], ['North Dakota', 1.95, 5.0], ['Ohio', 3.5, 5.75], ['Oklahoma', 4.75, 4.5],
    ['Oregon', 8.75, 0.0], ['Pennsylvania', 3.07, 6.0], ['Rhode Island', 4.75, 7.0], ['South Carolina', 6.2, 6.0],
    ['South Dakota', 0.0, 4.2], ['Tennessee', 0.0, 7.0], ['Texas', 0.0, 6.25], ['Utah', 4.55, 4.85],
    ['Vermont', 6.6, 6.0], ['Virginia', 5.75, 5.3], ['Washington', 0.0, 6.5], ['West Virginia', 5.12, 6.0],
    ['Wisconsin', 5.3, 5.0], ['Wyoming', 0.0, 4.0], ['Washington DC', 8.5, 6.0],
  ];
  for (const [stName, stIncome, stSales] of usStates) {
    const stSlug = stName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    add(
      list,
      seenSlugs,
      nextId,
      `${stSlug}-us-paycheck-tax-calculator`,
      `${stName} Paycheck & US Income Tax Calculator (${stIncome}% Top State)`,
      'indian-finance-tax-calculators',
      'calculator',
      { formula: 'us-federal-tax', v1: 85000, v2: 6000, v3: stIncome }
    );
    add(
      list,
      seenSlugs,
      nextId,
      `${stSlug}-sales-tax-calculator`,
      `${stName} Sales Tax Calculator (${stSales}% Base State Rate)`,
      'business-ecommerce-accounting',
      'calculator',
      { formula: 'vat', v1: 200, v2: stSales, v3: 1 }
    );
  }

  // =========================================================================
  // 4. US / UK / EU MORTGAGE, 401(K), SAAS & E-COMMERCE MATRIX (~350 Tools)
  // =========================================================================
  const mortgagePricesUsd = [150000, 200000, 250000, 300000, 350000, 400000, 450000, 500000, 600000, 750000, 900000, 1000000, 1250000, 1500000];
  const mortgageRates = [5.5, 6.0, 6.5, 7.0];
  const mortgageTerms = [15, 30];
  for (const price of mortgagePricesUsd) {
    const pK = price >= 1000000 ? `${price / 1000000}m` : `${price / 1000}k`;
    const pLbl = price >= 1000000 ? `$${price / 1000000}M` : `$${price / 1000}K`;
    for (const r of mortgageRates) {
      const rSlug = String(r).replace('.', '-');
      for (const term of mortgageTerms) {
        add(
          list,
          seenSlugs,
          nextId,
          `us-${pK}-mortgage-${term}-year-${rSlug}-percent`,
          `${pLbl} US Mortgage Calculator (${term}-Yr @ ${r}%)`,
          'indian-finance-tax-calculators',
          'calculator',
          { formula: 'mortgage', v1: price, v2: r, v3: term }
        );
      }
    }
  }

  const contrib401k = [300, 500, 750, 1000, 1500, 1958];
  const years401k = [10, 15, 20, 25, 30, 35];
  const rates401k = [7, 8, 9];
  for (const cm of contrib401k) {
    for (const yr of years401k) {
      for (const rt of rates401k) {
        add(
          list,
          seenSlugs,
          nextId,
          `401k-${cm}-month-${rt}-percent-${yr}-years`,
          `$${cm}/Mo 401(k) & Roth IRA Growth @ ${rt}% (${yr} Years)`,
          'indian-finance-tax-calculators',
          'calculator',
          { formula: 'sip', v1: cm, v2: rt, v3: yr }
        );
      }
    }
  }

  // Global Marketplace, SaaS & Payment Processing Fee Calculators
  const globalPlatforms: Array<[string, string, number]> = [
    ['stripe-us-cards', 'Stripe US Card Processing (2.9% + $0.30)', 2.9],
    ['stripe-international-cards', 'Stripe International + FX Fee (4.4%)', 4.4],
    ['paypal-seller-fee', 'PayPal Commercial Seller Fee (3.49%)', 3.49],
    ['shopify-payments', 'Shopify Online Store Profit Margin', 2.9],
    ['amazon-fba-us', 'Amazon FBA Referral & Net Profit (15%)', 15],
    ['etsy-seller-fee', 'Etsy Transaction + Listing Fee (6.5%)', 6.5],
    ['ebay-final-value', 'eBay Seller Final Value Fee (13.25%)', 13.25],
    ['tiktok-shop-us', 'TikTok Shop Seller Commission (8%)', 8],
    ['upwork-freelancer', 'Upwork Freelancer Service Fee (10%)', 10],
    ['patreon-creator', 'Patreon Creator Platform Fee (8%)', 8],
    ['apple-app-store-small-biz', 'Apple App Store Small Business (15%)', 15],
    ['google-play-service-fee', 'Google Play Developer Fee (15%)', 15],
  ];
  const orderSizesUsd = [25, 50, 100, 250, 500, 1000];
  for (const [pSlug, pName, feePct] of globalPlatforms) {
    for (const ord of orderSizesUsd) {
      add(
        list,
        seenSlugs,
        nextId,
        `${pSlug}-fee-${ord}-usd-calculator`,
        `${pName} Calculator on $${ord}`,
        'business-ecommerce-accounting',
        'calculator',
        { formula: 'margin', v1: ord, v2: feePct, v3: 1 }
      );
    }
  }

  // Clean USD Tip + Discount Matrix
  const usdTips = [15, 18, 20, 25];
  const usdBills = [25, 40, 50, 75, 100, 150, 200, 300, 500];
  for (const b of usdBills) {
    for (const tp of usdTips) {
      add(
        list,
        seenSlugs,
        nextId,
        `us-tip-${tp}-percent-on-${b}-usd-bill`,
        `${tp}% US Tip on $${b} Bill & Split Calculator`,
        'business-ecommerce-accounting',
        'calculator',
        { formula: 'tip-split', v1: b, v2: tp, v3: 2 }
      );
    }
  }

  const usdPrices = [25, 50, 75, 100, 150, 200, 300, 500, 750, 1000, 1500, 2000];
  const usdDiscounts = [10, 15, 20, 25, 30, 40, 50, 75];
  for (const up of usdPrices) {
    for (const ud of usdDiscounts) {
      add(
        list,
        seenSlugs,
        nextId,
        `${ud}-percent-off-${up}-usd-discount-calculator`,
        `${ud}% Off $${up} USD Sale Price Calculator`,
        'business-ecommerce-accounting',
        'calculator',
        { formula: 'discount', v1: up, v2: ud, v3: 1 }
      );
    }
  }

  // Global kWh Appliance Energy Calculators (USD $0.16/kWh, GBP £0.24, EUR €0.32)
  const globalAppliances: Array<[string, string, number]> = [
    ['central-ac-hvac', 'Central AC / Heat Pump (3000W)', 3000],
    ['ev-level-2-charger', 'EV Home Level-2 Charger (7200W)', 7200],
    ['space-heater', 'Portable Electric Space Heater (1500W)', 1500],
    ['electric-water-heater', 'Electric Tankless Water Heater (4500W)', 4500],
    ['gaming-workstation-pc', 'Gaming PC / AI Workstation (650W)', 650],
    ['clothes-dryer', 'Electric Clothes Dryer (3000W)', 3000],
    ['refrigerator-freezer', 'Home Fridge & Freezer (200W)', 200],
    ['dishwasher', 'Modern Dishwasher Cycle (1800W)', 1800],
    ['solar-battery-inverter', 'Home Server / NAS Rack (120W)', 120],
    ['induction-cooktop', 'Induction Cooktop Burner (2000W)', 2000],
  ];
  const tariffRegions: Array<[string, string, number]> = [
    ['us-16-cents', 'US $0.16/kWh', 0.16],
    ['california-32-cents', 'California $0.32/kWh', 0.32],
    ['uk-24-pence', 'UK £0.24/kWh', 0.24],
    ['eu-34-cents', 'EU €0.34/kWh', 0.34],
  ];
  for (const [apSlug, apName, watts] of globalAppliances) {
    for (const [trSlug, trLbl, trRate] of tariffRegions) {
      add(
        list,
        seenSlugs,
        nextId,
        `${apSlug}-${trSlug}-electricity-cost`,
        `${apName} Running Cost (${trLbl})`,
        'hardware-browser-utilities',
        'calculator',
        { formula: 'electricity-bill', v1: watts, v2: 6, v3: trRate }
      );
    }
  }

  // =========================================================================
  // 5. GLOBAL GPA, SHIPPING, IMPERIAL ENGINEERING & CLOUD/DEV TOOLS (~210 Tools)
  // =========================================================================
  const gpaTargets = [2.5, 2.8, 3.0, 3.2, 3.3, 3.5, 3.7, 3.8, 3.9, 4.0];
  for (const g of gpaTargets) {
    const gSlug = String(g).replace('.', '-');
    add(
      list,
      seenSlugs,
      nextId,
      `us-4-0-gpa-${gSlug}-percentage-converter`,
      `Convert ${g.toFixed(1)} US GPA (4.0 Scale) to Percentage & Letter Grade`,
      'education-academic-tools',
      'calculator',
      { formula: 'gpa-4', v1: g, v2: 25, v3: 4 }
    );
  }

  const globalExtraTools: Array<[string, string, string, ToolEngine, ToolSpec?]> = [
    ['usps-ups-fedex-dimensional-weight-calculator', 'USPS, UPS & FedEx Shipping Dimensional Weight Calculator (139 Divisor)', 'business-ecommerce-accounting', 'calculator', { formula: 'volume-box', v1: 18, v2: 14, v3: 12 }],
    ['us-letter-pdf-resizer', 'Resize PDF Pages to US Letter (8.5 x 11 in)', 'pdf-tools', 'pdf', { resizePaper: 'Letter' }],
    ['us-legal-pdf-resizer', 'Resize PDF Pages to US Legal (8.5 x 14 in)', 'pdf-tools', 'pdf', { resizePaper: 'Legal' }],
    ['imperial-feet-inches-to-cm-converter', 'Feet & Inches to Centimeters (Height Converter)', 'unit-measurement-converters', 'converter', { mode: 'unit-pair', group: 'length', from: 'foot', to: 'centimeter', defaultVal: 6 }],
    ['us-mpg-to-l100km-fuel-converter', 'US MPG to Liters per 100km (L/100km) Converter', 'unit-measurement-converters', 'converter', { mode: 'unit-pair', group: 'fuel', from: 'mpg_us', to: 'liters_per_100km', defaultVal: 30 }],
    ['iban-bank-account-validator', 'International IBAN Bank Format & Mod-97 Validator', 'developer-code-formatters', 'developer', { mode: 'format' }],
    ['json-to-pydantic-v2-generator', 'JSON to Python Pydantic v2 Model Converter', 'developer-code-formatters', 'developer', { mode: 'format' }],
    ['json-to-zod-schema-generator', 'JSON to TypeScript Zod Validation Schema Generator', 'developer-code-formatters', 'developer', { mode: 'format' }],
    ['json-to-go-struct-converter', 'JSON Payload to Go Struct (JSON Tags) Converter', 'developer-code-formatters', 'developer', { mode: 'format' }],
    ['json-to-rust-serde-converter', 'JSON to Rust Serde Derive Struct Generator', 'developer-code-formatters', 'developer', { mode: 'format' }],
    ['curl-to-javascript-fetch-converter', 'cURL Command to JavaScript fetch() Code Converter', 'developer-code-formatters', 'developer', { mode: 'format' }],
    ['spf-dkim-dmarc-dns-record-builder', 'Email Security DNS Record Builder (SPF, DKIM & DMARC)', 'cryptography-security-networking', 'generator', { kind: 'api-secret-token' }],
    ['wireguard-vpn-keypair-generator', 'Offline WireGuard VPN Curve25519 Keypair Generator', 'cryptography-security-networking', 'generator', { kind: 'api-secret-token' }],
    ['oauth-pkce-code-challenge-generator', 'OAuth 2.0 PKCE S256 Verifier & Challenge Generator', 'cryptography-security-networking', 'generator', { kind: 'sha256-hmac' }],
    ['ipv4-cidr-firewall-subnet-calculator', 'IPv4 CIDR Subnet Mask, Range & Broadcast Calculator', 'cryptography-security-networking', 'developer', { mode: 'format' }],
    ['wcag-oklch-color-contrast-checker', 'WCAG 2.2 AA/AAA Color Contrast & OKLCH Accessibility Tester', 'css-ui-design-color', 'developer', { mode: 'format' }],
    ['stripe-webhook-hmac-verifier', 'Stripe & GitHub Webhook HMAC-SHA256 Payload Tester', 'cryptography-security-networking', 'generator', { kind: 'sha256-hmac' }],
    ['gdpr-ccpa-privacy-policy-generator', 'EU GDPR & California CCPA Privacy Policy Text Builder', 'seo-content-social-media', 'text', {}],
    ['global-schengen-90-180-visa-calculator', 'Europe Schengen 90/180-Day Visa Stay Day Counter', 'date-time-travel-utilities', 'calculator', { formula: 'date-diff', v1: 90, v2: 180, v3: 1 }],
    ['shopify-amazon-product-image-white-bg', 'Shopify & Amazon 2048px Pure White Product Photo Maker', 'image-editing-optimization', 'image', { width: 2048, height: 2048, targetKb: 500, outputFormat: 'image/jpeg' }],
    ['etsy-digital-art-print-resizer', 'Etsy Printable Wall Art Ratio Resizer (300 DPI)', 'image-editing-optimization', 'image', { width: 2400, height: 3000, targetKb: 1000, outputFormat: 'image/jpeg' }],
    ['linkedin-global-banner-resizer', 'LinkedIn Profile & Company Cover Banner Cropper (1584x396)', 'image-editing-optimization', 'image', { width: 1584, height: 396, targetKb: 250, outputFormat: 'image/jpeg' }],
  ];
  for (const [slug, title, cat, eng, spec] of globalExtraTools) {
    add(list, seenSlugs, nextId, slug, title, cat, eng, spec);
  }
}
