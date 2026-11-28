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
    <div className="p-4 sm:p-5 rounded-2xl border border-blue-200/90 dark:border-blue-900/60 bg-gradient-to-r from-blue-50/80 via-indigo-50/60 to-violet-50/70 dark:from-blue-950/35 dark:via-indigo-950/25 dark:to-neutral-950 space-y-3">
      {/* Visual RAM Pipeline Indicator */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-extrabold text-blue-900 dark:text-blue-200">
          <Workflow className="w-4 h-4 shrink-0 text-blue-600 dark:text-blue-400" />
          <span>Chain Next Tool in Browser RAM &mdash; Zero Re-Upload</span>
        </div>
        <div className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold px-2.5 py-1 rounded-full bg-white/80 dark:bg-neutral-900/80 border border-blue-200/70 dark:border-blue-800 text-emerald-700 dark:text-emerald-300">
          <Cpu className="w-3 h-3" /> In-Memory File Bus &bull; 0 KB Sent
        </div>
      </div>

      {/* Pipeline Step Visualizer */}
      <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-neutral-600 dark:text-neutral-400">
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-100/80 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
          <CheckCircle2 className="w-3 h-3" /> Local Output Ready
        </span>
        <ArrowRight className="w-3.5 h-3.5 text-blue-500" />
        <span className="text-neutral-700 dark:text-neutral-300">
          Click any next step below to auto-load your file immediately:
        </span>
      </div>

      {/* Pipe Action Buttons + Crawlable Fallback Anchors */}
      <div className="flex flex-wrap gap-2">
        {actions.map((action) => {
          const href = action.target.startsWith('/') ? action.target : `/tools/${action.target}`;
          return (
            <div key={action.target} className="inline-flex items-center rounded-xl overflow-hidden shadow-xs border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900">
              <button
                type="button"
                disabled={disabled}
                onClick={() => onPipe(action.target)}
                className="min-h-[44px] px-3.5 py-2 hover:bg-blue-50 dark:hover:bg-blue-950/50 hover:text-blue-600 dark:hover:text-blue-400 text-xs font-semibold text-neutral-800 dark:text-neutral-200 flex items-center gap-1.5 transition cursor-pointer disabled:opacity-40"
              >
                <span>{action.label}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0 text-blue-500" />
              </button>
              <Link
                href={href}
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
