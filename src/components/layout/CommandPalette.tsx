'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search,
  X,
  Clock,
  Star,
  Zap,
  Sun,
  Moon,
  Trash2,
  Download,
  FileText,
  ArrowUp,
  ArrowDown,
  CornerDownLeft,
} from 'lucide-react';
import { TOTAL_TOOLS_LABEL } from '@/data/catalogMeta';
import { SearchToolItem } from '@/data/clientCatalog';
import { getToolBenefitDescription } from '@/lib/toolDescriptions';
import { fuzzyScoreTool } from '@/lib/fuzzySearch';
import {
  usePinnedSlugs,
  useRecentSlugs,
  clearLocalWorkspaceCache,
} from '@/lib/workspacePrefs';
import { triggerPwaInstall } from '@/lib/pwaInstall';

type FilterTab = {
  id: string;
  label: string;
  categories?: string[];
};

const FILTER_TABS: FilterTab[] = [
  { id: 'all', label: 'All' },
  { id: 'pdf', label: 'PDF', categories: ['pdf-tools'] },
  { id: 'image', label: 'Image', categories: ['image-editing-optimization'] },
  {
    id: 'finance',
    label: 'Finance & Tax',
    categories: ['indian-finance-tax-calculators', 'business-ecommerce-accounting'],
  },
  {
    id: 'land',
    label: 'Units & Land',
    categories: ['construction-home-land-measurement', 'unit-measurement-converters'],
  },
  {
    id: 'dev',
    label: 'Dev & Data',
    categories: ['developer-code-formatters', 'data-csv-spreadsheet', 'cryptography-security-networking'],
  },
];

interface QuickAction {
  id: string;
  label: string;
  hint: string;
  keywords: string;
  kind: 'navigate' | 'theme' | 'cache' | 'install';
  href?: string;
}

const QUICK_ACTIONS: QuickAction[] = [
  {
    id: 'qa-gst-studio',
    label: 'Open Global Tax & VAT Invoice Studio',
    hint: 'Generate A4 PDFs with Sales Tax, VAT or GST splits',
    keywords: 'open gst vat invoice studio pdf billing',
    kind: 'navigate',
    href: '/studio/invoice',
  },
  {
    id: 'qa-sign-studio',
    label: 'Open Signature & PDF Signer',
    hint: 'Draw or type signatures and stamp local PDFs',
    keywords: 'open signature pad sign pdf',
    kind: 'navigate',
    href: '/studio/signature',
  },
  {
    id: 'qa-land-matrix',
    label: 'Open Universal Unit & Land Matrix',
    hint: 'Acres, Hectares, Sq Ft, Cent, Ground, Bigha converter',
    keywords: 'land area converter cent ground bigha acre hectare',
    kind: 'navigate',
    href: '/tools/indian-land-area-converter-cent-ground-guntha-bigha-kanal-marla',
  },
  {
    id: 'qa-theme',
    label: 'Toggle Dark / Light Theme',
    hint: 'Switch between Obsidian Dark and Swiss Paper Light',
    keywords: 'toggle dark light mode theme appearance',
    kind: 'theme',
  },
  {
    id: 'qa-cache',
    label: 'Clear Local Workspace Cache',
    hint: 'Reset pinned utilities and local history',
    keywords: 'clear local cache reset history storage',
    kind: 'cache',
  },
  {
    id: 'qa-install',
    label: 'Install Offline PWA',
    hint: 'Enable offline access across 25,694 tools',
    keywords: 'install offline app pwa desktop mobile',
    kind: 'install',
  },
];

