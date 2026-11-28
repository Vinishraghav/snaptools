import type { Metadata } from 'next';
import HomeClient from '@/components/home/HomeClient';
import {
  SITE_URL,
  SITE_BRAND_FULL,
  SITE_ORG_ID,
  SITE_WEBSITE_ID,
  SITE_OG_IMAGE,
} from '@/lib/siteConfig';
import { TOTAL_TOOLS_LABEL } from '@/data/catalogMeta';
import { getHreflangAlternates } from '@/lib/i18n';

export const metadata: Metadata = {
  title: {
    absolute: `${SITE_BRAND_FULL} — Every PDF, Image & Dev Utility. Zero Uploads.`,
  },
  description: `Every PDF, Image & Dev Utility. Zero Uploads. Instant Speed. Official ${SITE_BRAND_FULL} offline PWA featuring ${TOTAL_TOOLS_LABEL} browser tools for PDF editing, smart image compression, global passport photos, finance & dev workflows.`,
  alternates: {
    canonical: SITE_URL,
    languages: getHreflangAlternates('/'),
  },
  openGraph: {
    title: `${SITE_BRAND_FULL} — Every PDF, Image & Dev Utility. Zero Uploads.`,
    description: `100% browser-side offline PWA at snaptool.me with ${TOTAL_TOOLS_LABEL} instant PDF, image, passport photo, finance & dev utilities.`,
    url: SITE_URL,
    siteName: SITE_BRAND_FULL,
    type: 'website',
    images: [{ url: `${SITE_OG_IMAGE}?v=3`, width: 512, height: 512, alt: SITE_BRAND_FULL }],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE_BRAND_FULL} — Every PDF, Image & Dev Utility. Zero Uploads.`,
    description: `Privacy-first offline PWA at snaptool.me — ${TOTAL_TOOLS_LABEL} client-side utilities with zero server uploads.`,
    images: [`${SITE_OG_IMAGE}?v=3`],
  },
};

export default function HomePage() {
  const homeSchema = {
    '@context': 'https://schema.org',
    '@type': ['WebApplication', 'SoftwareApplication'],
    name: SITE_BRAND_FULL,
    alternateName: ['SnapTools', 'snaptool.me'],
    url: SITE_URL,
    isPartOf: { '@id': SITE_WEBSITE_ID },
    publisher: { '@id': SITE_ORG_ID },
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any',
    browserRequirements: 'Modern HTML5 Browser; installable offline PWA',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    description: `Official ${SITE_BRAND_FULL} PWA platform offering ${TOTAL_TOOLS_LABEL} client-side PDF, image, global passport photo, unit converter, finance & tax, and developer utilities running strictly in browser RAM.`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeSchema) }}
      />
      <HomeClient />
    </>
  );
}
