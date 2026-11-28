import React from 'react';
import type { Metadata } from 'next';
import DirectoryExplorer from '@/components/directory/DirectoryExplorer';
import { TOOLS_REGISTRY } from '@/data/toolsRegistry';
import { TOTAL_TOOLS_LABEL } from '@/data/catalogMeta';
import {
  SITE_URL,
  SITE_BRAND_FULL,
  SITE_ORG_ID,
  SITE_WEBSITE_ID,
  SITE_OG_IMAGE,
} from '@/lib/siteConfig';

const PAGE_SIZE = 96;

interface DirectoryPageProps {
  searchParams?: Promise<{
    q?: string;
    letter?: string;
    category?: string;
    sort?: string;
    page?: string;
  }>;
}

export async function generateMetadata({
  searchParams,
}: DirectoryPageProps): Promise<Metadata> {
  const sp = searchParams ? await searchParams : {};
  const letter = (sp.letter || '').toUpperCase();
  const pageNum = Math.max(1, parseInt(sp.page || '1', 10) || 1);
  const suffix =
    letter && letter !== 'ALL'
      ? ` — Letter "${letter}"`
      : pageNum > 1
        ? ` — Page ${pageNum}`
        : '';

  const title = `Complete A–Z Directory (${TOTAL_TOOLS_LABEL} Tools)${suffix}`;
  const description = `Browse all ${TOTAL_TOOLS_LABEL} ${SITE_BRAND_FULL} browser utilities alphabetically, by category, or via search with crawlable instant links.`;
  const paramsOut = new URLSearchParams();
  if (letter && letter !== 'ALL') paramsOut.set('letter', letter);
  if (sp.category && sp.category !== 'all') paramsOut.set('category', sp.category);
  if (pageNum > 1) paramsOut.set('page', String(pageNum));
  const qs = paramsOut.toString();
  const canonicalUrl = qs ? `${SITE_URL}/directory?${qs}` : `${SITE_URL}/directory`;

  return {
    title,
    description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: `${title} | ${SITE_BRAND_FULL}`,
      description,
      url: canonicalUrl,
      siteName: SITE_BRAND_FULL,
      type: 'website',
      images: [{ url: SITE_OG_IMAGE, width: 512, height: 512, alt: `${SITE_BRAND_FULL} A–Z Directory` }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | ${SITE_BRAND_FULL}`,
      description,
      images: [SITE_OG_IMAGE],
    },
  };
}

export default async function DirectoryPage({ searchParams }: DirectoryPageProps) {
  const sp = searchParams ? await searchParams : {};
  const q = (sp.q || '').trim().toLowerCase();
  const letter = sp.letter ? sp.letter.toUpperCase() : 'All';
  const category = sp.category || 'all';
  const sort = sp.sort === 'az' || sp.sort === 'za' ? sp.sort : 'id-asc';

  let matched = TOOLS_REGISTRY.filter((tool) => {
    if (category !== 'all' && tool.category !== category) return false;
    if (letter !== 'All' && letter !== 'ALL') {
      const ch = tool.title.trim().charAt(0).toUpperCase();
      if (letter === '#') {
        if (/[A-Z]/.test(ch)) return false;
      } else if (ch !== letter) {
        return false;
      }
    }
    if (q) {
      return (
        tool.title.toLowerCase().includes(q) ||
        tool.slug.toLowerCase().includes(q) ||
        tool.categoryName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  if (sort === 'az') {
    matched = [...matched].sort((a, b) => a.title.localeCompare(b.title));
  } else if (sort === 'za') {
    matched = [...matched].sort((a, b) => b.title.localeCompare(a.title));
  }

  const totalPages = Math.max(1, Math.ceil(matched.length / PAGE_SIZE));
  const rawPage = parseInt(sp.page || '1', 10);
  const currentPage = !Number.isNaN(rawPage) && rawPage >= 1 ? Math.min(rawPage, totalPages) : 1;

  const ssrSlice = matched
    .slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
    .map((t) => ({
      id: t.id,
      slug: t.slug,
      title: t.title,
      category: t.category,
      categoryName: t.categoryName,
    }));

  const dirJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: `Complete A–Z Tools Directory (${TOTAL_TOOLS_LABEL} Tools) — ${SITE_BRAND_FULL}`,
        url: `${SITE_URL}/directory`,
        isPartOf: { '@id': SITE_WEBSITE_ID },
        publisher: { '@id': SITE_ORG_ID },
        numberOfItems: TOOLS_REGISTRY.length,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'A–Z Directory', item: `${SITE_URL}/directory` },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(dirJsonLd) }}
      />
      <DirectoryExplorer
        key={`${currentPage}-${letter}-${category}-${q}-${sort}`}
        initialTools={ssrSlice}
        ssrTotalMatched={matched.length}
        ssrPage={currentPage}
        ssrTotalPages={totalPages}
        initialLetter={letter === 'ALL' ? 'All' : letter}
        initialCategory={category}
        initialQuery={sp.q || ''}
        initialSort={sort}
      />
    </>
  );
}
