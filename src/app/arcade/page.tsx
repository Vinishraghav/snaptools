import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import ArcadeHub from '@/components/arcade/ArcadeHub';
import { SITE_URL, SITE_BRAND_FULL, SITE_OG_IMAGE, SITE_ORG_ID } from '@/lib/siteConfig';

export const metadata: Metadata = {
  title: 'SnapTools Arcade — 6 Free Client-Side Mini-Games',
  description: `Play Neon Snake, 2048, Typing Speed Blitz, Lightning Reflex Test, Emoji Memory Flip, and Unbeatable Tic-Tac-Toe AI directly in your browser on ${SITE_BRAND_FULL}.`,
  alternates: {
    canonical: `${SITE_URL}/arcade`,
  },
  openGraph: {
    title: `SnapTools Arcade — Free Browser Mini-Games | ${SITE_BRAND_FULL}`,
    description: 'Six zero-lag offline browser mini-games with retro Web Audio SFX on snaptool.me.',
    url: `${SITE_URL}/arcade`,
    siteName: SITE_BRAND_FULL,
    type: 'website',
    images: [{ url: SITE_OG_IMAGE, width: 512, height: 512, alt: SITE_BRAND_FULL }],
  },
  twitter: {
    card: 'summary_large_image',
    title: `SnapTools Arcade | ${SITE_BRAND_FULL}`,
    description: 'Play 6 free offline mini-games in browser memory at snaptool.me.',
    images: [SITE_OG_IMAGE],
  },
};

export default function ArcadePage() {
  const arcadeSchema = {
    '@context': 'https://schema.org',
    '@type': ['WebApplication', 'SoftwareApplication'],
    name: `SnapTools Arcade — ${SITE_BRAND_FULL}`,
    url: `${SITE_URL}/arcade`,
    applicationCategory: 'GameApplication',
    operatingSystem: 'Any',
    publisher: { '@id': SITE_ORG_ID },
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(arcadeSchema) }} />
      <Suspense
        fallback={
          <div className="max-w-7xl mx-auto px-4 py-16 text-center text-sm text-neutral-500">
            Loading SnapTools Arcade...
          </div>
        }
      >
        <ArcadeHub />
      </Suspense>
    </>
  );
}
