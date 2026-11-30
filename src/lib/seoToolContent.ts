import { ToolDef, ToolFAQ } from '@/data/toolsRegistry';
import { getToolBenefitDescription } from '@/lib/toolDescriptions';

export interface GeneratedToolSeo {
  description: string;
  seoTechnicalNote: string;
  useCases: string[];
  features: string[];
  howToUse: string[];
  faqs: ToolFAQ[];
}

export function getSchemaApplicationCategory(categorySlug: string): string {
  switch (categorySlug) {
    case 'indian-finance-tax-calculators':
    case 'business-ecommerce-accounting':
      return 'FinanceApplication';
    case 'developer-code-formatters':
    case 'data-csv-spreadsheet':
    case 'seo-content-social-media':
      return 'DeveloperApplication';
    case 'cryptography-security-networking':
      return 'SecurityApplication';
    case 'image-editing-optimization':
    case 'audio-video-animation':
      return 'MultimediaApplication';
    case 'css-ui-design-color':
      return 'DesignApplication';
    case 'health-fitness-nutrition':
      return 'HealthApplication';
    case 'education-academic-tools':
    case 'mathematics-algebra-statistics':
      return 'EducationalApplication';
    default:
      return 'UtilitiesApplication';
  }
}

function formatSpecUnit(raw?: string | number | boolean): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

const INDIA_SLUG_REGEX =
  /(?:^|-)(indian|upsc|tnpsc|ssc|ibps|neet|jee|cbse|aadhaar|pan-|epf|ppf|nps|gst|lakhs|crore|lpa|bigha|cent|guntha|ground|kanal|marla|katha|ankadam|patta|chitta|gratuity)(?:-|$)/i;

