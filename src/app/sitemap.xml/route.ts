import { buildSitemapIndexXml } from '@/lib/sitemapGenerator';

export const dynamic = 'force-static';

export async function GET() {
  return new Response(buildSitemapIndexXml(), {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800',
    },
  });
}
