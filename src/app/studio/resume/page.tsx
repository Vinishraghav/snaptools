import React from 'react';
import type { Metadata } from 'next';
import ResumeStudio from '@/components/studios/ResumeStudio';
import { SITE_URL, SITE_BRAND_FULL, SITE_OG_IMAGE, SITE_ORG_ID } from '@/lib/siteConfig';

export const metadata: Metadata = {
  title: 'Free ATS-Friendly Resume & CV PDF Builder Studio',
  description: `Build clean single-column ATS resumes on ${SITE_BRAND_FULL} with custom accent themes and instant 100% client-side PDF export.`,
  alternates: { canonical: `${SITE_URL}/studio/resume` },
  openGraph: {
    title: `Free ATS Resume PDF Builder | ${SITE_BRAND_FULL}`,
    description: 'Build and download crisp ATS-friendly PDF resumes 100% locally in browser on snaptool.me.',
    url: `${SITE_URL}/studio/resume`,
    siteName: SITE_BRAND_FULL,
    type: 'website',
    images: [{ url: SITE_OG_IMAGE, width: 512, height: 512, alt: SITE_BRAND_FULL }],
  },
  twitter: {
    card: 'summary_large_image',
    title: `Free ATS Resume PDF Builder | ${SITE_BRAND_FULL}`,
    description: 'Private offline ATS resume builder at snaptool.me.',
    images: [SITE_OG_IMAGE],
  },
};

export default function ResumeStudioPage() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': ['WebApplication', 'SoftwareApplication'],
    name: `ATS Resume PDF Builder — ${SITE_BRAND_FULL}`,
    url: `${SITE_URL}/studio/resume`,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Any',
    publisher: { '@id': SITE_ORG_ID },
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <ResumeStudio />
    </>
  );
}
