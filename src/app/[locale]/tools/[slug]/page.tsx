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

export const dynamic = 'force-dynamic';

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
          <Link href={`/${locale}`} prefetch={false} className="hover:text-blue-600 transition">
            {SITE_BRAND_FULL}
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link href={`/${locale}/category/${tool.category}`} prefetch={false} className="hover:text-blue-600 transition">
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
              prefetch={false}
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
      <div className="space-y-2.5">
        <div className="inline-flex flex-wrap items-center gap-2 px-3 py-1 rounded-full text-[11px] font-mono bg-[#10B981]/10 text-[#10B981] border border-[#10B981]/30">
          <span>{dict.privacyBadge}</span>
          <span>&bull;</span>
          <span>#{tool.id}</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-semibold text-[var(--text-primary)] tracking-[-0.025em]">
          {tool.title}
        </h1>
        <p className="text-sm sm:text-base text-[var(--text-secondary)] max-w-3xl leading-relaxed">
          {dict.descriptionTemplate(tool.title, tool.description)}
        </p>
      </div>

      <AdSlot slotId={`loc-${locale}-top-${tool.id}`} format="horizontal" />

      <section aria-label="Tool Application">
        <ToolHost tool={tool} />
      </section>

      <article className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-subtle)] p-6 md:p-8 space-y-7">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-3">
            <h2 className="text-base font-semibold text-[var(--text-primary)] flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-[#10B981]" /> {dict.privacyBadge}
            </h2>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              {tool.seoTechnicalNote}
            </p>
          </div>
          <div className="space-y-3">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              {dict.howToHeading}
            </h2>
            <ol className="space-y-2 text-sm text-[var(--text-secondary)] list-decimal list-inside">
              {tool.howToUse.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </div>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-[var(--text-primary)] mb-4 flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-[#3B82F6]" /> {dict.faqHeading}
          </h2>
          <div className="divide-y divide-[var(--border-subtle)]">
            {tool.faqs.map((faq, idx) => (
              <div key={idx} className="py-3.5 space-y-1">
                <h3 className="text-sm font-medium text-[var(--text-primary)]">
                  {faq.question}
                </h3>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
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
              prefetch={false}
              className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-focus)] flex items-center gap-2 transition"
            >
              <ChevronLeft className="w-4 h-4 shrink-0 text-[var(--text-muted)]" />
              <span className="font-medium text-[var(--text-primary)] truncate">{prevTool.title}</span>
            </Link>
          ) : (
            <div />
          )}
          {nextTool && (
            <Link
              href={`/${locale}/tools/${nextTool.slug}`}
              prefetch={false}
              className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-focus)] flex items-center justify-end gap-2 transition"
            >
              <span className="font-medium text-[var(--text-primary)] truncate">{nextTool.title}</span>
              <ChevronRight className="w-4 h-4 shrink-0 text-[var(--text-muted)]" />
            </Link>
          )}
        </nav>
      )}

      {relatedTools.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            {dict.relatedHeading}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            {relatedTools.map((rt) => (
              <Link
                key={rt.slug}
                href={`/${locale}/tools/${rt.slug}`}
                prefetch={false}
                className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-focus)] text-[var(--text-primary)] hover:text-[#3B82F6] transition text-xs font-medium truncate"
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
