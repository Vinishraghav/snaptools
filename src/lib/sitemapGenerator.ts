import { TOOLS_REGISTRY, ToolDef } from '@/data/toolsRegistry';
import { CATEGORIES } from '@/data/categories';
import { SITE_URL } from '@/lib/siteConfig';
import { SUPPORTED_LOCALES } from '@/lib/i18n';

export const SITEMAP_LASTMOD = '2026-11-29T00:00:00.000Z';

export interface SitemapShardDef {
  id: string;
  filter: (tool: ToolDef) => boolean;
}

export const TOOL_SITEMAP_SHARDS: SitemapShardDef[] = [
  {
    id: 'sitemap-pdf.xml',
    filter: (t) => t.category === 'pdf-tools',
  },
  {
    id: 'sitemap-image.xml',
    filter: (t) =>
      t.category === 'image-editing-optimization' ||
      t.category === 'css-ui-design-color' ||
      t.category === 'audio-video-animation',
  },
  {
    id: 'sitemap-finance.xml',
    filter: (t) =>
      t.category === 'indian-finance-tax-calculators' ||
      t.category === 'business-ecommerce-accounting',
  },
  {
    id: 'sitemap-converters.xml',
    filter: (t) =>
      t.category === 'construction-home-land-measurement' ||
      t.category === 'unit-measurement-converters' ||
      t.category === 'date-time-travel-utilities',
  },
  {
    id: 'sitemap-dev.xml',
    filter: (t) =>
      t.category === 'developer-code-formatters' ||
      t.category === 'data-csv-spreadsheet' ||
      t.category === 'cryptography-security-networking' ||
      t.category === 'qr-barcode-generators',
  },
  {
    id: 'sitemap-utilities.xml',
    filter: (t) =>
      t.category === 'text-string-manipulation' ||
      t.category === 'seo-content-social-media' ||
      t.category === 'health-fitness-nutrition' ||
      t.category === 'mathematics-algebra-statistics' ||
      t.category === 'geometry-physics-engineering' ||
      t.category === 'education-academic-tools' ||
      t.category === 'hardware-browser-utilities',
  },
];

export const ALL_SITEMAP_SHARD_IDS = [
  'sitemap-core.xml',
  ...TOOL_SITEMAP_SHARDS.map((s) => s.id),
];

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function urlNode(
  loc: string,
  changefreq: 'daily' | 'weekly' | 'monthly',
  priority: string
): string {
  return `  <url>\n    <loc>${escapeXml(loc)}</loc>\n    <lastmod>${SITEMAP_LASTMOD}</lastmod>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
}

export function buildSitemapIndexXml(): string {
  const entries = ALL_SITEMAP_SHARD_IDS.map(
    (name) =>
      `  <sitemap>\n    <loc>${escapeXml(`${SITE_URL}/sitemaps/${name}`)}</loc>\n    <lastmod>${SITEMAP_LASTMOD}</lastmod>\n  </sitemap>`
  ).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</sitemapindex>\n`;
}

export function buildShardUrlsetXml(shardFile: string): string | null {
  const cleanName = shardFile.endsWith('.xml') ? shardFile : `${shardFile}.xml`;

  if (cleanName === 'sitemap-core.xml') {
    const coreEntries: Array<[string, 'daily' | 'weekly' | 'monthly', string]> = [
      [SITE_URL, 'daily', '1.0'],
      [`${SITE_URL}/directory`, 'daily', '0.95'],
      [`${SITE_URL}/global`, 'daily', '0.95'],
      [`${SITE_URL}/studio/invoice`, 'weekly', '0.9'],
      [`${SITE_URL}/studio/signature`, 'weekly', '0.9'],
      [`${SITE_URL}/studio/resume`, 'weekly', '0.9'],
      [`${SITE_URL}/arcade`, 'weekly', '0.85'],
      [`${SITE_URL}/about`, 'monthly', '0.5'],
      [`${SITE_URL}/privacy-policy`, 'monthly', '0.5'],
      [`${SITE_URL}/terms`, 'monthly', '0.5'],
      [`${SITE_URL}/contact`, 'monthly', '0.5'],
    ];

    const localeRoots = SUPPORTED_LOCALES.map((loc) =>
      urlNode(`${SITE_URL}/${loc}`, 'daily', '0.9')
    );

    const catNodes = CATEGORIES.map((cat) =>
      urlNode(`${SITE_URL}/category/${cat.slug}`, 'daily', '0.85')
    );

    const nodes = [
      ...coreEntries.map(([u, f, p]) => urlNode(u, f, p)),
      ...localeRoots,
      ...catNodes,
    ];
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${nodes.join('\n')}\n</urlset>\n`;
  }

  const def = TOOL_SITEMAP_SHARDS.find((s) => s.id === cleanName);
  if (!def) return null;

  const matchedTools = TOOLS_REGISTRY.filter(def.filter);
  const nodes = matchedTools.map((tool) =>
    urlNode(
      `${SITE_URL}/tools/${tool.slug}`,
      'weekly',
      tool.id <= 1050 ? '0.9' : '0.8'
    )
  );
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${nodes.join('\n')}\n</urlset>\n`;
}
