import { TOOLS_REGISTRY } from '@/data/toolsRegistry';
import { SITE_URL } from '@/lib/siteConfig';

export const dynamic = 'force-static';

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

export async function GET() {
  const totalToolShards = Math.ceil(TOOLS_REGISTRY.length / SHARD_SIZE);
  const shardNames = [
    '0.xml',
    ...Array.from({ length: totalToolShards }, (_, idx) => `${idx + 1}.xml`),
  ];

  const entries = shardNames
    .map(
      (name) =>
        `  <sitemap>\n    <loc>${escapeXml(`${SITE_URL}/sitemaps/${name}`)}</loc>\n    <lastmod>${LASTMOD_ISO}</lastmod>\n  </sitemap>`
    )
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</sitemapindex>\n`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800',
    },
  });
}
