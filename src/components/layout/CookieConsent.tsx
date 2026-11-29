'use client';

import React, { useSyncExternalStore } from 'react';
import Link from 'next/link';
import { ShieldCheck, X } from 'lucide-react';

const CONSENT_EVENT = 'snaptools-consent-update';

function subscribeConsent(cb: () => void) {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener(CONSENT_EVENT, cb);
  window.addEventListener('storage', cb);
  return () => {
    window.removeEventListener(CONSENT_EVENT, cb);
    window.removeEventListener('storage', cb);
  };
}

function getShowBanner(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return !localStorage.getItem('snaptools_cookie_consent');
  } catch {
    return false;
  }
}

export default function CookieConsent() {
  const showBanner = useSyncExternalStore(subscribeConsent, getShowBanner, () => false);

  const handleAccept = () => {
    localStorage.setItem('snaptools_cookie_consent', 'accepted');
    window.dispatchEvent(new Event(CONSENT_EVENT));
  };

  const handleDecline = () => {
    localStorage.setItem('snaptools_cookie_consent', 'declined');
    window.dispatchEvent(new Event(CONSENT_EVENT));
  };

  if (!showBanner) return null;

  return (
    <aside
      aria-label="Cookie consent banner"
      className="fixed bottom-4 left-4 right-4 md:left-auto md:right-5 md:max-w-sm z-50 p-4 rounded-xl bg-[var(--bg-surface)]/95 backdrop-blur-xl shadow-2xl border border-[var(--border-focus)] text-[var(--text-secondary)] transition-all"
    >
      <div className="flex items-start gap-2.5">
        <div className="w-7 h-7 rounded-lg bg-[#10B981]/10 border border-[#10B981]/25 text-[#10B981] flex items-center justify-center shrink-0">
          <ShieldCheck className="w-4 h-4" />
        </div>
        <div className="flex-1 text-xs leading-relaxed">
          <p className="font-semibold text-[var(--text-primary)] mb-0.5">
            Privacy &amp; Cookies
          </p>
          <p className="text-[11px] text-[var(--text-secondary)]">
            Files stay 100% in browser RAM. Local storage only preserves pins and preferences.{' '}
            <Link href="/privacy-policy" prefetch={false} className="text-[#3B82F6] hover:underline">
              Privacy Policy
            </Link>
          </p>
        </div>
        <button
          onClick={handleDecline}
          aria-label="Close cookie banner"
          className="text-[var(--text-muted)] hover:text-[var(--text-primary)] p-1 rounded cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="mt-3 flex items-center justify-end gap-2 text-[11px]">
        <button
          onClick={handleDecline}
          className="h-7 px-2.5 rounded-md border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] transition cursor-pointer"
        >
          Decline Optional
        </button>
        <button
          onClick={handleAccept}
          className="h-7 px-3 rounded-md bg-[#3B82F6] hover:bg-[#2563EB] text-white font-medium transition cursor-pointer"
        >
          Accept
        </button>
      </div>
    </aside>
  );
}
