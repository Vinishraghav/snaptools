'use client';

import React from 'react';
import Link from 'next/link';
import { TOTAL_TOOLS_LABEL, SYNCED_CATEGORIES } from '@/data/catalogMeta';
import { Shield, Zap, Lock } from 'lucide-react';
import Logo from '@/components/brand/Logo';

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] text-xs">
      {/* Precision Highlights */}
      <div className="border-b border-[var(--border-subtle)] py-7">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg border border-[#10B981]/30 bg-[#10B981]/10 text-[#10B981] flex items-center justify-center shrink-0">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <div className="font-semibold text-[var(--text-primary)]">0 KB Server Uploads</div>
              <div className="text-[var(--text-muted)] text-[11px]">
                Every operation runs strictly in local browser memory.
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[#3B82F6] flex items-center justify-center shrink-0">
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <div className="font-semibold text-[var(--text-primary)]">Instant WASM &amp; Workers</div>
              <div className="text-[var(--text-muted)] text-[11px]">
                Zero queues, zero signups, zero per-file limits.
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] flex items-center justify-center shrink-0">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <div className="font-semibold text-[var(--text-primary)]">
                SnapTools (snaptool.me) &bull;{' '}
                <span className="font-mono">{TOTAL_TOOLS_LABEL}</span>
              </div>
              <div className="text-[var(--text-muted)] text-[11px]">
                Official PWA for PDF, Image, Passport, Finance &amp; Dev tools.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Compact Crawlable Category Index */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-x-6 gap-y-2.5">
          {SYNCED_CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              href={`/category/${cat.slug}`}
              className="flex items-center justify-between gap-2 py-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition text-xs"
            >
              <span className="truncate">{cat.name}</span>
              <span className="text-[10px] font-mono text-[var(--text-muted)] shrink-0">
                {cat.count}
              </span>
            </Link>
          ))}
        </div>

        {/* Bottom Legal & Utility Row */}
        <div className="mt-9 pt-6 border-t border-[var(--border-subtle)] flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <Logo showTagline={true} />

          <div className="flex flex-wrap items-center gap-5 text-[11px]">
            <Link href="/studio/invoice" className="hover:text-[var(--text-primary)] transition font-medium">
              Invoice Studio
            </Link>
            <Link href="/studio/signature" className="hover:text-[var(--text-primary)] transition font-medium">
              Signature Signer
            </Link>
            <Link href="/studio/resume" className="hover:text-[var(--text-primary)] transition font-medium">
              Resume Builder
            </Link>
            <Link href="/directory" className="hover:text-[var(--text-primary)] transition font-medium">
              A&ndash;Z Index
            </Link>
            <Link href="/arcade" className="text-[#F59E0B] hover:underline font-medium transition">
              Arcade
            </Link>
            <Link href="/about" className="hover:text-[var(--text-primary)] transition">
              About
            </Link>
            <Link href="/privacy-policy" className="hover:text-[var(--text-primary)] transition">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-[var(--text-primary)] transition">
              Terms
            </Link>
            <Link href="/contact" className="hover:text-[var(--text-primary)] transition">
              Contact
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
