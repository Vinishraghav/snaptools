import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SYNCED_CATEGORIES } from '@/data/catalogMeta';
import { getToolsByCategory } from '@/data/toolsRegistry';
import CategoryToolsGrid from '@/components/category/CategoryToolsGrid';
import AdSlot from '@/components/ads/AdSlot';
import {
  isSupportedLocale,
  getLocaleDictionary,
  getHreflangAlternates,
} from '@/lib/i18n';
import {
  SITE_URL,
  SITE_BRAND_FULL,
  SITE_ORG_ID,
  SITE_WEBSITE_ID,
  SITE_OG_IMAGE,
} from '@/lib/siteConfig';
import { Layers, ChevronRight } from 'lucide-react';

export const dynamicParams = true;
export const revalidate = 86400;

export async function generateStaticParams() {
  return [];
}

interface Props {
  params: Promise<{ locale: string; slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isSupportedLocale(locale)) return {};
  const category = SYNCED_CATEGORIES.find((c) => c.slug === slug);
  if (!category) return {};
  const dict = getLocaleDictionary(locale);
  const url = `${SITE_URL}/${locale}/category/${category.slug}`;

  return {
    title: `${category.name} — ${dict.name} | ${SITE_BRAND_FULL}`,
    description: dict.descriptionTemplate(category.name, category.description),
    alternates: {
      canonical: url,
      languages: getHreflangAlternates(`/category/${category.slug}`),
    },
    openGraph: {
      title: `${category.name} (${dict.name}) | ${SITE_BRAND_FULL}`,
      description: category.description,
      url,
      siteName: SITE_BRAND_FULL,
      type: 'website',
      images: [{ url: SITE_OG_IMAGE, width: 512, height: 512, alt: category.name }],
    },
  };
}

export default async function LocalizedCategoryPage({ params }: Props) {
  const { locale, slug } = await params;
  if (!isSupportedLocale(locale)) notFound();
  const category = SYNCED_CATEGORIES.find((c) => c.slug === slug);
  if (!category) notFound();

  const dict = getLocaleDictionary(locale);
  const tools = getToolsByCategory(category.slug).slice(0, 120).map((t) => ({
    id: t.id,
    slug: t.slug,
    title: t.title,
    category: t.category,
    categoryName: t.categoryName,
  }));

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `${category.name} — ${dict.name}`,
    url: `${SITE_URL}/${locale}/category/${category.slug}`,
    inLanguage: locale,
    isPartOf: { '@id': SITE_WEBSITE_ID },
    publisher: { '@id': SITE_ORG_ID },
  };

  return (
    <div lang={locale} dir={dict.dir} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-neutral-500">
        <Link href={`/${locale}`} className="hover:text-blue-600 transition">
          {SITE_BRAND_FULL}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="font-semibold text-blue-600 dark:text-blue-400">{category.name}</span>
      </nav>

      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300">
          <Layers className="w-3.5 h-3.5" /> {dict.heroPill}
        </div>
        <h1 className="text-3xl font-extrabold text-neutral-950 dark:text-white">
          {category.name}
        </h1>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          {category.description}
        </p>
      </div>

      <AdSlot slotId={`loc-cat-${locale}-${category.slug}`} format="horizontal" />
      <CategoryToolsGrid
        categorySlug={category.slug}
        categoryName={category.name}
        initialTools={tools}
        totalCount={category.count}
      />
    </div>
  );
}
