import { NextRequest } from 'next/server';
import { TOOLS_REGISTRY } from '@/data/toolsRegistry';
import { CATEGORIES } from '@/data/categories';
import { SITE_URL } from '@/lib/siteConfig';

export const dynamic = 'force-static';
export const dynamicParams = false;

const SHARD_SIZE = 10000;
const LASTMOD_ISO = '2026-11-28T00:00:00.000Z';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildUrlNode(
  loc: string,
  changefreq: 'daily' | 'weekly' | 'monthly',
  priority: string
): string {
  return `  <url>\n    <loc>${escapeXml(loc)}</loc>\n    <lastmod>${LASTMOD_ISO}</lastmod>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
}

export async function generateStaticParams() {
  const totalToolShards = Math.ceil(TOOLS_REGISTRY.length / SHARD_SIZE);
  return [
    { shard: '0.xml' },
    ...Array.from({ length: totalToolShards }, (_, idx) => ({
      shard: `${idx + 1}.xml`,
    })),
  ];
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ shard: string }> }
) {
  const { shard } = await context.params;
  const cleanId = shard.replace(/\.xml$/i, '');
  const idx = parseInt(cleanId, 10);

  if (Number.isNaN(idx) || idx < 0) {
    return new Response('Not Found', { status: 404 });
  }

  let nodes: string[] = [];

  if (idx === 0) {
    const coreEntries: Array<[string, 'daily' | 'weekly' | 'monthly', string]> = [
      [SITE_URL, 'daily', '1.0'],
      [`${SITE_URL}/directory`, 'daily', '0.95'],
      [`${SITE_URL}/studio/invoice`, 'weekly', '0.9'],
      [`${SITE_URL}/studio/signature`, 'weekly', '0.9'],
      [`${SITE_URL}/studio/resume`, 'weekly', '0.9'],
      [`${SITE_URL}/arcade`, 'weekly', '0.85'],
      [`${SITE_URL}/about`, 'monthly', '0.5'],
      [`${SITE_URL}/privacy-policy`, 'monthly', '0.5'],
      [`${SITE_URL}/terms`, 'monthly', '0.5'],
      [`${SITE_URL}/contact`, 'monthly', '0.5'],
    ];

    const categoryNodes = CATEGORIES.map((cat) =>
      buildUrlNode(`${SITE_URL}/category/${cat.slug}`, 'daily', '0.85')
    );

    nodes = [
      ...coreEntries.map(([u, f, p]) => buildUrlNode(u, f, p)),
      ...categoryNodes,
    ];
  } else {
    const start = (idx - 1) * SHARD_SIZE;
    const end = start + SHARD_SIZE;
    const toolSlice = TOOLS_REGISTRY.slice(start, end);
    if (toolSlice.length === 0) {
      return new Response('Not Found', { status: 404 });
    }
    nodes = toolSlice.map((tool) =>
      buildUrlNode(
        `${SITE_URL}/tools/${tool.slug}`,
        'weekly',
        tool.id <= 1050 ? '0.9' : '0.8'
      )
    );
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${nodes.join('\n')}\n</urlset>\n`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800',
    },
  });
}
