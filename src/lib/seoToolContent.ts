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

export function buildToolSeoContent(base: ToolDef): GeneratedToolSeo {
  const title = base.title;
  const lowerTitle = title.toLowerCase();
  const s = base.slug.toLowerCase();
  const spec = (base.spec ?? {}) as Record<string, string | number | boolean | undefined>;
  const targetKb = typeof spec.targetKb === 'number' ? spec.targetKb : undefined;
  const fromUnit = formatSpecUnit(spec.from);
  const toUnit = formatSpecUnit(spec.to);
  const fromTz = typeof spec.fromTz === 'string' ? spec.fromTz : '';
  const toTz = typeof spec.toTz === 'string' ? spec.toTz : '';

  const conciseDescription = getToolBenefitDescription(title, base.slug, base.category);

  // Build context-rich technical paragraph specific to tool slug/category/specs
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
    'Configure any optional presets (such as KB target, state unit, or output format).',
    'Click process/calculate and download your local output or pipe it straight into the next SnapTools utility.',
  ];

  let faqs: ToolFAQ[] = [];

  if (base.category === 'pdf-tools' || s.includes('pdf')) {
    const kbClause = targetKb
      ? `specifically tuned to hit strict <=${targetKb}KB portal file caps using binary object stream compaction and adaptive page optimization`
      : 'powered by pure client-side WebAssembly, pdf-lib, and PDF.js rendering in browser RAM';
    seoTechnicalNote = `${title} processes sensitive PDF documents directly on your device (${kbClause}). Files never touch an external cloud server, making it safe for mark sheets, Aadhaar/PAN packets, bank statements, and signed contracts.`;
    howToUse = [
      'Drop one or more PDF files (or use Ctrl+V / folder selection) into the local dropzone above.',
      targetKb
        ? `Verify or customize the ${targetKb}KB size limit (or choose UPSC / TNPSC / SSC / Visa portal presets).`
        : 'Select the page range, rotation, password encryption, or output format options.',
      'Run processing locally inside browser RAM and download your result or ZIP archive immediately.',
      'Optionally use the "Continue Workflow" bar to compress, lock, number, or sign the output PDF without re-uploading.',
    ];
    useCases = [
      `${lowerTitle} offline`,
      targetKb ? `pdf under ${targetKb}kb for govt portal` : 'client-side pdf editor',
      'upsc tnpsc ssc document upload',
      'zero server upload pdf tool',
    ];
    faqs = [
      {
        question: `How does ${title} work without uploading my PDF to a server?`,
        answer: `SnapTools (snaptool.me) loads lightweight pdf-lib and PDF.js engines locally into your browser tab, reading the PDF bytes strictly from device RAM with 0 KB sent over the network.`,
      },
      {
        question: targetKb
          ? `Can this tool compress scanned PDFs strictly under ${targetKb}KB?`
          : `Can I chain ${title} output into another PDF tool without downloading?`,
        answer: targetKb
          ? `Yes. If stream cleanup alone stays above ${targetKb}KB, the engine adaptively down-samples embedded page scans locally until your PDF fits under ${targetKb}KB cleanly.`
          : `Yes! After processing, click any next-step button in the "Continue Workflow" bar to send your PDF directly in memory to Compress KB, Add Password, Page Numbering, or Signature Signer.`,
      },
      {
        question: `Is there any daily file limit or watermark on ${title}?`,
        answer: `No. SnapTools adds zero watermarks and allows unlimited PDF operations for free inside your desktop or mobile browser.`,
      },
      {
        question: `Does ${title} work offline once SnapTools is installed?`,
        answer: `Yes! Click "Install App" in the top bar to save SnapTools as an offline PWA so PDF workflows continue working even without internet access.`,
      },
    ];
  } else if (base.category === 'image-editing-optimization') {
    const dimText =
      typeof spec.width === 'number' && typeof spec.height === 'number'
        ? `${spec.width}x${spec.height}px`
        : 'custom pixel or exam portal dimensions';
    const kbNote = targetKb ? ` under ${targetKb}KB` : '';
    seoTechnicalNote = `${title} uses HTML5 OffscreenCanvas inside a multi-threaded Web Worker pool to resize, re-encode, strip EXIF GPS tags, or target${kbNote} (${dimText}) across batch queues with 1-click ZIP export.`;
    howToUse = [
      'Drag and drop images, folders, or press Ctrl+V to paste directly into the SnapTools batch queue.',
      `Choose an Indian Exam Portal preset (UPSC, TNPSC, SSC, IBPS, PAN, Passport Seva) or set custom width, height, and${kbNote || ' quality'} parameters.`,
      'Click "Process Image(s) Locally" to execute compression/conversion off the main UI thread via Web Workers.',
      'Download individual files, export all outputs together as a ZIP, or pipe straight into WebP / Watermark / Images-to-PDF.',
    ];
    useCases = [
      `${lowerTitle} without losing clarity`,
      'upsc tnpsc ssc ibps photo signature resize',
      'batch image compression to zip',
      'exif metadata privacy removal',
    ];
    faqs = [
      {
        question: `Will ${title} strip GPS location and camera EXIF metadata?`,
        answer: `Yes. Re-encoding through HTML5 Canvas on SnapTools automatically discards sensitive EXIF location tags and camera serial metadata before saving.`,
      },
      {
        question: `Can I optimize photos for TNPSC, UPSC, SSC, or IBPS portals here?`,
        answer: `Yes! Use the built-in "Indian Govt & Competitive Exam Portal Presets" dropdown at the top of the workspace to auto-apply exact official pixel sizes and KB caps.`,
      },
      {
        question: `Can I convert or compress multiple images at once?`,
        answer: `Yes. Drop whole folders or multiple files at once; Web Workers process the batch in parallel and unlock a one-click "Download All as ZIP" button.`,
      },
      {
        question: `Are my personal photos ever stored by snaptool.me?`,
        answer: `Never. Check the green "0 KB Uploaded • Verified Local Execution" telemetry badge in the tool header anytime to confirm zero outbound file requests.`,
      },
    ];
  } else if (base.category === 'construction-home-land-measurement' || (fromUnit && toUnit)) {
    const convDesc =
      fromUnit && toUnit
        ? `comparing ${fromUnit} and ${toUnit} alongside Square Feet, Acres, Hectares, Cents, Grounds (2,400 sq ft), Ankanam, Guntha, Kanal, Marla, Katha, and state-wise Bigha`
        : 'supporting real-time multi-unit engineering and Indian land registry calculations';
    seoTechnicalNote = `${title} delivers high-precision client-side conversions (${convDesc}) right in your browser, with a live state-specific Bigha/Katha selector (UP, Rajasthan, West Bengal, Gujarat, Bihar, Punjab/Haryana, Assam, HP) and plot dimension calculator.`;
    howToUse = [
      `Enter your measurement into ${fromUnit || 'the input field'} or switch units from the dropdown.`,
      'If converting Bigha or Katha, select your specific Indian State standard (e.g., UP Pucca 27,225 sq ft vs West Bengal 14,400 sq ft).',
      'Inspect all equivalent units simultaneously and check the Plot Dimension Helper for square/rectangular feet measurements.',
      'Click any output card to copy the exact value cleanly to your clipboard.',
    ];
    useCases = [
      fromUnit && toUnit ? `${fromUnit.toLowerCase()} to ${toUnit.toLowerCase()} formula` : lowerTitle,
      'indian land registry patta chitta unit conversion',
      'state wise bigha katha cent ground matrix',
      'offline land area calculator',
    ];
    faqs = [
      {
        question: `Why does ${title} support different Indian state Bigha values?`,
        answer: `In India, traditional units like Bigha and Katha vary by state revenue board (for example, 1 Pucca Bigha is 27,225 sq ft in UP vs 14,400 sq ft in West Bengal). Choosing your state guarantees exact legal accuracy.`,
      },
      {
        question: `How many Square Feet are in 1 Cent and 1 Ground?`,
        answer: `Standard Indian survey benchmarks fix 1 Cent at exactly 435.6 Square Feet (1/100th of an Acre) and 1 Tamil Nadu Ground at 2,400 Square Feet.`,
      },
      {
        question: `Can I use ${title} offline on a site visit or farmland plot?`,
        answer: `Yes. Install SnapTools (snaptool.me) as a PWA and all land converters and unit matrices run 100% offline with zero cellular signal required.`,
      },
      {
        question: `Is the math rounded cleanly for civil engineering and property deeds?`,
        answer: `Calculations run in double-precision IEEE-754 floating point and display both exact decimals and quick plot dimensions.`,
      },
    ];
  } else if (base.category === 'indian-finance-tax-calculators') {
    seoTechnicalNote = `${title} is updated for India FY 2026–27 (AY 2027–28) statutory rules, Section 115BAC tax slabs, EPFO/PPF/NPS compounding rates, or RBI reducing-balance EMI amortization formulas—rendering interactive SVG charts and downloadable PDF/CSV statements privately.`;
    howToUse = [
      'Adjust Principal, Monthly SIP, Gross Annual Income, Rate of Return, or Tenure sliders above.',
      'Inspect live FY 2026–27 KPI totals along with the SVG Donut allocation and Year-by-Year Growth / Regime Comparison bar chart.',
      'Expand the Formula card or full Year-by-Year Schedule table to verify every compounding period.',
      'Click "Export CSV" or "PDF Report" to download an offline financial summary sheet.',
    ];
    useCases = [
      `${lowerTitle} fy 2026-27 ay 2027-28`,
      'new tax regime vs old regime calculator',
      'amortization schedule pdf csv export',
      'private finance planning in browser',
    ];
    faqs = [
      {
        question: `Is ${title} updated for India FY 2026–27 (AY 2027–28)?`,
        answer: `Yes! Tax calculations include New Regime (Sec 115BAC) ₹75,000 Standard Deduction and Section 87A rebate rules up to ₹12L taxable income, plus updated EPF/PPF benchmarks.`,
      },
      {
        question: `Can I download an amortization table or projection report from ${title}?`,
        answer: `Yes. Use the "Export CSV" button for Excel/Sheets data or "PDF Report" to generate an instant client-side A4 statement.`,
      },
      {
        question: `Are my salary or loan numbers saved on any server?`,
        answer: `Never. All financial formulas compute locally in JavaScript RAM inside your browser on snaptool.me.`,
      },
      {
        question: `Which mathematical formula does ${title} use?`,
        answer: `The exact step-by-step compounding or reducing-balance formula is disclosed directly inside the workspace card below the interactive SVG chart.`,
      },
    ];
  } else if (fromTz && toTz) {
    seoTechnicalNote = `${title} computes exact clock differences between ${fromTz} and ${toTz} alongside 15+ major global business zones (IST, UTC, GMT, EST, PST, CET, SGT, JST, AEST) instantaneously inside browser memory.`;
    howToUse = [
      `Pick your reference time in ${fromTz} (or switch source/target zones).`,
      `Read the highlighted ${toTz} clock time including Next Day (+1d) / Same Day shift indicators.`,
      'Scan the full global timezone grid below to coordinate distributed meetings cleanly.',
      'Click any card to copy the formatted timestamp.',
    ];
    useCases = [`${fromTz} to ${toTz} time now`, 'global meeting planner', 'same day next day shift check'];
    faqs = [
      {
        question: `Does ${title} show whether ${fromTz} to ${toTz} crosses midnight?`,
        answer: `Yes! Every conversion automatically flags "Same Day", "Next Day (+1d)", or "Previous Day (-1d)" to prevent scheduling mistakes.`,
      },
      {
        question: `Does it account for standard vs daylight saving zone offsets like EST vs EDT?`,
        answer: `Yes, both Standard (EST/PST/GMT) and Daylight (EDT/PDT) zones can be chosen directly from the zone selectors.`,
      },
      {
        question: `Can I copy meeting times directly from ${title}?`,
        answer: `Click the main spotlight box or any global timezone card below to copy the exact AM/PM timestamp immediately.`,
      },
    ];
  } else {
    seoTechnicalNote = `${title} executes instantaneously inside your browser runtime at snaptool.me with zero backend latency, zero account walls, and live workflow interoperability.`;
    faqs = [
      {
        question: `Is ${title} on SnapTools (snaptool.me) free and unlimited?`,
        answer: `Yes. Every utility among our 25,694 browser tools on SnapTools is 100% free with unlimited runs and zero sign-ups.`,
      },
      {
        question: `Does ${title} send my text, files, or data over the internet?`,
        answer: `No. Execution happens strictly inside client browser RAM, and the live Privacy Telemetry badge in the tool header lets you verify 0 KB uploaded at any time.`,
      },
      {
        question: `Can I use ${title} offline on mobile or desktop?`,
        answer: `Yes. Install SnapTools via the header "Install App" button so core converters, calculators, and formatters continue functioning offline.`,
      },
      {
        question: `How do I differentiate snaptool.me from similarly named websites?`,
        answer: `Always check for snaptool.me ("SnapTools (snaptool.me)")—our privacy-first PWA with 25,694 zero-upload utilities, workflow chaining, and offline support.`,
      },
    ];
  }

  return {
    description: conciseDescription,
    seoTechnicalNote,
    useCases,
    features: [
      `100% Client-Side RAM Execution: ${title} runs strictly in your browser with 0 KB uploaded.`,
      `Offline PWA Support: Install SnapTools (snaptool.me) for instant access even without network connectivity.`,
      `High-Speed Responsive UI: Built for desktop keyboard shortcuts (Ctrl+K) and 44px+ mobile touch ergonomics.`,
      `Zero Watermarks or Sign-Ups: Unlimited runs, clean copy/download export, and workflow piping.`,
    ],
    howToUse,
    faqs,
  };
}
