import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import HomeClient from '@/components/home/HomeClient';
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

export const dynamicParams = false;

export async function generateStaticParams() {
  return SUPPORTED_LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isSupportedLocale(locale)) return {};
  const dict = getLocaleDictionary(locale);
  const title = `${SITE_BRAND_FULL} (${dict.name}) — ${dict.heroTitleStart} ${dict.heroTitleAccent}`;
  return {
    title: { absolute: title },
    description: dict.heroSubtitle,
    alternates: {
      canonical: `${SITE_URL}/${locale}`,
      languages: getHreflangAlternates('/'),
    },
    openGraph: {
      title,
      description: dict.heroSubtitle,
      url: `${SITE_URL}/${locale}`,
      siteName: SITE_BRAND_FULL,
      type: 'website',
      images: [{ url: SITE_OG_IMAGE, width: 512, height: 512, alt: SITE_BRAND_FULL }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: dict.heroSubtitle,
      images: [SITE_OG_IMAGE],
    },
  };
}

export default async function LocalizedHomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isSupportedLocale(locale)) notFound();
  const dict = getLocaleDictionary(locale);

  const schema = {
    '@context': 'https://schema.org',
    '@type': ['WebApplication', 'SoftwareApplication'],
    name: `${SITE_BRAND_FULL} — ${dict.name}`,
    url: `${SITE_URL}/${locale}`,
    inLanguage: locale,
    isPartOf: { '@id': SITE_WEBSITE_ID },
    publisher: { '@id': SITE_ORG_ID },
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    description: dict.heroSubtitle,
  };

  return (
    <div lang={locale} dir={dict.dir}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <div className="bg-amber-50/70 dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800 px-4 py-2.5 text-center text-xs">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <span className="font-bold text-neutral-800 dark:text-neutral-200">
            {dict.heroPill}
          </span>
          <nav aria-label="Languages" className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
            {SUPPORTED_LOCALES.map((loc) => (
              <Link
                key={loc}
                href={`/${loc}`}
                prefetch={false}
                className={`px-2 py-0.5 rounded-md font-bold uppercase ${
                  loc === locale
                    ? 'bg-blue-600 text-white'
                    : 'bg-white dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-700'
                }`}
              >
                {loc}
              </Link>
            ))}
          </nav>
        </div>
      </div>
      <HomeClient locale={locale} />
    </div>
  );
}
