'use client';

import React, { useState, useSyncExternalStore } from 'react';
import { Download, Sparkles, X, CheckCircle2 } from 'lucide-react';
import { usePwaInstallStatus, triggerPwaInstall } from '@/lib/pwaInstall';

const DISMISS_KEY = 'snaptools_pwa_banner_dismissed';
const DISMISS_EVENT = 'snaptools-pwa-banner-dismiss';

function subscribeDismiss(cb: () => void) {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener(DISMISS_EVENT, cb);
  window.addEventListener('storage', cb);
  return () => {
    window.removeEventListener(DISMISS_EVENT, cb);
    window.removeEventListener('storage', cb);
  };
}

function getDismissedSnapshot(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    return localStorage.getItem(DISMISS_KEY) === '1';
  } catch {
    return true;
  }
}

export default function PwaInstallBanner() {
  const { canPrompt, isInstalled } = usePwaInstallStatus();
  const dismissed = useSyncExternalStore(subscribeDismiss, getDismissedSnapshot, () => true);
  const [tipOpen, setTipOpen] = useState(false);

  if (isInstalled || dismissed) return null;

  const handleInstall = async () => {
    const res = await triggerPwaInstall();
    if (res === 'manual') {
      setTipOpen((prev) => !prev);
    }
  };

  const handleDismiss = () => {
    try {
      localStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // ignore storage failures
    }
    window.dispatchEvent(new Event(DISMISS_EVENT));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="p-3.5 sm:px-5 rounded-xl border border-[#3B82F6]/30 bg-[var(--bg-surface)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          <span className="w-8 h-8 rounded-lg bg-[#3B82F6]/10 border border-[#3B82F6]/25 text-[#3B82F6] flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-[var(--text-primary)] flex flex-wrap items-center gap-2">
              <span>Install SnapTools Offline PWA</span>
              <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#10B981]/10 text-[#10B981] border border-[#10B981]/25">
                Works Without Internet
              </span>
            </div>
            <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
              {tipOpen
                ? 'In Chrome or Edge click the Install icon in the address bar; on iOS Safari tap Share -> Add to Home Screen.'
                : canPrompt
                  ? 'One-click install onto Desktop, Android, or iOS for instant offline PDF, image & tax utilities.'
                  : 'Cache core workers locally so calculators, converters & PDF tools work offline anywhere.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
          <button
            type="button"
            onClick={handleInstall}
            className="h-8 px-3 rounded-lg bg-[#3B82F6] hover:bg-[#2563EB] text-white text-xs font-medium inline-flex items-center gap-1.5 transition cursor-pointer"
          >
            {tipOpen ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" /> Guide Shown
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" /> Install App
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Dismiss offline app install banner"
            className="w-8 h-8 flex items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer transition"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
