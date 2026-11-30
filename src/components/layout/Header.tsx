'use client';

import React, { useState, useEffect, useMemo, useSyncExternalStore } from 'react';
import Link from 'next/link';
import {
  Search,
  Star,
  Clock,
  ChevronDown,
  X,
  Gamepad2,
  Sun,
  Moon,
  Briefcase,
  FileText,
  PenTool,
  FileCheck2,
  BookOpen,
  Trash2,
  Download,
  CheckCircle2,
  Globe,
} from 'lucide-react';
import Logo from '@/components/brand/Logo';
import CommandPalette from '@/components/layout/CommandPalette';
import { TOTAL_TOOLS_LABEL } from '@/data/catalogMeta';
import { CORE_TOOLS_LIST, loadFullToolsIndex, SearchToolItem } from '@/data/clientCatalog';
import { usePinnedSlugs, useRecentSlugs, togglePinnedSlug } from '@/lib/workspacePrefs';
import { usePwaInstallStatus, triggerPwaInstall } from '@/lib/pwaInstall';
import { useRegion, REGION_ORDER, REGION_PROFILES, RegionCode } from '@/lib/regionContext';

const THEME_EVENT = 'snaptools-theme-update';

function subscribeTheme(cb: () => void) {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener(THEME_EVENT, cb);
  return () => window.removeEventListener(THEME_EVENT, cb);
}

function getThemeSnapshot(): boolean {
  if (typeof document === 'undefined') return true;
  return document.documentElement.dataset.theme !== 'light';
}

