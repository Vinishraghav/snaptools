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
        <h2 className="text-lg font-bold text-neutral-900 dark:text-white">
          All {totalCount.toLocaleString()} Micro-Tools in {categoryName}
          {totalPages > 1 && !query.trim() ? ` (Page ${currentPage} of ${totalPages})` : ''}
        </h2>
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Filter all ${totalCount.toLocaleString()} tools...`}
            className="w-full min-h-[44px] pl-9 pr-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-xs focus:outline-hidden focus:border-blue-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {matching.slice(0, visibleCount).map((tool) => {
          const isPinned = pinnedSlugs.includes(tool.slug);
          return (
            <div
              key={tool.slug}
              className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 hover:border-blue-500 hover:shadow-lg transition-all group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between text-[10px] text-neutral-400 mb-2">
                  <span className="font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                    Client Engine #{tool.id}
                  </span>
                  <button
                    type="button"
                    onClick={() => togglePinnedSlug(tool.slug)}
                    aria-label={isPinned ? `Unpin ${tool.title}` : `Pin ${tool.title}`}
                    className={`p-1.5 rounded-lg transition cursor-pointer ${
                      isPinned ? 'text-amber-500' : 'text-neutral-300 hover:text-amber-500'
                    }`}
                  >
                    <Star className={`w-4 h-4 ${isPinned ? 'fill-amber-500' : ''}`} />
                  </button>
                </div>
                <Link href={`/tools/${tool.slug}`}>
                  <h3 className="text-sm font-bold text-neutral-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition">
                    {tool.title}
                  </h3>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1.5 line-clamp-2">
                    {getToolBenefitDescription(tool.title, tool.slug, tool.category)}
                  </p>
                </Link>
              </div>
              <Link
                href={`/tools/${tool.slug}`}
                className="mt-4 pt-3 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between text-xs font-semibold text-blue-600 dark:text-blue-400"
              >
                <span>Launch Tool</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
              </Link>
            </div>
          );
        })}
      </div>

      {/* Filter Load More (only when client-side keyword search is active) */}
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
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer transition"
          >
            Load +120 Matching Tools
          </button>
        </div>
      )}

      {/* Crawlable HTML Anchor Pagination (For Users & Search Engine Crawlers) */}
      {!query.trim() && totalPages > 1 && (
        <nav
          aria-label={`${categoryName} pages`}
          className="flex flex-wrap items-center justify-center gap-2 pt-4"
        >
          {currentPage > 1 && (
            <Link
              href={pageHref(currentPage - 1)}
              className="min-h-[44px] px-3.5 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 hover:border-blue-500 text-xs font-semibold flex items-center gap-1"
            >
              <ChevronLeft className="w-4 h-4" /> Prev
            </Link>
          )}
          {pageWindow[0] > 1 && (
            <Link
              href={pageHref(1)}
              className="min-h-[44px] min-w-[44px] px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-xs font-bold flex items-center justify-center"
            >
              1
            </Link>
          )}
          {pageWindow.map((p) => (
            <Link
              key={p}
              href={pageHref(p)}
              aria-current={p === currentPage ? 'page' : undefined}
              className={`min-h-[44px] min-w-[44px] px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-center border transition ${
                p === currentPage
                  ? 'bg-blue-600 border-blue-600 text-white'
                  : 'border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 hover:border-blue-500'
              }`}
            >
              {p}
            </Link>
          ))}
          {pageWindow[pageWindow.length - 1] < totalPages && (
            <Link
              href={pageHref(totalPages)}
              className="min-h-[44px] min-w-[44px] px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-xs font-bold flex items-center justify-center"
            >
              {totalPages}
            </Link>
          )}
          {currentPage < totalPages && (
            <Link
              href={pageHref(currentPage + 1)}
              className="min-h-[44px] px-3.5 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 hover:border-blue-500 text-xs font-semibold flex items-center gap-1"
            >
              Next <ChevronRight className="w-4 h-4" />
            </Link>
          )}
        </nav>
      )}
    </section>
  );
}