export default function CommandPalette({
  open,
  onClose,
  catalog,
  isDark,
  onToggleTheme,
}: {
  open: boolean;
  onClose: () => void;
  catalog: SearchToolItem[];
  isDark: boolean;
  onToggleTheme: () => void;
}) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [tabIdx, setTabIdx] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const pinnedSlugs = usePinnedSlugs();
  const recentSlugs = useRecentSlugs();
  const activeTab = FILTER_TABS[tabIdx];

  useEffect(() => {
    if (open) {
      const id = setTimeout(() => {
        setStatusNotice(null);
        setActiveIndex(0);
        inputRef.current?.focus();
      }, 20);
      return () => clearTimeout(id);
    }
  }, [open]);

  const bySlug = useMemo(() => new Map(catalog.map((t) => [t.slug, t])), [catalog]);

  const matchingActions = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return QUICK_ACTIONS;
    return QUICK_ACTIONS.filter(
      (qa) =>
        qa.label.toLowerCase().includes(q) ||
        qa.keywords.toLowerCase().includes(q) ||
        qa.hint.toLowerCase().includes(q)
    );
  }, [query]);

  const toolHits = useMemo(() => {
    const q = query.trim();
    const pool = activeTab.categories
      ? catalog.filter((t) => activeTab.categories!.includes(t.category))
      : catalog;

    if (!q) {
      const prioritySlugs = [
        ...pinnedSlugs,
        ...recentSlugs,
        'pdf-compressor-target-kb',
        'image-compressor-lossy-lossless',
        'pdf-merge',
        'indian-passport-size-photo-maker-a4-sheet',
        'csv-to-json-converter',
        'compound-interest-calculator',
        'indian-land-area-converter-cent-ground-guntha-bigha-kanal-marla',
      ];
      const unique: SearchToolItem[] = [];
      const seen = new Set<string>();
      for (const s of prioritySlugs) {
        const t = bySlug.get(s);
        if (t && !seen.has(t.slug) && (!activeTab.categories || activeTab.categories.includes(t.category))) {
          seen.add(t.slug);
          unique.push(t);
        }
      }
      for (const t of pool) {
        if (unique.length >= 10) break;
        if (!seen.has(t.slug)) {
          seen.add(t.slug);
          unique.push(t);
        }
      }
      return unique.slice(0, 10);
    }

    const scored: Array<{ tool: SearchToolItem; score: number }> = [];
    for (const tool of pool) {
      const s = fuzzyScoreTool(q, tool);
      if (s > 0) scored.push({ tool, score: s });
    }
    scored.sort((a, b) => b.score - a.score || a.tool.id - b.tool.id);
    return scored.slice(0, 12).map((x) => x.tool);
  }, [query, catalog, activeTab, pinnedSlugs, recentSlugs, bySlug]);

  type PaletteRow =
    | { type: 'action'; action: QuickAction }
    | { type: 'tool'; tool: SearchToolItem };

  const rows: PaletteRow[] = useMemo(() => {
    const combined: PaletteRow[] = [];
    const actionsCap = query.trim() ? matchingActions.slice(0, 4) : matchingActions.slice(0, 3);
    for (const t of toolHits) combined.push({ type: 'tool', tool: t });
    for (const a of actionsCap) combined.push({ type: 'action', action: a });
    return combined;
  }, [toolHits, matchingActions, query]);

  const executeRow = async (row: PaletteRow | undefined) => {
    if (!row) return;
    if (row.type === 'tool') {
      onClose();
      setQuery('');
      router.push(`/tools/${row.tool.slug}`);
      return;
    }
    const qa = row.action;
    if (qa.kind === 'navigate' && qa.href) {
      onClose();
      setQuery('');
      router.push(qa.href);
    } else if (qa.kind === 'theme') {
      onToggleTheme();
      setStatusNotice(`Switched to ${isDark ? 'Swiss Paper Light' : 'Obsidian Dark'} Mode.`);
    } else if (qa.kind === 'cache') {
      clearLocalWorkspaceCache();
      setStatusNotice('Cleared pinned tools and recent history.');
    } else if (qa.kind === 'install') {
      const res = await triggerPwaInstall();
      setStatusNotice(
        res === 'installed'
          ? 'SnapTools installed for offline use.'
          : 'Use your browser menu to install offline PWA.'
      );
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((idx) => (rows.length > 0 ? (idx + 1) % rows.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((idx) => (rows.length > 0 ? (idx - 1 + rows.length) % rows.length : 0));
    } else if (e.key === 'Tab') {
      e.preventDefault();
      setTabIdx((i) => (i + 1) % FILTER_TABS.length);
      setActiveIndex(0);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const clamped = Math.min(activeIndex, Math.max(0, rows.length - 1));
      executeRow(rows[clamped]);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  useEffect(() => {
    const el = listRef.current?.querySelector(`[data-row-index="${activeIndex}"]`);
    if (el) {
      el.scrollIntoView({ block: 'nearest' });
    }
  }, [activeIndex]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Global Command Palette"
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-start justify-center p-3 sm:p-6 md:pt-16"
      onClick={onClose}
    >
      <div
        onKeyDown={handleKeyDown}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl bg-[var(--bg-surface)] rounded-xl border border-[var(--border-focus)] shadow-[0_24px_80px_-16px_rgba(0,0,0,0.75)] overflow-hidden"
      >
        {/* Raycast Command Input */}
        <div className="flex items-center px-4 py-3 border-b border-[var(--border-subtle)] gap-2.5">
          <Search className="w-4 h-4 text-[#3B82F6] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder={`Type a command or search ${TOTAL_TOOLS_LABEL} utilities (e.g. pdf 50kb, passport, json, vat)...`}
            className="w-full bg-transparent text-sm focus:outline-hidden text-[var(--text-primary)] placeholder-[var(--text-muted)]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search query"
              className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-1.5 py-0.5 text-[10px] rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-muted)] font-mono cursor-pointer"
          >
            ESC
          </button>
        </div>

        {/* Category Filter Tabs */}
        <div className="px-3 py-2 border-b border-[var(--border-subtle)] flex items-center gap-1 overflow-x-auto text-[11px]">
          {FILTER_TABS.map((tab, idx) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setTabIdx(idx);
                setActiveIndex(0);
              }}
              className={`px-2.5 py-1 rounded-md font-medium whitespace-nowrap cursor-pointer transition ${
                tabIdx === idx
                  ? 'bg-[#3B82F6] text-white'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {statusNotice && (
          <div className="px-4 py-2 bg-[#10B981]/10 text-[#10B981] text-xs font-mono border-b border-[#10B981]/20">
            {statusNotice}
          </div>
        )}

        {/* Unified Results & Quick Actions */}
        <div ref={listRef} className="max-h-96 overflow-y-auto p-1.5 space-y-0.5">
          {rows.length === 0 ? (
            <div className="py-10 text-center text-xs text-[var(--text-muted)]">
              No utilities matched &ldquo;{query}&rdquo;. Press Tab to switch category.
            </div>
          ) : (
            rows.map((row, idx) => {
              const isSelected = idx === Math.min(activeIndex, rows.length - 1);
              if (row.type === 'tool') {
                const tool = row.tool;
                const isPin = pinnedSlugs.includes(tool.slug);
                const isRecent = recentSlugs.includes(tool.slug);
                return (
                  <button
                    key={`t-${tool.slug}`}
                    data-row-index={idx}
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => executeRow(row)}
                    className={`w-full text-left px-3 py-2.5 rounded-lg flex items-center justify-between gap-3 cursor-pointer transition border ${
                      isSelected
                        ? 'bg-[var(--bg-surface-hover)] border-[var(--border-focus)]'
                        : 'border-transparent hover:bg-[var(--bg-surface-hover)]'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        {isPin && <Star className="w-3 h-3 fill-[#F59E0B] text-[#F59E0B] shrink-0" />}
                        {!isPin && isRecent && <Clock className="w-3 h-3 text-[#3B82F6] shrink-0" />}
                        <span className="text-xs font-medium text-[var(--text-primary)] truncate">
                          {tool.title}
                        </span>
                      </div>
                      <p className="text-[11px] text-[var(--text-muted)] line-clamp-1 mt-0.5">
                        {getToolBenefitDescription(tool.title, tool.slug, tool.category)}
                      </p>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] shrink-0">
                      {tool.categoryName}
                    </span>
                  </button>
                );
              }

              const qa = row.action;
              const Icon =
                qa.kind === 'theme'
                  ? isDark
                    ? Sun
                    : Moon
                  : qa.kind === 'cache'
                    ? Trash2
                    : qa.kind === 'install'
                      ? Download
                      : qa.id.includes('gst')
                        ? FileText
                        : Zap;
              return (
                <button
                  key={qa.id}
                  data-row-index={idx}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => executeRow(row)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg flex items-center justify-between gap-3 cursor-pointer transition border ${
                    isSelected
                      ? 'bg-[var(--bg-surface-hover)] border-[var(--border-focus)]'
                      : 'border-transparent hover:bg-[var(--bg-surface-hover)]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-6 h-6 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[#3B82F6] flex items-center justify-center shrink-0">
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-[var(--text-primary)] truncate">
                        {qa.label}
                      </div>
                      <div className="text-[11px] text-[var(--text-muted)] truncate">{qa.hint}</div>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded border border-[var(--border-subtle)] text-[var(--text-muted)] shrink-0">
                    Command
                  </span>
                </button>
              );
            })
          )}
        </div>

        {/* Keyboard Legend Footer */}
        <div className="px-4 py-2 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] flex flex-wrap items-center justify-between gap-2 text-[10px] text-[var(--text-muted)] font-mono">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <ArrowUp className="w-3 h-3" />
              <ArrowDown className="w-3 h-3" /> Navigate
            </span>
            <span className="inline-flex items-center gap-1">
              <CornerDownLeft className="w-3 h-3" /> Open
            </span>
            <span>Tab Filter</span>
            <span>/ or ⌘K Toggle</span>
          </div>
          <span>0 KB Uploaded &bull; Local Mode</span>
        </div>
      </div>
    </div>
  );
}
