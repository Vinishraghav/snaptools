/**
 * Generates concise, action-oriented <=90-character benefit descriptions
 * tailored to each utility slug/category while keeping global defaults clean.
 */
function clampLine(text: string, maxLen = 90): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  return (lastSpace > 48 ? sliced.slice(0, lastSpace) : sliced) + '…';
}

export function getToolBenefitDescription(
  title: string,
  slug: string,
  categorySlug?: string
): string {
  const s = slug.toLowerCase();
  const isIndia = /(?:^|-)(indian|upsc|tnpsc|ssc|ibps|neet|jee|aadhaar|pan-|epf|ppf|nps|gst|lakhs|crore|bigha|cent|guntha|ground|kanal|marla|gratuity)(?:-|$)/.test(s);

  if (s === 'pdf-compressor-target-kb' || (s.includes('pdf') && s.includes('compress'))) {
    return clampLine(
      isIndia
        ? 'Shrink PDFs to exact KB limits for UPSC, TNPSC, SSC, and visa portals.'
        : 'Shrink PDFs locally to exact KB/MB targets for visa, USCIS, and email portals.'
    );
  }
  if (s.includes('pdf-merge')) {
    return clampLine('Combine multiple PDF files in order locally without uploads or watermarks.');
  }
  if (s.includes('pdf-split') || s.includes('extract')) {
    if (s.includes('plain-text')) {
      return clampLine('Extract searchable plain text from multi-page PDFs locally in memory.');
    }
    return clampLine('Split or extract exact PDF page ranges privately with zero file uploads.');
  }
  if (s.includes('pdf-to-jpg') || s.includes('pdf-to-png') || s.includes('pdf-to-webp')) {
    return clampLine('Render every PDF page as crisp high-DPI images and batch export to ZIP.');
  }
  if (s.includes('pdf-password')) {
    return clampLine('Lock or inspect PDF access security right inside your local browser.');
  }
  if (s.includes('images-to-pdf')) {
    return clampLine('Arrange JPG, PNG, or WebP photos onto US Letter or A4 PDF pages offline.');
  }
  if (s.includes('passport') || s.includes('visa-photo') || s.includes('visa')) {
    return clampLine(
      isIndia
        ? 'Format UPSC, TNPSC, SSC & Passport photos and arrange printable A4 sheets.'
        : 'Crop official 2x2" US, 35x45mm EU/UK & global country passport photos offline.'
    );
  }
  if (s.includes('20kb') || s.includes('50kb') || s.includes('100kb') || (s.includes('compress') && s.includes('image'))) {
    return clampLine('Compress batches of photos to exact KB targets offline via Web Workers.');
  }
  if (s.includes('exif')) {
    return clampLine('Inspect or strip GPS coordinates and camera metadata before sharing photos.');
  }
  if (s.includes('webp') || s.includes('png-to-jpg') || s.includes('jpg-to-png')) {
    return clampLine('Batch convert PNG, JPG & WebP images in browser memory with ZIP export.');
  }
  if (s.includes('resiz') && !s.includes('pdf')) {
    return clampLine('Resize photos to exact social, web, or print pixels without losing clarity.');
  }
  if (s.includes('401k') || s.includes('roth-ira') || s.includes('traditional-ira')) {
    return clampLine('Model 401(k) match, Roth IRA compounding & safe 4% withdrawal projections offline.');
  }
  if (s.includes('mortgage')) {
    return clampLine('Compute 15/30-year mortgage payments, interest & PDF/CSV amortization tables.');
  }
  if (s.includes('federal-income-tax') || s.includes('us-paycheck') || s.includes('1099')) {
    return clampLine('Estimate 2026 US Federal brackets, 401(k) tax savings & annual take-home pay.');
  }
  if (s.includes('paye')) {
    return clampLine('Calculate UK PAYE income tax, Class 1 NI & net monthly take-home pay offline.');
  }
  if (s.includes('vat') || s.includes('sales-tax')) {
    return clampLine('Compute net vs inclusive global VAT, GST & state sales tax in milliseconds.');
  }
  if (s.includes('tip') || s.includes('split-bill')) {
    return clampLine('Calculate restaurant tip percentages and split group bills per person offline.');
  }
  if (s.includes('4-0-gpa') || s.includes('gpa') || s.includes('honours')) {
    return clampLine('Convert grades across US 4.0 GPA, percentage, UK Honours & international scales.');
  }
  if (
    /(?:^|-)(land|cent|cents|ground|grounds|bigha|guntha|kanal|marla|katha|ankanam|ankadam|acre|acres)(?:-|$)/.test(
      s
    )
  ) {
    return clampLine(
      isIndia
        ? 'Convert Sq Ft, Cents, Grounds, Acres, Hectares & state-wise Bigha fast.'
        : 'Convert Acres, Hectares, Sq Ft, Sq Meters & property plot dimensions offline.'
    );
  }
  if (s.includes('income-tax')) {
    return clampLine('Compare US Federal, UK PAYE & India FY 2026–27 tax brackets privately.');
  }
  if (s.includes('emi') || s.includes('loan')) {
    return clampLine('Calculate loan payments with principal charts & 1-click PDF/CSV schedules.');
  }
  if (s.includes('sip') || s.includes('ppf') || s.includes('epf') || s.includes('nps')) {
    return clampLine('Project long-term compounding wealth, charts & export PDF/CSV reports.');
  }
  if (s.includes('gst')) {
    return clampLine('Compute inclusive/exclusive GST, VAT & sales tax slabs in milliseconds.');
  }
  if (s.includes('csv-to-json')) {
    return clampLine('Parse CSV tables into clean JSON and pipe directly to formatters or TS.');
  }
  if (s.includes('typescript')) {
    return clampLine('Infer clean TypeScript interfaces straight from raw JSON payloads.');
  }
  if (s.includes('json')) {
    return clampLine('Validate, format, minify, or inspect JSON payloads locally with zero leaks.');
  }
  if (s.includes('qr')) {
    return clampLine('Generate sharp QR codes for URLs, Wi-Fi, payments & vCards offline as PNG.');
  }
  if (s.includes('password') || s.includes('uuid') || s.includes('hash') || s.includes('sha')) {
    return clampLine('Generate cryptographic keys, passwords & hashes locally via WebCrypto.');
  }
  if (s.includes('bmi') || s.includes('bmr') || s.includes('calorie') || s.includes('protein')) {
    return clampLine('Track health targets, macros & fitness ranges offline with zero tracking.');
  }

  switch (categorySlug) {
    case 'pdf-tools':
      return clampLine(`${title} cleanly in browser RAM with zero uploads.`);
    case 'image-editing-optimization':
      return clampLine(`${title} offline with batch queue, Canvas speed & ZIP export.`);
    case 'indian-finance-tax-calculators':
      return clampLine(`${title} locally in browser RAM with interactive charts & exports.`);
    case 'business-ecommerce-accounting':
      return clampLine(`${title} privately in browser memory for global pricing & tax math.`);
    case 'construction-home-land-measurement':
      return clampLine(`${title} across metric, imperial & regional property area units.`);
    case 'developer-code-formatters':
      return clampLine(`${title} offline with instant syntax validation & workflow piping.`);
    case 'data-csv-spreadsheet':
      return clampLine(`${title} in browser memory with tabular parsing & clean exports.`);
    case 'cryptography-security-networking':
      return clampLine(`${title} offline via WebCrypto and local subnet math.`);
    case 'unit-measurement-converters':
      return clampLine(`${title} across global metric, imperial & scientific units.`);
    default:
      return clampLine(`Run ${title} instantly inside your browser — 100% offline & private.`);
  }
}
