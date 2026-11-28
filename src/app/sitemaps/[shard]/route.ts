import { NextRequest } from 'next/server';
import {
  ALL_SITEMAP_SHARD_IDS,
  buildShardUrlsetXml,
} from '@/lib/sitemapGenerator';

export const dynamic = 'force-static';
export const dynamicParams = false;

export async function generateStaticParams() {
  return ALL_SITEMAP_SHARD_IDS.map((shard) => ({ shard }));
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ shard: string }> }
) {
  const { shard } = await context.params;
  const xml = buildShardUrlsetXml(shard);
  if (!xml) {
    return new Response('Not Found', { status: 404 });
  }

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800',
    },
  });
}
