import React from 'react';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { SYNCED_CATEGORIES } from '@/data/catalogMeta';
import { getToolsByCategory } from '@/data/toolsRegistry';
import AdSlot from '@/components/ads/AdSlot';
import CategoryToolsGrid from '@/components/category/CategoryToolsGrid';
import { ChevronRight, Layers, BookOpen } from 'lucide-react';
import {
  SITE_URL,
  SITE_BRAND_FULL,
  SITE_ORG_ID,
  SITE_WEBSITE_ID,
  SITE_OG_IMAGE,
} from '@/lib/siteConfig';
import { getHreflangAlternates } from '@/lib/i18n';

const PAGE_SIZE = 120;

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<{ page?: string }>;
}

export const dynamic = 'force-dynamic';

function resolveCategorySlug(slug: string): string {
  return slug === 'global-finance-tax-calculators'
    ? 'indian-finance-tax-calculators'
    : slug;
}

export async function generateMetadata({
  params,
  searchParams,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const sp = searchParams ? await searchParams : {};
  const rawPage = parseInt(sp.page || '1', 10);
  const pageNum = !Number.isNaN(rawPage) && rawPage > 1 ? rawPage : 1;

  const resolvedSlug = resolveCategorySlug(slug);
  const category = SYNCED_CATEGORIES.find((c) => c.slug === resolvedSlug);
  if (!category) return {};

  const pageSuffix = pageNum > 1 ? ` (Page ${pageNum})` : '';
  const title = `${category.name}${pageSuffix} — ${category.count.toLocaleString()} Free Offline Tools`;
  const description = `${category.description} Browse ${category.count.toLocaleString()} browser-based utilities on ${SITE_BRAND_FULL} with zero uploads.`;
  const canonicalUrl =
    pageNum > 1
      ? `${SITE_URL}/category/${slug}?page=${pageNum}`
      : `${SITE_URL}/category/${slug}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
      languages: getHreflangAlternates(`/category/${slug}`),
    },
    openGraph: {
      title: `${title} | ${SITE_BRAND_FULL}`,
      description,
      url: canonicalUrl,
      siteName: SITE_BRAND_FULL,
      type: 'website',
      images: [{ url: SITE_OG_IMAGE, width: 512, height: 512, alt: `${category.name} — ${SITE_BRAND_FULL}` }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | ${SITE_BRAND_FULL}`,
      description,
      images: [SITE_OG_IMAGE],
    },
  };
}

export default async function CategoryPage({ params, searchParams }: CategoryPageProps) {
  const { slug } = await params;
  const sp = searchParams ? await searchParams : {};
  const resolvedSlug = resolveCategorySlug(slug);
  const category = SYNCED_CATEGORIES.find((c) => c.slug === resolvedSlug);

  if (!category) {
    notFound();
  }

  const allCategoryTools = getToolsByCategory(category.slug);
  const totalPages = Math.max(1, Math.ceil(allCategoryTools.length / PAGE_SIZE));
  const parsedPage = parseInt(sp.page || '1', 10);
  const currentPage =
    !Number.isNaN(parsedPage) && parsedPage >= 1
      ? Math.min(parsedPage, totalPages)
      : 1;

  const start = (currentPage - 1) * PAGE_SIZE;
  const pageTools = allCategoryTools.slice(start, start + PAGE_SIZE).map((t) => ({
    id: t.id,
    slug: t.slug,
    title: t.title,
    category: t.category,
    categoryName: t.categoryName,
  }));

  const categoryJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: `${category.name} — ${SITE_BRAND_FULL}`,
        url: `${SITE_URL}/category/${category.slug}`,
        description: category.description,
        isPartOf: { '@id': SITE_WEBSITE_ID },
        publisher: { '@id': SITE_ORG_ID },
        numberOfItems: category.count,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          {
            '@type': 'ListItem',
            position: 2,
            name: category.name,
            item: `${SITE_URL}/category/${category.slug}`,
          },
        ],
      },
    ],
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(categoryJsonLd) }}
      />

      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-neutral-500">
        <Link href="/" prefetch={false} className="hover:text-blue-600 transition">
          SnapTools Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href="/directory" prefetch={false} className="hover:text-blue-600 transition">
          Categories
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="font-semibold text-blue-600 dark:text-blue-400">{category.name}</span>
      </nav>

      {/* Category Hero */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-sm space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300">
          <Layers className="w-3.5 h-3.5" /> {SITE_BRAND_FULL} Category Hub
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-950 dark:text-white tracking-tight">
          {category.name}
          {currentPage > 1 ? ` — Page ${currentPage}` : ''}
        </h1>
        <p className="text-sm sm:text-base text-neutral-600 dark:text-neutral-400 max-w-3xl leading-relaxed">
          {category.description} Explore all {category.count.toLocaleString()} browser-based utilities on{' '}
          {SITE_BRAND_FULL} operating 100% locally with zero file uploads.
        </p>
      </div>

      {/* Top AdSlot */}
      <AdSlot slotId={`cat-top-${category.slug}`} format="horizontal" />

      {/* Crawlable Tools Grid & Server Pagination */}
      <CategoryToolsGrid
        categorySlug={category.slug}
        categoryName={category.name}
        initialTools={pageTools}
        totalCount={category.count}
        currentPage={currentPage}
        totalPages={totalPages}
      />

      {/* Related Category Hubs Strip (Crawlable Internal Links) */}
      <section className="pt-4 border-t border-neutral-200 dark:border-neutral-800 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-neutral-900 dark:text-white">
            Explore Other {SITE_BRAND_FULL} Hubs
          </h2>
          <Link
            href="/directory"
            prefetch={false}
            className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
          >
            <BookOpen className="w-3.5 h-3.5" /> Full A&ndash;Z Directory
          </Link>
        </div>
        <div className="flex flex-wrap gap-2">
          {SYNCED_CATEGORIES.filter((c) => c.slug !== category.slug).map((c) => (
            <Link
              key={c.slug}
              href={`/category/${c.slug}`}
              prefetch={false}
              className="px-3 py-1.5 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-blue-500 text-xs font-medium text-neutral-700 dark:text-neutral-300 transition"
            >
              {c.name} ({c.count})
            </Link>
          ))}
        </div>
      </section>

      {/* Bottom AdSlot */}
      <AdSlot slotId={`cat-bot-${category.slug}`} format="horizontal" />
    </div>
  );
}
