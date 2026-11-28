import React from 'react';
import type { Metadata } from 'next';
import SignatureStudio from '@/components/studios/SignatureStudio';
import { SITE_URL, SITE_BRAND_FULL, SITE_OG_IMAGE, SITE_ORG_ID } from '@/lib/siteConfig';

export const metadata: Metadata = {
  title: 'Free Digital Signature Pad & PDF Signer Studio',
  description: `Draw or type digital signatures on ${SITE_BRAND_FULL}, export UPSC/TNPSC/SSC/PAN portal JPG sizes, or stamp directly onto any PDF locally.`,
  alternates: { canonical: `${SITE_URL}/studio/signature` },
  openGraph: {
    title: `Free Signature Pad & PDF Signer | ${SITE_BRAND_FULL}`,
    description: 'Sign PDF documents and export transparent or exam portal signatures offline on snaptool.me.',
    url: `${SITE_URL}/studio/signature`,
    siteName: SITE_BRAND_FULL,
    type: 'website',
    images: [{ url: SITE_OG_IMAGE, width: 512, height: 512, alt: SITE_BRAND_FULL }],
  },
  twitter: {
    card: 'summary_large_image',
    title: `Free Signature Pad & PDF Signer | ${SITE_BRAND_FULL}`,
    description: 'Sign PDF documents & export exam portal signatures offline at snaptool.me.',
    images: [SITE_OG_IMAGE],
  },
};

export default function SignatureStudioPage() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': ['WebApplication', 'SoftwareApplication'],
    name: `Digital Signature Pad & PDF Signer — ${SITE_BRAND_FULL}`,
    url: `${SITE_URL}/studio/signature`,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any',
    publisher: { '@id': SITE_ORG_ID },
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <SignatureStudio />
    </>
  );
}