export default function Header() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [savedOpen, setSavedOpen] = useState(false);
  const [installTipOpen, setInstallTipOpen] = useState(false);
  const [studioMenuOpen, setStudioMenuOpen] = useState(false);
  const [catalog, setCatalog] = useState<SearchToolItem[]>(CORE_TOOLS_LIST);

  const isDark = useSyncExternalStore(subscribeTheme, getThemeSnapshot, () => true);
  const pinnedSlugs = usePinnedSlugs();
  const recentSlugs = useRecentSlugs();
  const { isInstalled } = usePwaInstallStatus();
  const { region, setRegion } = useRegion();

  const bySlug = useMemo(() => new Map(catalog.map((t) => [t.slug, t])), [catalog]);

  const recentTools = useMemo(
    () =>
      recentSlugs
        .map((s) => bySlug.get(s))
        .filter((t): t is SearchToolItem => Boolean(t))
        .slice(0, 5),
    [recentSlugs, bySlug]
  );

  const pinnedTools = useMemo(
    () =>
      pinnedSlugs
        .map((s) => bySlug.get(s))
        .filter((t): t is SearchToolItem => Boolean(t)),
    [pinnedSlugs, bySlug]
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      const isTyping =
        tag === 'input' ||
        tag === 'textarea' ||
        tag === 'select' ||
        Boolean(target?.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === '/' && !isTyping && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setSavedOpen(false);
        setStudioMenuOpen(false);
        setInstallTipOpen(false);
      }
    };
    const handleOpenPalette = () => setSearchOpen(true);

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('snaptools-open-palette', handleOpenPalette);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('snaptools-open-palette', handleOpenPalette);
    };
  }, []);

  useEffect(() => {
    let active = true;
    if (searchOpen || savedOpen) {
      loadFullToolsIndex().then((all) => {
        if (active && all.length > 0) setCatalog(all);
      });
    }
    return () => {
      active = false;
    };
  }, [searchOpen, savedOpen]);

  const toggleTheme = () => {
    const nextDark = document.documentElement.dataset.theme === 'light';
    const theme = nextDark ? 'dark' : 'light';
    document.documentElement.dataset.theme = theme;
    document.documentElement.classList.toggle('dark', nextDark);
    try {
      localStorage.setItem('snaptools_theme', theme);
    } catch {
      // ignore
    }
    window.dispatchEvent(new Event(THEME_EVENT));
  };

  const handleInstallClick = async () => {
    const outcome = await triggerPwaInstall();
    if (outcome === 'manual') {
      setInstallTipOpen((prev) => !prev);
    } else {
      setInstallTipOpen(false);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full h-14 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center justify-between gap-2">
          {/* Left: Minimalist Logo + OFFLINE PWA pill + Quick Studios / Directory */}
          <div className="flex items-center gap-4 min-w-0">
            <Logo showPwaPill={true} />

            <div className="hidden lg:flex items-center gap-1 text-xs">
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setStudioMenuOpen((v) => !v)}
                  className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition cursor-pointer font-medium"
                >
                  <Briefcase className="w-3.5 h-3.5 text-[#10B981]" />
                  <span>Studios</span>
                  <ChevronDown className="w-3 h-3 opacity-60" />
                </button>

                {studioMenuOpen && (
                  <div
                    className="absolute left-0 mt-2 w-64 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-focus)] shadow-2xl p-1.5 z-50 text-xs space-y-0.5"
                    onClick={() => setStudioMenuOpen(false)}
                  >
                    <Link
                      href="/studio/invoice"
                      prefetch={false}
                      className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-[var(--bg-surface-hover)] text-[var(--text-primary)] font-medium"
                    >
                      <FileText className="w-3.5 h-3.5 text-[#10B981]" /> Global Tax &amp; VAT Invoice Studio
                    </Link>
                    <Link
                      href="/studio/signature"
                      prefetch={false}
                      className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-[var(--bg-surface-hover)] text-[var(--text-primary)] font-medium"
                    >
                      <PenTool className="w-3.5 h-3.5 text-[#F43F5E]" /> Signature &amp; PDF Signer
                    </Link>
                    <Link
                      href="/studio/resume"
                      prefetch={false}
                      className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-[var(--bg-surface-hover)] text-[var(--text-primary)] font-medium"
                    >
                      <FileCheck2 className="w-3.5 h-3.5 text-[#0EA5E9]" /> ATS Resume PDF Builder
                    </Link>
                  </div>
                )}
              </div>

              <Link
                href="/directory"
                prefetch={false}
                className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition font-medium"
              >
                <BookOpen className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                <span>Index</span>
                <span className="font-mono text-[10px] text-[var(--text-muted)]">{TOTAL_TOOLS_LABEL}</span>
              </Link>
              <Link
                href="/global"
                prefetch={false}
                className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition font-medium"
              >
                <Globe className="w-3.5 h-3.5 text-[#10B981]" />
                <span>195 Countries</span>
              </Link>
            </div>
          </div>

          {/* Right: Command Search Trigger, Region Switcher, Arcade, Pinned, Theme Toggle, Install App */}
          <nav className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Open command search"
              className="inline-flex items-center gap-2 h-8 px-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-focus)] text-xs text-[var(--text-secondary)] transition cursor-pointer"
            >
              <Search className="w-3.5 h-3.5 text-[var(--text-muted)]" />
              <span className="hidden md:inline">Search</span>
              <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono rounded bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-muted)]">
                ⌘K /
              </kbd>
            </button>

            {/* Region & Currency Switcher */}
            <div className="hidden sm:flex items-center h-8 px-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-focus)] transition">
              <Globe className="w-3.5 h-3.5 text-[#3B82F6] mr-1 shrink-0" />
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value as RegionCode)}
                aria-label="Select region and currency presets"
                className="bg-transparent text-xs font-medium text-[var(--text-primary)] focus:outline-hidden cursor-pointer pr-1"
              >
                {REGION_ORDER.map((code) => (
                  <option
                    key={code}
                    value={code}
                    className="bg-[var(--bg-surface)] text-[var(--text-primary)]"
                  >
                    {REGION_PROFILES[code].shortLabel} ({REGION_PROFILES[code].currencyCode})
                  </option>
                ))}
              </select>
            </div>

            {/* Pinned Drawer Trigger */}
            <button
              type="button"
              onClick={() => setSavedOpen(true)}
              title="Pinned & Recent Tools"
              aria-label="Pinned tools and recent history"
              className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-focus)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition cursor-pointer"
            >
              <Star className={`w-3.5 h-3.5 ${pinnedSlugs.length > 0 ? 'fill-[#F59E0B] text-[#F59E0B]' : 'text-[var(--text-muted)]'}`} />
              <span className="font-mono text-[11px]">{pinnedSlugs.length}</span>
            </button>

            {/* Dedicated Arcade Link */}
            <Link
              href="/arcade"
              prefetch={false}
              className="hidden sm:inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-focus)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition"
            >
              <Gamepad2 className="w-3.5 h-3.5 text-[#F59E0B]" />
              <span>Arcade</span>
            </Link>

            {/* Theme Toggle (Dark Obsidian Default <-> Crisp Swiss Light) */}
            <button
              type="button"
              onClick={toggleTheme}
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="w-8 h-8 flex items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-focus)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition cursor-pointer"
            >
              {isDark ? <Sun className="w-3.5 h-3.5 text-[#F59E0B]" /> : <Moon className="w-3.5 h-3.5" />}
            </button>

            {/* Install App (Works Offline) */}
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={handleInstallClick}
                title={isInstalled ? 'SnapTools Installed (Offline Ready)' : 'Install App (Works Offline)'}
                aria-label="Install Offline App"
                className={`inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg text-xs font-medium transition cursor-pointer whitespace-nowrap ${
                  isInstalled
                    ? 'border border-[#10B981]/35 bg-[#10B981]/10 text-[#10B981]'
                    : 'bg-[#3B82F6] hover:bg-[#2563EB] text-white'
                }`}
              >
                {isInstalled ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span className="hidden md:inline font-mono text-[11px]">Offline Ready</span>
                  </>
                ) : (
                  <>
                    <Download className="w-3.5 h-3.5 shrink-0" />
                    <span className="hidden md:inline">Install App</span>
                  </>
                )}
              </button>

              {installTipOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-focus)] shadow-2xl p-3.5 z-50 text-xs space-y-2">
                  <div className="flex items-center justify-between font-semibold text-[var(--text-primary)]">
                    <span>Install Offline PWA</span>
                    <button
                      type="button"
                      onClick={() => setInstallTipOpen(false)}
                      className="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
                    Service Worker offline caching is active. In Chrome/Edge, click the{' '}
                    <strong className="text-[var(--text-primary)]">Install</strong> icon in the address bar; on iOS Safari tap{' '}
                    <strong className="text-[var(--text-primary)]">Share &rarr; Add to Home Screen</strong>.
                  </p>
                </div>
              )}
            </div>
          </nav>
        </div>
      </header>

      {/* Pinned Workspace & Recent History Modal */}
      {savedOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-start justify-center p-4 sm:p-6 md:pt-20"
          onClick={() => setSavedOpen(false)}
        >
          <div
            className="w-full max-w-xl bg-[var(--bg-surface)] rounded-xl shadow-2xl border border-[var(--border-focus)] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border-subtle)]">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
                <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                <span>Pinned Workspace</span>
                <span className="font-mono text-[11px] text-[var(--text-muted)]">
                  ({pinnedTools.length}/12)
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSavedOpen(false)}
                aria-label="Close pinned workspace"
                className="w-8 h-8 flex items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-96 overflow-y-auto p-3 space-y-4 text-xs">
              <div>
                {pinnedTools.length === 0 ? (
                  <p className="text-[var(--text-muted)] py-4 px-2">
                    No pinned utilities yet. Click ★ on any card or inside a workspace to pin up to 12 daily drivers.
                  </p>
                ) : (
                  <div className="space-y-1">
                    {pinnedTools.map((t) => (
                      <div
                        key={t.slug}
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-[var(--border-subtle)] hover:border-[var(--border-focus)] hover:bg-[var(--bg-surface-hover)] transition"
                      >
                        <Link
                          href={`/tools/${t.slug}`}
                          prefetch={false}
                          onClick={() => setSavedOpen(false)}
                          className="flex-1 min-w-0"
                        >
                          <div className="font-medium text-[var(--text-primary)] truncate">{t.title}</div>
                          <div className="text-[11px] text-[var(--text-muted)] truncate">{t.categoryName}</div>
                        </Link>
                        <button
                          type="button"
                          onClick={() => togglePinnedSlug(t.slug)}
                          aria-label={`Unpin ${t.title}`}
                          className="w-8 h-8 flex items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-[#F43F5E] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {recentTools.length > 0 && (
                <div className="pt-3 border-t border-[var(--border-subtle)]">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] mb-2 flex items-center gap-1.5 px-1">
                    <Clock className="w-3 h-3" /> Recently Used
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {recentTools.map((rt) => (
                      <Link
                        key={rt.slug}
                        href={`/tools/${rt.slug}`}
                        prefetch={false}
                        onClick={() => setSavedOpen(false)}
                        className="px-3 py-2 rounded-lg border border-[var(--border-subtle)] hover:border-[var(--border-focus)] hover:bg-[var(--bg-surface-hover)] block transition"
                      >
                        <div className="font-medium text-[var(--text-primary)] truncate">{rt.title}</div>
                        <div className="text-[10px] text-[var(--text-muted)] truncate">{rt.categoryName}</div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Raycast-Style Global Command Palette */}
      <CommandPalette
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        catalog={catalog}
        isDark={isDark}
        onToggleTheme={toggleTheme}
      />
    </>
  );
}
