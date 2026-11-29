'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Workflow, Cpu, CheckCircle2 } from 'lucide-react';

export type WorkflowBarMode = 'image' | 'passport' | 'pdf' | 'pdf-split' | 'data';

export interface WorkflowActionItem {
  label: string;
  target: string;
}

const CHAIN_PRESETS: Record<WorkflowBarMode, WorkflowActionItem[]> = {
  image: [
    { label: 'Convert to WebP', target: 'jpg-png-to-webp-converter' },
    { label: 'Resize Pixels', target: 'image-resizer-pixels' },
    { label: 'Add Watermark', target: 'image-text-watermark-tool' },
    { label: 'Create PDF from Image', target: 'images-to-pdf-converter' },
    { label: 'Strip EXIF Data', target: 'exif-gps-camera-remover' },
  ],
  passport: [
    { label: 'Compress to 20KB', target: 'compress-image-to-20kb' },
    { label: 'Compress to 50KB', target: 'compress-image-to-50kb' },
    { label: 'Arrange on A4 Print Sheet', target: 'indian-passport-size-photo-maker-a4-sheet' },
    { label: 'Create PDF from Image', target: 'images-to-pdf-converter' },
  ],
  pdf: [
    { label: 'Compress PDF (Target KB)', target: 'pdf-compressor-target-kb' },
    { label: 'Add Password', target: 'pdf-password-protector' },
    { label: 'Add Page Numbers', target: 'pdf-page-numbering-tool' },
    { label: 'Convert Pages to JPG', target: 'pdf-to-jpg-converter' },
    { label: 'Sign PDF', target: '/studio/signature' },
  ],
  'pdf-split': [
    { label: 'Convert Pages to JPG', target: 'pdf-to-jpg-converter' },
    { label: 'Extract Plain Text', target: 'pdf-to-plain-text-extractor' },
    { label: 'Compress PDF (Target KB)', target: 'pdf-compressor-target-kb' },
    { label: 'Sign PDF', target: '/studio/signature' },
  ],
  data: [
    { label: 'Format & Validate JSON', target: 'json-formatter-validator' },
    { label: 'Generate TypeScript Interfaces', target: 'json-to-typescript-interface' },
    { label: 'Minify Payload', target: 'json-minifier' },
  ],
};

export default function WorkflowChainBar({
  currentSlug,
  mode,
  onPipe,
  disabled = false,
}: {
  currentSlug: string;
  mode: WorkflowBarMode;
  onPipe: (targetSlugOrPath: string) => void;
  disabled?: boolean;
}) {
  const actions = CHAIN_PRESETS[mode].filter((a) => a.target !== currentSlug);
  if (actions.length === 0) return null;

  return (
    <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
          <Workflow className="w-3.5 h-3.5 shrink-0 text-[#3B82F6]" />
          <span>Chain Next Tool in Browser RAM</span>
        </div>
        <div className="inline-flex items-center gap-1.5 text-[10px] font-mono px-2 py-0.5 rounded border border-[#10B981]/30 bg-[#10B981]/10 text-[#10B981]">
          <Cpu className="w-3 h-3" /> In-Memory File Bus &bull; 0 KB Sent
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--text-secondary)]">
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-[#10B981]/25 bg-[#10B981]/10 text-[#10B981] font-mono">
          <CheckCircle2 className="w-3 h-3" /> Ready in RAM
        </span>
        <ArrowRight className="w-3 h-3 text-[var(--text-muted)]" />
        <span>Pipe local output directly into:</span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {actions.map((action) => {
          const href = action.target.startsWith('/') ? action.target : `/tools/${action.target}`;
          return (
            <div
              key={action.target}
              className="inline-flex items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-focus)] transition"
            >
              <button
                type="button"
                disabled={disabled}
                onClick={() => onPipe(action.target)}
                className="h-8 px-3 hover:bg-[var(--bg-surface-hover)] text-xs font-medium text-[var(--text-primary)] flex items-center gap-1.5 transition cursor-pointer disabled:opacity-40 rounded-lg"
              >
                <span>{action.label}</span>
                <ArrowRight className="w-3 h-3 shrink-0 text-[#3B82F6]" />
              </button>
              <Link
                href={href}
                prefetch={false}
                aria-label={`Open ${action.label} page`}
                title={`Open ${action.label}`}
                className="sr-only"
              >
                {action.label}
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
