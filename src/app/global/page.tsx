import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import WorldCountriesExplorer from '@/components/global/WorldCountriesExplorer';
import AdSlot from '@/components/ads/AdSlot';
import { WORLD_COUNTRIES } from '@/data/worldCountries';
import { SITE_URL, SITE_BRAND_FULL, SITE_OG_IMAGE, SITE_WEBSITE_ID } from '@/lib/siteConfig';
import { Globe, ArrowRight, ShieldCheck } from 'lucide-react';

export const metadata: Metadata = {
  title: `Global Support Across All ${WORLD_COUNTRIES.length} Countries — Passport Sizes, VAT/Tax & Currencies`,
  description: `Official SnapTools (snaptool.me) worldwide standards directory across all ${WORLD_COUNTRIES.length} countries: official passport photo specs, local VAT/GST/sales tax rates, currency formats, time zones, and voltage guides running 100% client-side.`,
  alternates: {
    canonical: `${SITE_URL}/global`,
  },
  openGraph: {
    title: `All ${WORLD_COUNTRIES.length} Countries Directory | ${SITE_BRAND_FULL}`,
    description: `Browse passport photo specs, local VAT/tax slabs, time zones, and zero-upload browser tools for every country in the world.`,
    url: `${SITE_URL}/global`,
    siteName: SITE_BRAND_FULL,
    type: 'website',
    images: [{ url: SITE_OG_IMAGE, width: 512, height: 512, alt: `Global Tools Directory — ${SITE_BRAND_FULL}` }],
  },
};

export default function GlobalCountriesPage() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `SnapTools Worldwide Utility Matrix (${WORLD_COUNTRIES.length} Countries)`,
    url: `${SITE_URL}/global`,
    isPartOf: { '@id': SITE_WEBSITE_ID },
    about: WORLD_COUNTRIES.map((c) => ({
      '@type': 'Country',
      name: c.name,
      identifier: c.iso,
    })),
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      <header className="space-y-3 border-b border-[var(--border-subtle)] pb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[11px] font-mono text-[var(--text-secondary)]">
          <Globe className="w-3.5 h-3.5 text-[#3B82F6]" />
          <span>{WORLD_COUNTRIES.length} Sovereign Countries</span>
          <span>&bull;</span>
          <span className="text-[#10B981]">0 KB Server Uploads</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-semibold text-[var(--text-primary)] tracking-[-0.025em]">
          Global Standards &amp; Utilities for All {WORLD_COUNTRIES.length} Countries
        </h1>

        <p className="text-sm sm:text-base text-[var(--text-secondary)] max-w-3xl leading-relaxed">
          SnapTools (<span className="font-mono">snaptool.me</span>) serves users across every country worldwide right inside browser RAM. Look up local passport photo sizes, VAT/GST/sales tax rates, currency codes, UTC offsets, and power plug voltages, then launch pre-configured offline tools in one click.
        </p>

        <div className="flex flex-wrap gap-2 pt-2 text-xs font-mono">
          <Link
            href="/tools/global-passport-photo-studio"
            prefetch={false}
            className="h-9 px-3.5 rounded-lg bg-[#3B82F6] hover:bg-[#2563EB] text-white inline-flex items-center gap-1.5 font-sans font-medium transition"
          >
            Open Global Passport Studio <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            href="/tools/global-vat-sales-tax-calculator"
            prefetch={false}
            className="h-9 px-3.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-focus)] text-[var(--text-primary)] inline-flex items-center gap-1.5 font-sans font-medium transition"
          >
            VAT &amp; Sales Tax Matrix <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <span className="h-9 px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[#10B981] inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" /> Multi-Language: EN / ES / DE / FR / PT / AR
          </span>
        </div>
      </header>

      <AdSlot slotId="global-top-banner" format="horizontal" />

      <WorldCountriesExplorer />
    </div>
  );
}
