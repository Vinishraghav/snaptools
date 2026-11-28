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
      {/* Precision Interlocking Geometric Brandmark */}
      <div className="relative w-7 h-7 rounded-lg bg-[#09090B] border border-[#383842] group-hover:border-[var(--border-focus)] flex items-center justify-center transition-colors overflow-hidden shrink-0">
        <svg
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
          aria-hidden="true"
        >
          <path
            d="M6.7 10.2A3.3 3.3 0 0 1 10.0 6.9H22.0A3.3 3.3 0 0 1 25.3 10.2V10.6A3.3 3.3 0 0 1 22.0 13.9H13.2"
            stroke="#FAFAFA"
            strokeWidth="2.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M25.3 21.8A3.3 3.3 0 0 1 22.0 25.1H10.0A3.3 3.3 0 0 1 6.7 21.8V21.4A3.3 3.3 0 0 1 10.0 18.1H18.8"
            stroke="#3B82F6"
            strokeWidth="2.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="16" cy="16" r="1.9" fill="#10B981" />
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
