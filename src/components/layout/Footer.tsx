'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { TOTAL_TOOLS_LABEL } from '@/data/catalogMeta';
import { Shield, Zap, Lock, PlusCircle, X, Send, CheckCircle2 } from 'lucide-react';
import Logo from '@/components/brand/Logo';

export default function Footer() {
  const [requestOpen, setRequestOpen] = useState(false);
  const [toolName, setToolName] = useState('');
  const [details, setDetails] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!toolName.trim()) return;
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          toolName: `Missing Tool Request: ${toolName.trim()}`,
          toolSlug: 'request-missing-tool',
          experience: 'idea',
          message: details.trim() || `Requested new client-side utility: ${toolName.trim()}`,
          senderEmail: userEmail.trim() || undefined,
          pageUrl: typeof window !== 'undefined' ? window.location.href : '',
        }),
      });
      const result = (await response.json().catch(() => null)) as
        | { success?: boolean; message?: string }
        | null;

      if (!response.ok || result?.success !== true) {
        setErrorMsg(result?.message || 'Unable to submit request right now. Please try again.');
        return;
      }

      setSubmitted(true);
    } catch {
      setErrorMsg('Network error while submitting request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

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

      {/* Focused Footer Links (Zero Redundant Category Duplication) + Request Missing Tool */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-5 space-y-3">
            <Logo showTagline={true} />
            <p className="text-[11px] text-[var(--text-muted)] max-w-sm leading-relaxed">
              Privacy-first client-side web platform processing PDFs, images, financial projections, and code locally inside your browser RAM without server uploads.
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setRequestOpen(true);
              }}
              className="h-8 px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-focus)] text-[var(--text-primary)] text-xs font-medium inline-flex items-center gap-1.5 transition cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5 text-[#3B82F6]" />
              <span>Request a Missing Tool</span>
            </button>
          </div>

          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-6 text-[11px]">
            <div className="space-y-2">
              <div className="font-mono uppercase tracking-wider text-[10px] text-[var(--text-muted)]">
                Workspaces
              </div>
              <div className="flex flex-col gap-1.5">
                <Link href="/tools/pdf-compressor-target-kb" prefetch={false} className="hover:text-[var(--text-primary)] transition">
                  PDF Workbench
                </Link>
                <Link href="/tools/image-compressor-lossy-lossless" prefetch={false} className="hover:text-[var(--text-primary)] transition">
                  Smart Image Studio
                </Link>
                <Link href="/tools/global-passport-photo-studio" prefetch={false} className="hover:text-[var(--text-primary)] transition">
                  Global ID &amp; Passport
                </Link>
                <Link href="/tools/csv-to-json-converter" prefetch={false} className="hover:text-[var(--text-primary)] transition">
                  Dev &amp; Data Suite
                </Link>
                <Link href="/global" prefetch={false} className="hover:text-[var(--text-primary)] transition">
                  195 Countries Directory
                </Link>
                <Link href="/directory" prefetch={false} className="hover:text-[var(--text-primary)] transition">
                  A&ndash;Z Complete Index
                </Link>
              </div>
            </div>

            <div className="space-y-2">
              <div className="font-mono uppercase tracking-wider text-[10px] text-[var(--text-muted)]">
                Document Studios
              </div>
              <div className="flex flex-col gap-1.5">
                <Link href="/studio/invoice" prefetch={false} className="hover:text-[var(--text-primary)] transition">
                  Global Invoice Studio
                </Link>
                <Link href="/studio/signature" prefetch={false} className="hover:text-[var(--text-primary)] transition">
                  Signature &amp; PDF Signer
                </Link>
                <Link href="/studio/resume" prefetch={false} className="hover:text-[var(--text-primary)] transition">
                  ATS Resume Builder
                </Link>
                <Link href="/arcade" prefetch={false} className="text-[#F59E0B] hover:underline transition">
                  SnapTools Mini-Arcade
                </Link>
              </div>
            </div>

            <div className="space-y-2">
              <div className="font-mono uppercase tracking-wider text-[10px] text-[var(--text-muted)]">
                Trust &amp; Governance
              </div>
              <div className="flex flex-col gap-1.5">
                <Link href="/about" prefetch={false} className="hover:text-[var(--text-primary)] transition">
                  About &amp; Architecture
                </Link>
                <Link href="/privacy-policy" prefetch={false} className="hover:text-[var(--text-primary)] transition">
                  Privacy Policy
                </Link>
                <Link href="/terms" prefetch={false} className="hover:text-[var(--text-primary)] transition">
                  Terms of Service
                </Link>
                <Link href="/contact" prefetch={false} className="hover:text-[var(--text-primary)] transition">
                  Contact Support
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-5 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[var(--text-muted)]">
          <span>SnapTools (snaptool.me) &bull; Offline Client-Side PWA</span>
          <span>Zero File Uploads &bull; Runs in Local Browser RAM</span>
        </div>
      </div>

      {/* Lightweight Request a Missing Tool Modal */}
      {requestOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Request a Missing Tool"
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setRequestOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-xl border border-[var(--border-focus)] bg-[var(--bg-surface)] p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                <PlusCircle className="w-4 h-4 text-[#3B82F6]" />
                <span>Request a Missing Tool</span>
              </div>
              <button
                type="button"
                onClick={() => setRequestOpen(false)}
                aria-label="Close tool request modal"
                className="w-8 h-8 flex items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {submitted ? (
              <div className="py-6 text-center space-y-3">
                <div className="w-10 h-10 rounded-full bg-[#10B981]/10 border border-[#10B981]/30 text-[#10B981] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div className="text-sm font-semibold text-[var(--text-primary)]">
                  Tool Request Received
                </div>
                <p className="text-xs text-[var(--text-secondary)]">
                  Thanks! Our engineers review missing tool submissions daily and prioritize zero-upload utilities requested by users.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setToolName('');
                    setDetails('');
                    setSubmitted(false);
                    setRequestOpen(false);
                  }}
                  className="h-8 px-4 rounded-lg bg-[#3B82F6] text-white text-xs font-medium cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleRequestSubmit} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-medium text-[var(--text-secondary)] mb-1">
                    Tool Name or Conversion Needed *
                  </label>
                  <input
                    type="text"
                    required
                    value={toolName}
                    onChange={(e) => setToolName(e.target.value)}
                    placeholder="e.g., HEIC to PNG Batch Converter, SVG Optimizer"
                    className="w-full px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] text-xs focus:outline-hidden focus:border-[var(--border-focus)]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[var(--text-secondary)] mb-1">
                    Expected Input / Output or Presets (Optional)
                  </label>
                  <textarea
                    rows={3}
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    placeholder="Describe dimensions, target KB limits, or formulas needed..."
                    className="w-full px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] text-xs focus:outline-hidden focus:border-[var(--border-focus)]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[var(--text-secondary)] mb-1">
                    Your Email (Optional, for release notification)
                  </label>
                  <input
                    type="email"
                    value={userEmail}
                    onChange={(e) => setUserEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] text-xs focus:outline-hidden focus:border-[var(--border-focus)]"
                  />
                </div>
                {errorMsg && (
                  <div
                    role="alert"
                    className="p-2.5 rounded-lg bg-[#F43F5E]/10 border border-[#F43F5E]/30 text-[11px] text-[#F43F5E]"
                  >
                    {errorMsg}
                  </div>
                )}
                <div className="flex items-center justify-between gap-2 pt-1">
                  <Link
                    href="/contact"
                    onClick={() => setRequestOpen(false)}
                    className="text-[11px] text-[#3B82F6] hover:underline"
                  >
                    Open Full Support Page &rarr;
                  </Link>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="h-8 px-4 rounded-lg bg-[#3B82F6] hover:bg-[#2563EB] disabled:opacity-50 text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{submitting ? 'Sending...' : 'Submit Request'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </footer>
  );
}