export function buildToolSeoContent(base: ToolDef): GeneratedToolSeo {
  const title = base.title;
  const lowerTitle = title.toLowerCase();
  const s = base.slug.toLowerCase();
  const isIndiaTool = INDIA_SLUG_REGEX.test(s);
  const spec = (base.spec ?? {}) as Record<string, string | number | boolean | undefined>;
  const targetKb = typeof spec.targetKb === 'number' ? spec.targetKb : undefined;
  const fromUnit = formatSpecUnit(spec.from);
  const toUnit = formatSpecUnit(spec.to);
  const fromTz = typeof spec.fromTz === 'string' ? spec.fromTz : '';
  const toTz = typeof spec.toTz === 'string' ? spec.toTz : '';

  const conciseDescription = getToolBenefitDescription(title, base.slug, base.category);

  let seoTechnicalNote = `${title} on SnapTools (snaptool.me) runs completely inside your web browser's local memory without uploading files or personal records to remote servers.`;
  let useCases: string[] = [
    `${lowerTitle} online free`,
    'offline pwa browser processing',
    'zero-upload client-side privacy',
    base.categoryName.toLowerCase(),
  ];

  let howToUse: string[] = [
    `Open the ${title} workspace above on SnapTools (snaptool.me).`,
    'Drop local files, paste text/data, or adjust the interactive inputs.',
    'Configure any optional presets (size limit, currency, regional format, or output target).',
    'Run processing locally and download your output or pipe it directly into the next tool.',
  ];

  let faqs: ToolFAQ[] = [];

  if (base.category === 'pdf-tools' || s.includes('pdf')) {
    const kbClause = targetKb
      ? `specifically tuned to meet strict <=${targetKb}KB portal file size limits using binary object stream compaction and adaptive page optimization`
      : 'powered by pure client-side WebAssembly, pdf-lib, and PDF.js rendering in browser RAM';
    seoTechnicalNote = isIndiaTool
      ? `${title} processes sensitive PDF documents directly on your device (${kbClause}). Files stay strictly offline on your device for mark sheets, ID packets, and portal uploads.`
      : `${title} processes sensitive PDF documents directly in your device RAM (${kbClause}). Files never leave your computer, ensuring strict GDPR/privacy compliance for contracts, tax filings, and visa packets.`;
    howToUse = [
      'Drop one or more PDF files (or press Ctrl+V / select folders) into the local dropzone above.',
      targetKb
        ? `Verify or customize the ${targetKb}KB size limit (or pick Visa, Embassy, USCIS, or Exam portal presets).`
        : 'Choose the page range, paper format (US Letter / A4), encryption, or export format.',
      'Process locally inside browser memory and download your output or ZIP archive immediately.',
      'Optionally use the "Continue Workflow" bar to compress, lock, number, or sign in one click.',
    ];
    useCases = isIndiaTool
      ? [`${lowerTitle} offline`, 'upsc tnpsc ssc document upload', 'zero server upload pdf tool']
      : [`${lowerTitle} offline`, 'no upload pdf editor', 'gdpr private pdf browser tool'];
    faqs = [
      {
        question: `How does ${title} work without uploading my PDF to a server?`,
        answer: `SnapTools (snaptool.me) executes pdf-lib and PDF.js directly inside your browser tab, reading bytes strictly from device RAM with 0 KB uploaded.`,
      },
      {
        question: targetKb
          ? `Can this tool compress scanned PDFs strictly under ${targetKb}KB?`
          : `Can I chain ${title} output into another PDF tool without re-downloading?`,
        answer: targetKb
          ? `Yes. If stream cleanup alone remains above ${targetKb}KB, the local engine adaptively down-samples embedded page scans until it fits cleanly under ${targetKb}KB.`
          : `Yes! Click any next-step action in the "Continue Workflow" bar to pipe your PDF directly in RAM into Compression, Password Protection, or Signature Signer.`,
      },
      {
        question: `Is there any daily limit or watermark on ${title}?`,
        answer: `No. SnapTools adds zero watermarks and allows unlimited free operations across desktop and mobile browsers worldwide.`,
      },
    ];
  } else if (base.category === 'image-editing-optimization') {
    const dimText =
      typeof spec.width === 'number' && typeof spec.height === 'number'
        ? `${spec.width}x${spec.height}px`
        : 'custom pixel, social, or official passport dimensions';
    const kbNote = targetKb ? ` under ${targetKb}KB` : '';
    seoTechnicalNote = `${title} uses HTML5 OffscreenCanvas inside multi-threaded Web Workers to resize, strip EXIF GPS tags, re-encode, or target${kbNote} (${dimText}) across batch queues with 1-click ZIP export.`;
    howToUse = [
      'Drop photos, select a folder, or press Ctrl+V to paste into the SnapTools batch queue.',
      isIndiaTool
        ? `Select your portal preset (UPSC, TNPSC, SSC, IBPS, PAN, Passport Seva) or set custom width, height, and KB caps.`
        : `Select an official global preset (US 2x2", UK/EU 35x45mm, Canada IRCC, or custom width/height) and${kbNote || ' quality'}.`,
      'Click process to convert in browser memory via Web Workers with zero uploads.',
      'Download individual photos, printable 4x6"/A4 sheets, or a batch ZIP archive.',
    ];
    useCases = isIndiaTool
      ? [`${lowerTitle} online`, 'upsc tnpsc ssc ibps photo signature', 'exif removal tool']
      : [`${lowerTitle} online`, 'passport visa photo resizer offline', 'batch image compression to zip', 'strip exif gps privacy'];
    faqs = [
      {
        question: `Will ${title} strip GPS location and camera EXIF metadata?`,
        answer: `Yes. Re-encoding through HTML5 Canvas automatically removes sensitive GPS coordinates and camera EXIF metadata before saving.`,
      },
      {
        question: isIndiaTool
          ? `Can I resize photos for UPSC, TNPSC, SSC, or IBPS forms?`
          : `Does ${title} support US 2x2", UK/Schengen EU 35x45mm, Canada, and global visa specs?`,
        answer: isIndiaTool
          ? `Yes! Select your exam portal from the built-in Presets dropdown at the top of the studio.`
          : `Yes! Choose from US, UK, Schengen EU, Canada, Australia, Singapore, UAE, China, Japan, and 195-country size specs in the preset selector.`,
      },
      {
        question: `Are my personal photos ever uploaded to snaptool.me servers?`,
        answer: `Never. All pixel processing runs locally inside your device RAM with 0 KB uploaded.`,
      },
    ];
  } else if (base.category === 'construction-home-land-measurement' || (fromUnit && toUnit)) {
    seoTechnicalNote = isIndiaTool
      ? `${title} delivers instant client-side land conversions across Square Feet, Acres, Hectares, Cents, Grounds (2,400 sq ft), Ankanam, Guntha, Kanal, Marla, and state-wise Bigha.`
      : `${title} delivers high-precision double-precision conversions (${fromUnit && toUnit ? `${fromUnit} to ${toUnit}` : 'global Imperial, Metric, and property units'}) right inside browser memory with instant plot dimension equivalents.`;
    howToUse = [
      `Enter your measurement in ${fromUnit || 'the input box'} or switch any unit from the dropdown.`,
      isIndiaTool
        ? 'If converting Bigha or Katha, choose your exact Indian State standard.'
        : 'Compare equivalent Square Feet, Square Meters, Acres, Hectares, and Square Yards simultaneously.',
      'Use the custom Width × Length plot helper to calculate rectangular lot areas instantly.',
      'Click any output card to copy the exact number to your clipboard.',
    ];
    useCases = isIndiaTool
      ? ['indian land area converter', 'cent ground bigha guntha', 'offline plot calculator']
      : [`${fromUnit ? fromUnit.toLowerCase() : 'imperial'} to ${toUnit ? toUnit.toLowerCase() : 'metric'} converter`, 'acres hectares sq ft converter', 'offline unit calculator'];
    faqs = [
      {
        question: `How accurate is ${title} for property deeds and engineering?`,
        answer: `All unit conversions run in IEEE-754 double precision inside browser memory using standardized SI and US/Imperial survey benchmarks.`,
      },
      {
        question: `Does ${title} work offline without internet signal?`,
        answer: `Yes! Install SnapTools (snaptool.me) as a PWA and all unit and area converters continue working offline on job sites or field visits.`,
      },
    ];
  } else if (base.category === 'indian-finance-tax-calculators' || base.category === 'business-ecommerce-accounting') {
    seoTechnicalNote = isIndiaTool
      ? `${title} computes India FY 2026–27 (AY 2027–28) New vs Old tax slabs, Section 115BAC, EPF/PPF/NPS compounding, or loan amortization with CSV & PDF statements privately.`
      : `${title} runs locally in JavaScript RAM to calculate US/UK/EU/Global tax brackets, 401(k)/Roth/ISA growth, fixed mortgage amortization, or VAT/sales tax totals—complete with SVG charts and downloadable CSV/PDF statements.`;
    howToUse = [
      'Enter your income, loan/mortgage principal, contribution amount, interest rate, or tax rate above.',
      'Switch tax jurisdictions or regional currency settings anytime in the top navigation bar.',
      'Review interactive donut charts, year-by-year growth tables, and mathematical formulas below.',
      'Click "Export CSV" or "PDF Report" to download an offline summary sheet cleanly.',
    ];
    useCases = isIndiaTool
      ? [`${lowerTitle} fy 2026-27`, 'new vs old tax regime', 'indian finance calculator']
      : [`${lowerTitle} online free`, 'private financial calculator no signup', 'amortization schedule csv pdf'];
    faqs = [
      {
        question: `Does ${title} send my salary or financial details to any server?`,
        answer: `Never. Every tax bracket, compounding loop, and amortization table computes strictly in local browser memory with zero tracking.`,
      },
      {
        question: `Can I export a PDF or CSV report from ${title}?`,
        answer: `Yes! Whenever amortization or multi-year compounding applies, click "Export CSV" or "PDF Report" for an instant client-side download.`,
      },
      {
        question: `Can I change currency ($ USD, £ GBP, € EUR, C$, A$, ₹ INR)?`,
        answer: `Yes! Use the Region & Currency selector in the top header or right inside the calculator card to switch currencies immediately.`,
      },
    ];
  } else if (fromTz && toTz) {
    seoTechnicalNote = `${title} calculates exact time zone differences between ${fromTz} and ${toTz} alongside global business hubs (UTC, GMT, EST, PST, CET, SGT, JST, AEST, IST) instantaneously in browser RAM.`;
    howToUse = [
      `Enter a reference time in ${fromTz} (or switch any world zone).`,
      `Read the ${toTz} converted clock including Same Day / Next Day (+1d) shift badges.`,
      'Scan the full global clock grid to schedule international meetings cleanly.',
      'Click any card to copy the formatted timestamp.',
    ];
    useCases = [`${fromTz} to ${toTz} time now`, 'global meeting time planner', 'world timezone converter'];
    faqs = [
      {
        question: `Does ${title} show Same Day or Next Day (+1d) date shifts?`,
        answer: `Yes! Every conversion automatically displays Same Day, Next Day (+1d), or Previous Day (-1d) flags.`,
      },
      {
        question: `Are Daylight Saving Time zones like EDT and PDT supported?`,
        answer: `Yes, both standard and daylight time zones (EST/EDT, PST/PDT, GMT/CET) can be selected directly.`,
      },
    ];
  } else {
    seoTechnicalNote = `${title} executes instantaneously inside your browser runtime on SnapTools (snaptool.me) with zero backend latency, worldwide availability across 195 countries, and live workflow piping.`;
    faqs = [
      {
        question: `Is ${title} on SnapTools (snaptool.me) free worldwide?`,
        answer: `Yes! SnapTools is 100% free across all countries worldwide with unlimited runs, zero watermarks, and zero account walls.`,
      },
      {
        question: `Does ${title} upload my text, numbers, or files?`,
        answer: `No. Execution runs strictly inside your browser tab memory (0 KB sent over the internet).`,
      },
      {
        question: `Does ${title} work offline once installed?`,
        answer: `Yes! Click "Install App" in the header to install SnapTools as a fast offline PWA on desktop or mobile.`,
      },
    ];
  }

  return {
    description: conciseDescription,
    seoTechnicalNote,
    useCases,
    features: [
      `100% Client-Side RAM Execution: ${title} runs strictly in browser memory with 0 KB uploaded.`,
      `Worldwide Standard Support: Calibrated for US, UK, EU, Canada, Australia, Asia & 195-country workflows.`,
      `Offline PWA Ready: Install SnapTools (snaptool.me) for instant offline access anytime.`,
      `Zero Watermarks or Sign-Ups: Unlimited free runs, keyboard command launcher (Ctrl+K), and exports.`,
    ],
    howToUse,
    faqs,
  };
}
