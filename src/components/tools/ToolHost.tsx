'use client';

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { ToolDef } from '@/data/toolsRegistry';
import { Star, Share2, Check, Terminal, Workflow, X } from 'lucide-react';
import PrivacyVerifierBadge from './PrivacyVerifierBadge';
import { useWorkflowStore } from '@/lib/workflowStore';
import {
  usePinnedSlugs,
  togglePinnedSlug,
  recordRecentSlug,
} from '@/lib/workspacePrefs';

const EngineLoader = () => (
  <div className="p-10 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-center text-xs font-mono text-[var(--text-muted)] animate-pulse">
    Initializing local browser engine (0 KB server upload)...
  </div>
);

const PdfEngine = dynamic(() => import('@/components/engines/PdfEngine'), { loading: EngineLoader });
const ImageEngine = dynamic(() => import('@/components/engines/ImageEngine'), { loading: EngineLoader });
const TextEngine = dynamic(() => import('@/components/engines/TextEngine'), { loading: EngineLoader });
const DeveloperEngine = dynamic(() => import('@/components/engines/DeveloperEngine'), { loading: EngineLoader });
const DataEngine = dynamic(() => import('@/components/engines/DataEngine'), { loading: EngineLoader });
const CalculatorEngine = dynamic(() => import('@/components/engines/CalculatorEngine'), { loading: EngineLoader });
const ConverterEngine = dynamic(() => import('@/components/engines/ConverterEngine'), { loading: EngineLoader });
const MediaEngine = dynamic(() => import('@/components/engines/MediaEngine'), { loading: EngineLoader });
const GeneratorEngine = dynamic(() => import('@/components/engines/GeneratorEngine'), { loading: EngineLoader });

function getWorkspaceDotColor(engine: string, slug: string): string {
  if (engine === 'pdf') return '#F43F5E';
  if (slug.includes('passport')) return '#F59E0B';
  if (engine === 'image' || engine === 'media') return '#0EA5E9';
  if (engine === 'developer' || engine === 'data' || engine === 'generator') return '#8B5CF6';
  if (engine === 'calculator') return '#10B981';
  return '#6366F1';
}

export default function ToolHost({ tool }: { tool: ToolDef }) {
  const pinnedSlugs = usePinnedSlugs();
  const isPinned = pinnedSlugs.includes(tool.slug);
  const [shared, setShared] = useState(false);
  const { payload, clearWorkflowPayload } = useWorkflowStore();
  const dotColor = getWorkspaceDotColor(tool.engine, tool.slug);

  useEffect(() => {
    recordRecentSlug(tool.slug);
  }, [tool.slug]);

  const handlePin = () => {
    togglePinnedSlug(tool.slug);
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `${tool.title} — SnapTools (snaptool.me)`,
          text: tool.description,
          url: shareUrl,
        });
        setShared(true);
        setTimeout(() => setShared(false), 2000);
        return;
      } catch {
        // Fallback to clipboard when share dialog cancelled or unsupported
      }
    }
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(shareUrl);
      setShared(true);
      setTimeout(() => setShared(false), 2000);
    }
  };

  const renderEngine = () => {
    const isIndianLandMatrixSlug =
      /(?:^|-)(cent|cents|ground|grounds|bigha|guntha|kanal|marla|katha|ankanam|ankadam)(?:-|$)|land-area/i.test(
        tool.slug
      );
    if (isIndianLandMatrixSlug) {
      return <ConverterEngine key={tool.slug} tool={tool} />;
    }
    switch (tool.engine) {
      case 'pdf':
        return <PdfEngine key={tool.slug} tool={tool} />;
      case 'image':
        return <ImageEngine key={tool.slug} tool={tool} />;
      case 'text':
        return <TextEngine key={tool.slug} tool={tool} />;
      case 'developer':
        return <DeveloperEngine key={tool.slug} tool={tool} />;
      case 'data':
        return <DataEngine key={tool.slug} tool={tool} />;
      case 'calculator':
        return <CalculatorEngine key={tool.slug} tool={tool} />;
      case 'converter':
        return <ConverterEngine key={tool.slug} tool={tool} />;
      case 'media':
        return <MediaEngine key={tool.slug} tool={tool} />;
      case 'generator':
        return <GeneratorEngine key={tool.slug} tool={tool} />;
      default:
        return <TextEngine key={tool.slug} tool={tool} />;
    }
  };

  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-4">
      {/* Precision Workspace Shell Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-[var(--border-subtle)]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="h-8 inline-flex items-center gap-2 px-2.5 rounded-lg text-xs font-medium bg-[var(--bg-canvas)] text-[var(--text-primary)] border border-[var(--border-subtle)]">
            <span
              className="w-1.5 h-1.5 rounded-full shrink-0"
              style={{ backgroundColor: dotColor }}
            />
            <Terminal className="w-3.5 h-3.5 text-[var(--text-muted)]" />
            <span>Client-Side Engine</span>
          </span>
          <PrivacyVerifierBadge toolTitle={tool.title} />
          <span className="text-[11px] text-[var(--text-muted)] font-mono px-1.5">
            ID #{tool.id}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handlePin}
            className={`h-8 px-3 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition cursor-pointer ${
              isPinned
                ? 'bg-[#F59E0B]/10 border-[#F59E0B]/40 text-[#F59E0B]'
                : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-focus)] hover:text-[var(--text-primary)]'
            }`}
            title={isPinned ? 'Unpin from workspace dock' : 'Pin to workspace dock'}
          >
            <Star className={`w-3.5 h-3.5 ${isPinned ? 'fill-[#F59E0B] text-[#F59E0B]' : ''}`} />
            <span>{isPinned ? 'Pinned' : 'Pin'}</span>
          </button>
          <button
            type="button"
            onClick={handleShare}
            className="h-8 px-3 rounded-lg border bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-focus)] hover:text-[var(--text-primary)] text-xs font-medium flex items-center gap-1.5 transition cursor-pointer"
            title="Share or copy tool link"
          >
            {shared ? <Check className="w-3.5 h-3.5 text-[#10B981]" /> : <Share2 className="w-3.5 h-3.5" />}
            <span>{shared ? 'Link Copied' : 'Share Tool'}</span>
          </button>
        </div>
      </div>

      {/* Active In-Memory File Bus Banner */}
      {payload && (payload.files.length > 0 || payload.textPayload) && (
        <div className="px-3.5 py-2.5 rounded-lg border border-[#3B82F6]/30 bg-[#3B82F6]/10 flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-[var(--text-primary)] font-medium min-w-0">
            <Workflow className="w-4 h-4 shrink-0 text-[#3B82F6]" />
            <span className="truncate">
              Piped from <span className="font-mono text-[#3B82F6]">{payload.sourceToolSlug}</span>:{' '}
              <span className="font-mono text-[var(--text-secondary)]">
                {payload.files.length > 0
                  ? `${payload.files.length} file${payload.files.length > 1 ? 's' : ''} (${payload.files.map((f) => f.name).join(', ')})`
                  : 'Text / JSON payload loaded'}
              </span>
            </span>
          </div>
          <button
            type="button"
            onClick={clearWorkflowPayload}
            aria-label="Clear piped workflow payload"
            className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Lazy-Loaded Local Engine */}
      {renderEngine()}
    </div>
  );
}
