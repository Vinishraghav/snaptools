import React from 'react';
import { Metadata } from 'next';
import { Zap, Lock, Coffee, Mail, Users, Cpu, ShieldCheck, Layers } from 'lucide-react';
import Link from 'next/link';
import {
  SITE_URL,
  SITE_BRAND_FULL,
  SITE_ORG_ID,
  SITE_OG_IMAGE,
} from '@/lib/siteConfig';
import { TOTAL_TOOLS_LABEL } from '@/data/catalogMeta';

export const metadata: Metadata = {
  title: `About ${SITE_BRAND_FULL} — 100% Client-Side Offline Browser PWA`,
  description: `Learn how ${SITE_BRAND_FULL} executes ${TOTAL_TOOLS_LABEL} PDF, image, finance, and dev tools purely inside browser memory via WebAssembly, Web Workers, and HTML5 Canvas with 0 KB uploaded.`,
  alternates: {
    canonical: `${SITE_URL}/about`,
  },
  openGraph: {
    title: `About ${SITE_BRAND_FULL}`,
    description: `${TOTAL_TOOLS_LABEL} zero-upload client-side browser micro-tools running offline at snaptool.me.`,
    url: `${SITE_URL}/about`,
    siteName: SITE_BRAND_FULL,
    type: 'website',
    images: [{ url: SITE_OG_IMAGE, width: 512, height: 512, alt: SITE_BRAND_FULL }],
  },
  twitter: {
    card: 'summary_large_image',
    title: `About ${SITE_BRAND_FULL}`,
    description: `${TOTAL_TOOLS_LABEL} privacy-first browser micro-tools at snaptool.me.`,
    images: [SITE_OG_IMAGE],
  },
};

