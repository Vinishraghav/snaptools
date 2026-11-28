import { SearchToolItem } from '@/data/clientCatalog';

export const SEARCH_SYNONYMS: Record<string, string[]> = {
  cent: ['indian-land-area', 'land', 'area', 'cent'],
  ground: ['indian-land-area', 'ground', 'sq-feet'],
  patta: ['indian-land-area', 'land', 'bigha', 'guntha'],
  bigha: ['indian-land-area', 'bigha'],
  guntha: ['indian-land-area', 'guntha'],
  kanal: ['indian-land-area', 'kanal', 'marla'],
  marla: ['indian-land-area', 'marla', 'kanal'],
  acre: ['acre', 'indian-land-area', 'hectare'],
  hectare: ['acre', 'indian-land-area', 'hectare'],
  '20kb': ['compress-image-to-20kb', '20kb', 'passport', 'signature'],
  '50kb': ['compress-pdf-to-50kb', 'compress-image-to-50kb', '50kb', 'passport'],
  '100kb': ['compress-image-to-100kb', '100kb', 'pdf'],
  gst: ['gst-calculator', 'reverse-gst', 'invoice', 'tax'],
  vat: ['gst-calculator', 'invoice', 'tax'],
  tax: ['indian-income-tax', 'gst-calculator'],
  '401k': ['compound-interest', 'sip', 'retirement'],
  mortgage: ['home-loan-emi', 'emi'],
  passport: ['indian-passport-size-photo', 'passport', 'resizer'],
  visa: ['indian-passport-size-photo', 'passport'],
  upsc: ['passport', 'compress', 'resizer', 'pdf-compressor'],
  tnpsc: ['passport', 'compress', 'resizer', 'pdf-compressor'],
  ssc: ['passport', 'compress', 'resizer'],
  ibps: ['passport', 'compress', 'resizer'],
  sbi: ['passport', 'compress', 'emi', 'ppf'],
  pan: ['passport', 'resizer', '20kb'],
  itr: ['income-tax', 'salary', 'tax'],
  regime: ['income-tax', 'indian-income-tax'],
  webp: ['webp', 'jpg-png-to-webp'],
  exif: ['exif', 'gps'],
  ts: ['typescript', 'json-to-typescript'],
  json: ['json-formatter', 'csv-to-json', 'json-minifier'],
  csv: ['csv-to-json', 'json-to-csv'],
};

export function fuzzyScoreTool(query: string, tool: SearchToolItem): number {
  const q = query.toLowerCase().trim();
  if (!q) return 0;

  const titleL = tool.title.toLowerCase();
  const slugL = tool.slug.toLowerCase();
  const catL = tool.categoryName.toLowerCase();

  let score = 0;
  if (titleL === q || slugL === q) score += 260;

  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const wordRe = new RegExp(`(?:^|\\b|-)${escaped}(?:\\b|-|$)`);
  if (wordRe.test(titleL)) score += 170;
  else if (wordRe.test(slugL)) score += 150;
  else if (titleL.startsWith(q)) score += 75;
  else if (titleL.includes(q)) score += 45;
  else if (slugL.includes(q)) score += 35;
  if (catL.includes(q)) score += 20;

  const tokens = q.split(/\s+/).filter(Boolean);
  for (const tok of tokens) {
    const tokEsc = tok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const tokWordRe = new RegExp(`(?:^|\\b|-)${tokEsc}(?:\\b|-|$)`);
    if (tokWordRe.test(titleL)) score += 70;
    else if (SEARCH_SYNONYMS[tok]?.some((syn) => slugL.startsWith(syn) || slugL.includes(syn))) {
      score += 110;
    } else if (titleL.includes(tok)) score += 25;
    else if (slugL.includes(tok)) score += 18;
    else if (tok.length >= 3) {
      let ti = 0;
      for (let i = 0; i < titleL.length && ti < tok.length; i++) {
        if (titleL[i] === tok[ti]) ti++;
      }
      if (ti === tok.length) {
        score += 12;
      } else if (tok.length >= 4) {
        let matchedChars = 0;
        let idx = 0;
        for (const ch of tok) {
          const found = slugL.indexOf(ch, idx);
          if (found !== -1) {
            matchedChars++;
            idx = found + 1;
          }
        }
        if (matchedChars >= tok.length - 1) score += 8;
      }
    }
  }

  if (score > 0 && tool.id <= 1050) score += 5;
  return score;
}

export function searchToolsFuzzy(
  catalog: SearchToolItem[],
  query: string,
  categories?: string[],
  limit = 10
): SearchToolItem[] {
  const pool = categories ? catalog.filter((t) => categories.includes(t.category)) : catalog;
  const q = query.trim();
  if (!q) return pool.slice(0, limit);

  const scored: Array<{ tool: SearchToolItem; score: number }> = [];
  for (const tool of pool) {
    const score = fuzzyScoreTool(q, tool);
    if (score > 0) scored.push({ tool, score });
  }
  scored.sort((a, b) => b.score - a.score || a.tool.id - b.tool.id);
  return scored.slice(0, limit).map((item) => item.tool);
}
