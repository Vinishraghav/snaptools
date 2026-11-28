import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  getToolBySlug,
  getRelatedTools,
  getAdjacentTools,
} from '@/data/toolsRegistry';
import ToolHost from '@/components/tools/ToolHost';
import AdSlot from '@/components/ads/AdSlot';
import FeedbackWidget from '@/components/feedback/FeedbackWidget';
import {
  SUPPORTED_LOCALES,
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
import { getSchemaApplicationCategory } from '@/lib/seoToolContent';
import { ChevronRight, ChevronLeft, HelpCircle, CheckCircle, Globe } from 'lucide-react';

export const dynamicParams = true;
export const revalidate = 86400;

export async function generateStaticParams() {
  return [];
}

interface LocalizedToolProps {
  params: Promise<{ locale: string; slug: string }>;
}

export async function generateMetadata({ params }: LocalizedToolProps): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isSupportedLocale(locale)) return {};
  const tool = getToolBySlug(slug);
  if (!tool) return {};
  const dict = getLocaleDictionary(locale);

  const seoTitle = `${tool.title} — ${dict.metaSuffix}`;
  const description = dict.descriptionTemplate(tool.title, tool.description);
  const url = `${SITE_URL}/${locale}/tools/${tool.slug}`;

  return {
    title: { absolute: seoTitle },
    description,
    alternates: {
      canonical: url,
      languages: getHreflangAlternates(`/tools/${tool.slug}`),
    },
    openGraph: {
      title: seoTitle,
      description,
      url,
      siteName: SITE_BRAND_FULL,
      locale,
      type: 'website',
      images: [{ url: SITE_OG_IMAGE, width: 512, height: 512, alt: seoTitle }],
    },
    twitter: {
      card: 'summary_large_image',
      title: seoTitle,
      description,
      images: [SITE_OG_IMAGE],
    },
  };
}

export default async function LocalizedToolPage({ params }: LocalizedToolProps) {
  const { locale, slug } = await params;
  if (!isSupportedLocale(locale)) notFound();
  const tool = getToolBySlug(slug);
  if (!tool) notFound();

  const dict = getLocaleDictionary(locale);
  const relatedTools = getRelatedTools(tool, 8);
  const { prevTool, nextTool } = getAdjacentTools(tool);
  const appCategory = getSchemaApplicationCategory(tool.category);
  const url = `${SITE_URL}/${locale}/tools/${tool.slug}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['WebApplication', 'SoftwareApplication'],
        '@id': `${url}#app`,
        name: `${tool.title} — ${SITE_BRAND_FULL}`,
        url,
        inLanguage: locale,
        description: tool.seoTechnicalNote || tool.description,
        applicationCategory: appCategory,
        operatingSystem: 'Any',
        browserRequirements: 'Modern HTML5 Browser; installable offline PWA',
        publisher: { '@id': SITE_ORG_ID },
        isPartOf: { '@id': SITE_WEBSITE_ID },
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: SITE_BRAND_FULL, item: `${SITE_URL}/${locale}` },
          { '@type': 'ListItem', position: 2, name: tool.categoryName, item: `${SITE_URL}/${locale}/category/${tool.category}` },
          { '@type': 'ListItem', position: 3, name: tool.title, item: url },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: tool.faqs.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: { '@type': 'Answer', text: f.answer },
        })),
      },
    ],
  };

  return (
    <div lang={locale} dir={dict.dir} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Breadcrumb + Language Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-neutral-500">
          <Link href={`/${locale}`} className="hover:text-blue-600 transition">
            {SITE_BRAND_FULL}
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link href={`/${locale}/category/${tool.category}`} className="hover:text-blue-600 transition">
            {tool.categoryName}
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="font-semibold text-neutral-800 dark:text-neutral-200 truncate max-w-xs">
            {tool.title}
          </span>
        </nav>

        <div className="flex flex-wrap items-center gap-1 text-[11px] font-mono">
          <Globe className="w-3.5 h-3.5 text-neutral-400 mr-1" />
          {SUPPORTED_LOCALES.map((loc) => (
            <Link
              key={loc}
              href={`/${loc}/tools/${tool.slug}`}
              className={`px-2 py-0.5 rounded font-bold uppercase ${
                loc === locale
                  ? 'bg-blue-600 text-white'
                  : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300'
              }`}
            >
              {loc}
            </Link>
          ))}
        </div>
      </div>

      {/* Tool Heading */}
      <div className="space-y-3">
        <div className="inline-flex flex-wrap items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60">
          <span>{dict.privacyBadge}</span>
          <span>&bull;</span>
          <span className="font-mono">#{tool.id}</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-950 dark:text-white tracking-tight">
          {tool.title}
        </h1>
        <p className="text-base text-neutral-600 dark:text-neutral-400 max-w-3xl leading-relaxed">
          {dict.descriptionTemplate(tool.title, tool.description)}
        </p>
      </div>

      <AdSlot slotId={`loc-${locale}-top-${tool.id}`} format="horizontal" />

      <section aria-label="Tool Application">
        <ToolHost tool={tool} />
      </section>

      <article className="bg-white dark:bg-neutral-900 rounded-3xl border border-neutral-200 dark:border-neutral-800 p-6 md:p-10 space-y-8 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-neutral-950 dark:text-white flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-emerald-500" /> {dict.privacyBadge}
            </h2>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
              {tool.seoTechnicalNote}
            </p>
          </div>
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-neutral-950 dark:text-white">
              {dict.howToHeading}
            </h2>
            <ol className="space-y-2 text-sm text-neutral-600 dark:text-neutral-400 list-decimal list-inside">
              {tool.howToUse.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </div>
        </div>

        <div>
          <h2 className="text-xl font-bold text-neutral-950 dark:text-white mb-4 flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-blue-600" /> {dict.faqHeading}
          </h2>
          <div className="divide-y divide-neutral-200 dark:divide-neutral-800">
            {tool.faqs.map((faq, idx) => (
              <div key={idx} className="py-4 space-y-1.5">
                <h3 className="text-sm font-semibold text-neutral-900 dark:text-white">
                  {faq.question}
                </h3>
                <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </div>
      </article>

      <FeedbackWidget toolName={tool.title} toolSlug={tool.slug} />

      {(prevTool || nextTool) && (
        <nav aria-label="Adjacent utilities" className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          {prevTool ? (
            <Link
              href={`/${locale}/tools/${prevTool.slug}`}
              className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 flex items-center gap-2"
            >
              <ChevronLeft className="w-4 h-4 shrink-0" />
              <span className="font-bold truncate">{prevTool.title}</span>
            </Link>
          ) : (
            <div />
          )}
          {nextTool && (
            <Link
              href={`/${locale}/tools/${nextTool.slug}`}
              className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 flex items-center justify-end gap-2"
            >
              <span className="font-bold truncate">{nextTool.title}</span>
              <ChevronRight className="w-4 h-4 shrink-0" />
            </Link>
          )}
        </nav>
      )}

      {relatedTools.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-neutral-900 dark:text-white">
            {dict.relatedHeading}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3.5">
            {relatedTools.map((rt) => (
              <Link
                key={rt.slug}
                href={`/${locale}/tools/${rt.slug}`}
                className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 hover:border-blue-500 transition text-xs font-bold"
              >
                {rt.title}
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
