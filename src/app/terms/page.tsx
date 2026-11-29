import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { SITE_URL, SITE_BRAND_FULL, SITE_OG_IMAGE } from '@/lib/siteConfig';
import { TOTAL_TOOLS_LABEL } from '@/data/catalogMeta';

export const metadata: Metadata = {
  title: `Terms of Service — ${SITE_BRAND_FULL}`,
  description: `Official Terms of Service, free usage license, client-side processing disclosure, and disclaimers for ${SITE_BRAND_FULL}.`,
  alternates: {
    canonical: `${SITE_URL}/terms`,
  },
  openGraph: {
    title: `Terms of Service | ${SITE_BRAND_FULL}`,
    description: `Acceptable usage policy and free client-side license for snaptool.me.`,
    url: `${SITE_URL}/terms`,
    siteName: SITE_BRAND_FULL,
    type: 'website',
    images: [{ url: SITE_OG_IMAGE, width: 512, height: 512, alt: SITE_BRAND_FULL }],
  },
};

export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8 text-[var(--text-secondary)]">
      <div className="space-y-2.5">
        <h1 className="text-3xl sm:text-4xl font-semibold text-[var(--text-primary)] tracking-[-0.025em]">
          Terms of Service
        </h1>
        <p className="text-xs font-mono text-[var(--text-muted)]">Last updated: November 2026</p>
      </div>

      <div className="space-y-6 text-xs leading-relaxed text-[var(--text-secondary)] p-6 sm:p-8 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">1. Acceptance of Terms</h2>
          <p>
            By accessing or using SnapTools (snaptool.me), you agree to comply with these Terms of Service and applicable laws. If you disagree with any part of these terms, please discontinue use of the platform.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">2. Free Personal &amp; Commercial License</h2>
          <p>
            You are granted permission to run all {TOTAL_TOOLS_LABEL} utilities on SnapTools free of charge for personal, academic, creative, and commercial tasks. Automated scraping or abusive infrastructure interference is prohibited.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">3. Local Client-Side Processing Acknowledgment</h2>
          <p>
            All file operations (PDF compression/merging, image conversion, audio/video helpers, signatures, and invoice rendering) execute exclusively in your browser memory via WebAssembly and native Web APIs. Keep local backups of original files—SnapTools cannot recover files once a browser tab is closed.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">4. Disclaimer of Warranties</h2>
          <p>
            Utilities, tax/finance estimators, unit conversions, and document exports are provided &ldquo;as is&rdquo; without warranties of any kind. Always verify tax, legal, accounting, medical, or engineering figures independently before filing official submissions.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">5. Limitation of Liability</h2>
          <p>
            SnapTools and its maintainers shall not be liable for indirect, incidental, or consequential damages resulting from use or inability to use tools hosted on snaptool.me.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">6. Contact &amp; Legal Inquiries</h2>
          <p>
            Questions regarding these Terms can be submitted through our{' '}
            <Link href="/contact" className="text-[#3B82F6] hover:underline font-medium">
              Contact Support Portal
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
