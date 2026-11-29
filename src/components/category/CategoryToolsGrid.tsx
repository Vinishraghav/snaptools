'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight, Search, Star } from 'lucide-react';
import { loadFullToolsIndex, SearchToolItem } from '@/data/clientCatalog';
import { getToolBenefitDescription } from '@/lib/toolDescriptions';
import { usePinnedSlugs, togglePinnedSlug } from '@/lib/workspacePrefs';

interface Props {
  categorySlug: string;
  categoryName: string;
  initialTools: SearchToolItem[];
  totalCount: number;
  currentPage?: number;
  totalPages?: number;
}

export default function CategoryToolsGrid({
  categorySlug,
  categoryName,
  initialTools,
  totalCount,
  currentPage = 1,
  totalPages = 1,
}: Props) {
  const [allCatTools, setAllCatTools] = useState<SearchToolItem[]>(initialTools);
  const [query, setQuery] = useState('');
  const [extraPagination, setExtraPagination] = useState<{ q: string; extra: number }>({
    q: '',
    extra: 0,
  });
  const pinnedSlugs = usePinnedSlugs();

  useEffect(() => {
    let active = true;
    if (query.trim().length > 0) {
      loadFullToolsIndex().then((all) => {
        if (!active) return;
        const filtered = all.filter((t) => t.category === categorySlug);
        if (filtered.length > 0) setAllCatTools(filtered);
      });
    }
    return () => {
      active = false;
    };
  }, [categorySlug, query]);

  const visibleCount = 120 + (extraPagination.q === query ? extraPagination.extra : 0);

  const matching = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return initialTools;
    return allCatTools.filter(
      (t) => t.title.toLowerCase().includes(q) || t.slug.toLowerCase().includes(q)
    );
  }, [allCatTools, initialTools, query]);

  const pageWindow = useMemo(() => {
    const startP = Math.max(1, currentPage - 2);
    const endP = Math.min(totalPages, currentPage + 2);
    const list: number[] = [];
    for (let p = startP; p <= endP; p++) list.push(p);
    return list;
  }, [currentPage, totalPages]);

  const pageHref = (p: number) =>
    p <= 1 ? `/category/${categorySlug}` : `/category/${categorySlug}?page=${p}`;

  return (
    <section className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-[var(--text-primary)]">
          All {totalCount.toLocaleString()} Micro-Tools in {categoryName}
          {totalPages > 1 && !query.trim() ? ` (Page ${currentPage} of ${totalPages})` : ''}
        </h2>
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Filter all ${totalCount.toLocaleString()} tools...`}
            className="w-full h-10 pl-9 pr-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] placeholder-[var(--text-muted)] text-xs focus:outline-hidden focus:border-[var(--border-focus)]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5">
        {matching.slice(0, visibleCount).map((tool) => {
          const isPinned = pinnedSlugs.includes(tool.slug);
          return (
            <div
              key={tool.slug}
              className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-focus)] transition-colors group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between text-[10px] text-[var(--text-muted)] mb-2">
                  <span className="font-mono uppercase tracking-wider text-[#3B82F6]">
                    Engine #{tool.id}
                  </span>
                  <button
                    type="button"
                    onClick={() => togglePinnedSlug(tool.slug)}
                    aria-label={isPinned ? `Unpin ${tool.title}` : `Pin ${tool.title}`}
                    className={`p-1 rounded-md transition cursor-pointer ${
                      isPinned ? 'text-[#F59E0B]' : 'text-[var(--text-muted)] hover:text-[#F59E0B]'
                    }`}
                  >
                    <Star className={`w-3.5 h-3.5 ${isPinned ? 'fill-[#F59E0B]' : ''}`} />
                  </button>
                </div>
                <Link href={`/tools/${tool.slug}`} prefetch={false}>
                  <h3 className="text-xs font-semibold text-[var(--text-primary)] group-hover:text-[#3B82F6] transition-colors">
                    {tool.title}
                  </h3>
                  <p className="text-[11px] text-[var(--text-secondary)] mt-1 line-clamp-2 leading-relaxed">
                    {getToolBenefitDescription(tool.title, tool.slug, tool.category)}
                  </p>
                </Link>
              </div>
              <Link
                href={`/tools/${tool.slug}`}
                prefetch={false}
                className="mt-3 pt-2.5 border-t border-[var(--border-subtle)] flex items-center justify-between text-[11px] font-medium text-[#3B82F6]"
              >
                <span>Open Tool</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>
          );
        })}
      </div>

      {/* Filter Load More */}
      {query.trim() && matching.length > visibleCount && (
        <div className="text-center pt-2">
          <button
            type="button"
            onClick={() =>
              setExtraPagination((prev) => ({
                q: query,
                extra: (prev.q === query ? prev.extra : 0) + 120,
              }))
            }
            className="h-9 px-5 rounded-lg bg-[#3B82F6] hover:bg-[#2563EB] text-white text-xs font-medium cursor-pointer transition"
          >
            Load +120 Matching Tools
          </button>
        </div>
      )}

      {/* Crawlable HTML Anchor Pagination */}
      {!query.trim() && totalPages > 1 && (
        <nav
          aria-label={`${categoryName} pages`}
          className="flex flex-wrap items-center justify-center gap-1.5 pt-4 font-mono"
        >
          {currentPage > 1 && (
            <Link
              href={pageHref(currentPage - 1)}
              prefetch={false}
              className="h-9 px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-focus)] text-xs flex items-center gap-1 text-[var(--text-primary)]"
            >
              <ChevronLeft className="w-3.5 h-3.5" /> Prev
            </Link>
          )}
          {pageWindow[0] > 1 && (
            <Link
              href={pageHref(1)}
              prefetch={false}
              className="h-9 min-w-[36px] px-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs flex items-center justify-center text-[var(--text-primary)]"
            >
              1
            </Link>
          )}
          {pageWindow.map((p) => (
            <Link
              key={p}
              href={pageHref(p)}
              prefetch={false}
              aria-current={p === currentPage ? 'page' : undefined}
              className={`h-9 min-w-[36px] px-2.5 rounded-lg text-xs flex items-center justify-center border transition ${
                p === currentPage
                  ? 'bg-[#3B82F6] border-[#3B82F6] text-white'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-focus)] text-[var(--text-primary)]'
              }`}
            >
              {p}
            </Link>
          ))}
          {pageWindow[pageWindow.length - 1] < totalPages && (
            <Link
              href={pageHref(totalPages)}
              prefetch={false}
              className="h-9 min-w-[36px] px-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs flex items-center justify-center text-[var(--text-primary)]"
            >
              {totalPages}
            </Link>
          )}
          {currentPage < totalPages && (
            <Link
              href={pageHref(currentPage + 1)}
              prefetch={false}
              className="h-9 px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-focus)] text-xs flex items-center gap-1 text-[var(--text-primary)]"
            >
              Next <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </nav>
      )}
    </section>
  );
}
