'use client';

import React from 'react';
import Link from 'next/link';
import { TOTAL_TOOLS_LABEL } from '@/data/catalogMeta';

interface LogoProps {
  className?: string;
  showTagline?: boolean;
  showPwaPill?: boolean;
}

export default function Logo({
  className = '',
  showTagline = false,
  showPwaPill = false,
}: LogoProps) {
  return (
    <Link href="/" className={`inline-flex items-center gap-2.5 group shrink-0 ${className}`}>
      {/* Minimalist Geometric Vector Mark */}
      <div className="relative w-7 h-7 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] group-hover:border-[var(--border-focus)] flex items-center justify-center p-1.5 transition-colors">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
          aria-hidden="true"
        >
          <path
            d="M5 8.5C5 6.84315 6.34315 5.5 8 5.5H16.5C18.1569 5.5 19.5 6.84315 19.5 8.5V10.5C19.5 12.1569 18.1569 13.5 16.5 13.5H10.5"
            stroke="currentColor"
            className="text-[var(--text-primary)]"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <path
            d="M19 15.5C19 17.1569 17.6569 18.5 16 18.5H7.5C5.84315 18.5 4.5 17.1569 4.5 15.5V13.5C4.5 11.8431 5.84315 10.5 7.5 10.5H13.5"
            stroke="#3B82F6"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <circle cx="12" cy="12" r="1.4" fill="#10B981" />
        </svg>
      </div>

      {/* Wordmark & Optional Subtitle / Pill */}
      <div className="flex flex-col">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-[15px] tracking-[-0.025em] text-[var(--text-primary)]">
            SnapTools
          </span>
          {showPwaPill && (
            <span className="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[10px] font-mono tracking-tight text-[var(--text-secondary)]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
              OFFLINE PWA
            </span>
          )}
        </div>
        {showTagline && (
          <span className="text-[11px] text-[var(--text-muted)] font-mono">
            {TOTAL_TOOLS_LABEL} Local Client Utilities
          </span>
        )}
      </div>
    </Link>
  );
}
