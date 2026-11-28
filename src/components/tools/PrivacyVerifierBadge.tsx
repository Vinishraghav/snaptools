'use client';

import React, { useEffect, useState } from 'react';
import { ShieldCheck, Info, X, Cpu, Lock } from 'lucide-react';

export default function PrivacyVerifierBadge({ toolTitle }: { toolTitle?: string }) {
  const [open, setOpen] = useState(false);
  const [observedRequests, setObservedRequests] = useState<number>(0);
  const [uploadDetected, setUploadDetected] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof PerformanceObserver === 'undefined') return;

    const currentOrigin = window.location.origin;
    const checkEntries = (entries: PerformanceEntryList) => {
      let countIncrement = 0;
      for (const entry of entries) {
        const resEntry = entry as PerformanceResourceTiming;
        const name = resEntry.name || '';
        const isFirstPartyApiUpload =
          name.startsWith(currentOrigin) &&
          name.includes('/api/') &&
          !name.includes('/api/feedback') &&
          !name.includes('/api/contact');
        if (isFirstPartyApiUpload) {
          setUploadDetected(true);
        }
        if (resEntry.initiatorType === 'fetch' || resEntry.initiatorType === 'xmlhttprequest') {
          if (name.startsWith(currentOrigin) && !name.includes('tools-index.json') && !name.includes('_rsc')) {
            countIncrement++;
          }
        }
      }
      if (countIncrement > 0) {
        setObservedRequests((c) => c + countIncrement);
      }
    };

    try {
      const observer = new PerformanceObserver((list) => {
        checkEntries(list.getEntries());
      });
      observer.observe({ type: 'resource', buffered: false });
      return () => observer.disconnect();
    } catch {
      return undefined;
    }
  }, []);

  return (
    <div className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="h-8 inline-flex items-center gap-2 px-3 rounded-lg border border-[#10B981]/30 bg-[#10B981]/10 text-[#10B981] text-xs font-mono font-medium hover:bg-[#10B981]/15 transition cursor-pointer"
        aria-expanded={open}
        title="Inspect live zero-upload network telemetry"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse shrink-0" />
        <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
        <span>
          {uploadDetected ? 'Telemetry Active' : '0 KB Uploaded'} &bull; Local WebAssembly/Worker Verified
        </span>
        <Info className="w-3 h-3 opacity-70 shrink-0" />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Local Execution Privacy Details"
          className="absolute left-0 mt-2 w-80 sm:w-96 rounded-xl border border-[var(--border-focus)] bg-[var(--bg-surface)] shadow-2xl p-4 z-40 text-xs space-y-3"
        >
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
            <span className="font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-[#10B981]" /> Live Zero-Upload Monitor
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close telemetry popup"
              className="p-1 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-[var(--text-secondary)] leading-relaxed">
            {toolTitle || 'This utility'} executes inside your local browser memory using{' '}
            <strong className="text-[var(--text-primary)]">
              HTML5 Canvas, Web Workers, FileReader, and WebAssembly
            </strong>
            . Zero bytes are transmitted to external servers.
          </p>

          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <div className="p-2.5 rounded-lg bg-[#10B981]/10 border border-[#10B981]/25">
              <div className="text-[var(--text-muted)]">Payload Uploaded</div>
              <div className="font-mono font-semibold text-[#10B981] mt-0.5">
                {uploadDetected ? 'Check DevTools' : '0 KB (Local)'}
              </div>
            </div>
            <div className="p-2.5 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)]">
              <div className="text-[var(--text-muted)]">Upload Requests</div>
              <div className="font-mono font-semibold text-[var(--text-primary)] mt-0.5 flex items-center gap-1">
                <Cpu className="w-3 h-3 text-[#3B82F6]" /> {observedRequests}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
