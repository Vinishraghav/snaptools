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
    absolute: `${SITE_BRAND_FULL} — ${TOTAL_TOOLS_LABEL} Free Offline & Private Browser Micro-Tools`,
  },
  description: `Official ${SITE_BRAND_FULL} Progressive Web App: ${TOTAL_TOOLS_LABEL} zero-upload client-side micro-tools for PDF compression, global passport & exam photo sizing, finance & tax planning across US/UK/EU/India, land converters, and dev utilities.`,
  alternates: {
    canonical: SITE_URL,
    languages: getHreflangAlternates('/'),
  },
  openGraph: {
    title: `${SITE_BRAND_FULL} — ${TOTAL_TOOLS_LABEL} Free Offline & Private Browser Micro-Tools`,
    description: `100% browser-side offline PWA at snaptool.me with ${TOTAL_TOOLS_LABEL} instant PDF, image, exam photo, land & finance utilities.`,
    url: SITE_URL,
    siteName: SITE_BRAND_FULL,
    type: 'website',
    images: [{ url: SITE_OG_IMAGE, width: 512, height: 512, alt: SITE_BRAND_FULL }],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE_BRAND_FULL} — ${TOTAL_TOOLS_LABEL} Free Offline & Private Browser Micro-Tools`,
    description: `Privacy-first offline PWA at snaptool.me — ${TOTAL_TOOLS_LABEL} client-side utilities with zero server uploads.`,
    images: [SITE_OG_IMAGE],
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
    description: `Official ${SITE_BRAND_FULL} PWA platform offering ${TOTAL_TOOLS_LABEL} client-side PDF, image, exam photo, Indian land measurement, FY 2026–27 financial, and developer micro-tools running strictly in browser RAM.`,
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
