import React from 'react';
import { Metadata } from 'next';
import { ShieldCheck, Lock, Cookie } from 'lucide-react';
import Link from 'next/link';
import { SITE_URL, SITE_BRAND_FULL, SITE_OG_IMAGE } from '@/lib/siteConfig';
import { TOTAL_TOOLS_LABEL } from '@/data/catalogMeta';

export const metadata: Metadata = {
  title: `Privacy Policy — ${SITE_BRAND_FULL}`,
  description: `Official ${SITE_BRAND_FULL} Privacy Policy explaining our 100% client-side WebAssembly/browser-RAM architecture, zero file uploads, AdSense cookie disclosure, GDPR & CCPA compliance.`,
  alternates: {
    canonical: `${SITE_URL}/privacy-policy`,
  },
  openGraph: {
    title: `Privacy Policy | ${SITE_BRAND_FULL}`,
    description: `Strict zero-server-upload privacy architecture at snaptool.me.`,
    url: `${SITE_URL}/privacy-policy`,
    siteName: SITE_BRAND_FULL,
    type: 'website',
    images: [{ url: SITE_OG_IMAGE, width: 512, height: 512, alt: SITE_BRAND_FULL }],
  },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8 text-[var(--text-secondary)]">
      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono bg-[#10B981]/10 text-[#10B981] border border-[#10B981]/30">
          <ShieldCheck className="w-3.5 h-3.5" /> 100% Client-Side Privacy Guarantee
        </div>
        <h1 className="text-3xl sm:text-4xl font-semibold text-[var(--text-primary)] tracking-[-0.025em]">
          Privacy Policy
        </h1>
        <p className="text-xs font-mono text-[var(--text-muted)]">
          Effective Date: November 2026 | Aligned with Google AdSense Policies, GDPR &amp; CCPA
        </p>
      </div>

      <div className="p-5 sm:p-6 rounded-xl bg-[#10B981]/10 border border-[#10B981]/30 flex items-start gap-3.5">
        <Lock className="w-5 h-5 text-[#10B981] mt-0.5 shrink-0" />
        <div className="text-xs leading-relaxed text-[var(--text-primary)]">
          <strong className="block text-sm font-semibold mb-1">
            Zero-Server-Upload Architecture Commitment
          </strong>
          SnapTools (snaptool.me) operates with zero file storage databases. Every PDF, image, audio track, invoice, or code snippet processed across our {TOTAL_TOOLS_LABEL} utilities runs inside your device&apos;s local browser memory (RAM) via HTML5 Canvas, Web Workers, and WebAssembly. Zero uploaded documents leave your computer or reach our servers.
        </div>
      </div>

      <div className="space-y-7 text-xs leading-relaxed text-[var(--text-secondary)]">
        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            1. Information We Do Not Collect
          </h2>
          <p>Because SnapTools requires no accounts, logins, or backend storage buckets, we never collect:</p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Personal documents, PDFs, passport photos, signatures, spreadsheets, or source code.</li>
            <li>Financial or tax calculator figures entered into local tools.</li>
            <li>Passwords, UUIDs, hashes, or cryptographic tokens generated locally via WebCrypto.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            2. Local Browser Storage &amp; Service Worker Cache
          </h2>
          <p>
            SnapTools uses <code className="text-[var(--text-primary)]">localStorage</code> and the browser Service Worker strictly for client-side preferences and offline availability:
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Storing your Pinned Tools (up to 12), Last 5 Recently Used tools, Region preset choice, and Light/Dark theme selection.</li>
            <li>Caching static HTML/CSS/JS bundles and Web Workers locally so tools remain usable offline.</li>
            <li>Recording your Cookie Consent choice.</li>
          </ul>
        </section>

        <section className="space-y-3 p-5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
            <Cookie className="w-4 h-4 text-[#F59E0B]" />
            <h3>3. Google AdSense &amp; Third-Party Cookies Disclosure</h3>
          </div>
          <p>
            SnapTools uses Google AdSense to display non-intrusive ads and fund free access to all {TOTAL_TOOLS_LABEL} tools:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong className="text-[var(--text-primary)]">Google AdSense &amp; DoubleClick Cookies:</strong> Google and third-party vendors may use cookies to serve ads based on prior visits to snaptool.me or other websites.
            </li>
            <li>
              <strong className="text-[var(--text-primary)]">Ad Personalization Controls:</strong> Opt out anytime via{' '}
              <a
                href="https://www.google.com/settings/ads"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#3B82F6] hover:underline font-medium"
              >
                Google Ads Settings
              </a>
              ,{' '}
              <a
                href="https://www.aboutads.info/choices/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#3B82F6] hover:underline font-medium"
              >
                aboutads.info
              </a>
              , or the{' '}
              <a
                href="https://www.networkadvertising.org/choices/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#3B82F6] hover:underline font-medium"
              >
                Network Advertising Initiative
              </a>
              .
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            4. GDPR, UK GDPR &amp; CCPA / CPRA Rights
          </h2>
          <p>Under GDPR and CCPA / CPRA regulations:</p>
          <ul className="list-disc pl-5 space-y-1">
            <li>We do not sell, rent, or broker user data to third parties.</li>
            <li>No user files or session histories exist on our servers to delete or export.</li>
            <li>You may decline optional cookies using the consent control or clear browser storage at any time.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            5. Contact &amp; Compliance Inquiries
          </h2>
          <p>
            Questions about privacy, AdSense disclosures, or data handling? Reach our maintainers directly via the{' '}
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
