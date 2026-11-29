'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Star } from 'lucide-react';

export interface BentoWorkspacePreset {
  label: string;
  href: string;
}

export interface BentoWorkspaceCardProps {
  id: string;
  slug: string;
  title: string;
  badge: string;
  accentHex: string;
  icon: React.ReactNode;
  description: string;
  presets: BentoWorkspacePreset[];
  isPinned: boolean;
  onTogglePin: (slug: string) => void;
}

export default function SpotlightBentoCard({
  slug,
  title,
  badge,
  accentHex,
  icon,
  description,
  presets,
  isPinned,
  onTogglePin,
}: BentoWorkspaceCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
    el.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      className="spotlight-card rounded-xl p-5 flex flex-col justify-between gap-4 overflow-hidden group"
    >
      <div className="relative z-10 space-y-3">
        {/* Top Semantic Indicator + Pin Button */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="w-8 h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] flex items-center justify-center shrink-0"
              style={{ color: accentHex }}
            >
              {icon}
            </span>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-[var(--text-secondary)] truncate">
              <span
                className="w-1.5 h-1.5 rounded-full shrink-0"
                style={{ backgroundColor: accentHex }}
              />
              {badge}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onTogglePin(slug)}
            aria-label={isPinned ? `Unpin ${title}` : `Pin ${title}`}
            title={isPinned ? 'Unpin workspace' : 'Pin workspace'}
            className={`w-8 h-8 flex items-center justify-center rounded-lg border transition cursor-pointer shrink-0 ${
              isPinned
                ? 'border-[#F59E0B]/40 bg-[#F59E0B]/10 text-[#F59E0B]'
                : 'border-transparent text-[var(--text-muted)] hover:border-[var(--border-subtle)] hover:text-[#F59E0B]'
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${isPinned ? 'fill-[#F59E0B]' : ''}`} />
          </button>
        </div>

        {/* Title & Tight 1-Line Copy */}
        <Link href={`/tools/${slug}`} prefetch={false} className="block group/link">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-[var(--text-primary)] group-hover/link:text-[#3B82F6] transition-colors truncate">
              {title}
            </h3>
            <ArrowUpRight className="w-3.5 h-3.5 text-[var(--text-muted)] group-hover/link:text-[#3B82F6] shrink-0 transition-colors" />
          </div>
          <p className="text-xs text-[var(--text-secondary)] mt-1 line-clamp-1 leading-relaxed">
            {description}
          </p>
        </Link>
      </div>

      {/* 3 Quick-Preset Hairline Pills */}
      <div className="relative z-10 flex flex-wrap gap-1.5 pt-2 border-t border-[var(--border-subtle)]">
        {presets.slice(0, 3).map((preset) => (
          <Link
            key={preset.href + preset.label}
            href={preset.href}
            prefetch={false}
            className="px-2.5 py-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--border-focus)] hover:bg-[var(--bg-surface-hover)] text-[11px] font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition"
          >
            {preset.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