export default function AboutPage() {
  const aboutSchema = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: `About ${SITE_BRAND_FULL}`,
    url: `${SITE_URL}/about`,
    mainEntity: { '@id': SITE_ORG_ID },
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10 text-[var(--text-secondary)]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutSchema) }}
      />

      {/* Introduction */}
      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono bg-[#10B981]/10 text-[#10B981] border border-[#10B981]/30">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>0 KB Uploaded &bull; Zero-Server Architecture</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-semibold text-[var(--text-primary)] tracking-[-0.025em] leading-tight">
          Why We Built <span className="text-[#3B82F6]">SnapTools</span>
        </h1>
        <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
          SnapTools (snaptool.me) was engineered to replace slow, ad-cluttered, server-upload utility sites with an enterprise-grade, privacy-first local web application.
        </p>
      </div>

      {/* Creator / Engineering Mission */}
      <div className="p-6 sm:p-8 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-4 leading-relaxed text-sm text-[var(--text-secondary)]">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#3B82F6]/10 border border-[#3B82F6]/30 text-[#3B82F6] flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <div className="font-semibold text-[var(--text-primary)] text-base">
              The SnapTools Engineering Collective
            </div>
            <div className="text-xs font-mono text-[var(--text-muted)]">
              Browser Systems &amp; Client-Side WebAssembly Architects
            </div>
          </div>
        </div>

        <p>
          Everyday tasks—compressing a PDF to an exact KB target, cropping an ID or visa photo, formatting JSON/CSV payloads, or generating an invoice—should never require uploading sensitive documents to third-party servers, creating accounts, or sitting in artificial queues.
        </p>
        <p>
          Modern browsers already ship a high-speed compute sandbox: WebAssembly, HTML5 Canvas, WebCrypto, Web Workers, and FileReader. Every single one of SnapTools&apos; <strong className="text-[var(--text-primary)]">{TOTAL_TOOLS_LABEL} utilities</strong> runs locally on your own CPU/GPU inside browser memory.
        </p>
      </div>

      {/* Explicit Technical Architecture Section for AdSense & Security Reviewers */}
      <section className="p-6 sm:p-8 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-5">
        <div className="flex items-center gap-2 text-base font-semibold text-[var(--text-primary)]">
          <Cpu className="w-4 h-4 text-[#3B82F6]" />
          <h2>WebAssembly &amp; Local Browser Memory Architecture</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs leading-relaxed">
          <div className="p-4 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] space-y-1.5">
            <div className="font-semibold text-[var(--text-primary)]">1. Zero Document Storage or Databases</div>
            <p className="text-[var(--text-secondary)]">
              Files opened in SnapTools are read into transient JavaScript <code className="text-[var(--text-primary)]">ArrayBuffer</code> / <code className="text-[var(--text-primary)]">Blob</code> objects inside browser RAM. Closing the tab immediately deallocates every processed byte.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] space-y-1.5">
            <div className="font-semibold text-[var(--text-primary)]">2. Lazy-Loaded Worker &amp; WASM Modules</div>
            <p className="text-[var(--text-secondary)]">
              Heavy libraries such as <code className="text-[var(--text-primary)]">pdf-lib</code>, PDF.js workers, Canvas compressors, and ZIP builders are dynamically code-split on demand and cached locally via our Service Worker for offline reliability.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] space-y-1.5">
            <div className="font-semibold text-[var(--text-primary)]">3. In-Memory Workflow Piping</div>
            <p className="text-[var(--text-secondary)]">
              Our client-side File Bus transfers processed <code className="text-[var(--text-primary)]">File</code> references directly between tools (for example, PDF to JPG &rarr; Image Compressor) in RAM with zero disk re-uploads.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] space-y-1.5">
            <div className="font-semibold text-[var(--text-primary)]">4. Client-Only Personalization</div>
            <p className="text-[var(--text-secondary)]">
              Pinned favorites, recently used history, theme preference (Obsidian Dark / Light), and regional presets rely strictly on local browser <code className="text-[var(--text-primary)]">localStorage</code>.
            </p>
          </div>
        </div>
      </section>

      {/* Core Principles */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="p-5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-2.5">
          <div className="w-9 h-9 rounded-lg bg-[#10B981]/10 border border-[#10B981]/25 text-[#10B981] flex items-center justify-center">
            <Lock className="w-4 h-4" />
          </div>
          <h3 className="font-semibold text-[var(--text-primary)] text-sm">Verifiable Privacy</h3>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            Inspect the live <code className="text-[#10B981]">0 KB Uploaded</code> monitor inside any tool or check your Network DevTools tab—zero user payloads leave your machine.
          </p>
        </div>

        <div className="p-5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-2.5">
          <div className="w-9 h-9 rounded-lg bg-[#3B82F6]/10 border border-[#3B82F6]/25 text-[#3B82F6] flex items-center justify-center">
            <Zap className="w-4 h-4" />
          </div>
          <h3 className="font-semibold text-[var(--text-primary)] text-sm">Sub-Second Speed</h3>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            Local execution removes network round-trips, upload bottlenecks, and remote server queues—tools run natively offline after first load.
          </p>
        </div>

        <div className="p-5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-2.5">
          <div className="w-9 h-9 rounded-lg bg-[#F59E0B]/10 border border-[#F59E0B]/25 text-[#F59E0B] flex items-center justify-center">
            <Coffee className="w-4 h-4" />
          </div>
          <h3 className="font-semibold text-[var(--text-primary)] text-sm">Sustainable &amp; Free</h3>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            Non-intrusive, layout-reserved Google AdSense placements keep all {TOTAL_TOOLS_LABEL} utilities 100% free worldwide with zero premium paywalls.
          </p>
        </div>
      </div>

      {/* Contact CTA */}
      <div className="p-7 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-[var(--text-primary)] flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#3B82F6]" /> Suggest a Utility or Report an Issue
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Need a new file converter, region tax bracket, or bug fix? Contact our engineering maintainers directly.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            href="/privacy-policy"
            className="h-9 px-3.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--border-focus)] text-xs font-medium text-[var(--text-primary)] inline-flex items-center"
          >
            Privacy Policy
          </Link>
          <Link
            href="/contact"
            className="h-9 px-4 rounded-lg bg-[#3B82F6] hover:bg-[#2563EB] text-white font-medium text-xs inline-flex items-center gap-2 transition"
          >
            <Mail className="w-3.5 h-3.5" /> Contact Team
          </Link>
        </div>
      </div>
    </div>
  );
}
