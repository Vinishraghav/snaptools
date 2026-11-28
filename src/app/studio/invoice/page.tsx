import React from 'react';
import type { Metadata } from 'next';
import InvoiceStudio from '@/components/studios/InvoiceStudio';
import { SITE_URL, SITE_BRAND_FULL, SITE_OG_IMAGE, SITE_ORG_ID } from '@/lib/siteConfig';

export const metadata: Metadata = {
  title: 'Free GST & Business Invoice PDF Maker Studio',
  description: `Create professional A4 PDF invoices on ${SITE_BRAND_FULL} with CGST/SGST tax breakdown, custom logo upload, and 100% client-side PDF export.`,
  alternates: { canonical: `${SITE_URL}/studio/invoice` },
  openGraph: {
    title: `Free GST Invoice PDF Studio | ${SITE_BRAND_FULL}`,
    description: 'Generate downloadable A4 GST and business invoices without uploads on snaptool.me.',
    url: `${SITE_URL}/studio/invoice`,
    siteName: SITE_BRAND_FULL,
    type: 'website',
    images: [{ url: SITE_OG_IMAGE, width: 512, height: 512, alt: SITE_BRAND_FULL }],
  },
  twitter: {
    card: 'summary_large_image',
    title: `Free GST Invoice PDF Studio | ${SITE_BRAND_FULL}`,
    description: 'Offline A4 CGST/SGST invoice PDF generator at snaptool.me.',
    images: [SITE_OG_IMAGE],
  },
};

export default function InvoiceStudioPage() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': ['WebApplication', 'SoftwareApplication'],
    name: `GST Invoice PDF Maker Studio — ${SITE_BRAND_FULL}`,
    url: `${SITE_URL}/studio/invoice`,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Any',
    publisher: { '@id': SITE_ORG_ID },
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <InvoiceStudio />
    </>
  );
}
