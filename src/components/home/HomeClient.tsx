'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Search,
  Layers,
  ArrowRight,
  Clock,
  FileText,
  PenTool,
  FileCheck2,
  Star,
  Image as ImageIcon,
  Camera,
  MapPin,
  DollarSign,
  Code2,
  Plus,
  Workflow,
  Globe,
  X,
  CornerDownLeft,
  ChevronRight,
  SlidersHorizontal,
  ShieldCheck,
  Music,
  Type,
  Database,
  Lock,
  Palette,
  QrCode,
  Activity,
  Calculator,
  Compass,
  Ruler,
  GraduationCap,
  Calendar,
  Cpu,
} from 'lucide-react';
import { TOTAL_TOOLS_LABEL, SYNCED_CATEGORIES } from '@/data/catalogMeta';
import { CORE_TOOLS_LIST, loadFullToolsIndex, SearchToolItem } from '@/data/clientCatalog';
import AdSlot from '@/components/ads/AdSlot';
import PwaInstallBanner from '@/components/layout/PwaInstallBanner';
import SpotlightBentoCard, { BentoWorkspacePreset } from '@/components/home/SpotlightBentoCard';
import { getToolBenefitDescription } from '@/lib/toolDescriptions';
import { useRegion, REGION_ORDER, REGION_PROFILES, RegionCode } from '@/lib/regionContext';
import { getLocaleDictionary, SupportedLocale } from '@/lib/i18n';
import { searchToolsFuzzy } from '@/lib/fuzzySearch';
import {
  usePinnedSlugs,
  useRecentSlugs,
  togglePinnedSlug,
  reorderPinnedSlugs,
  savePinnedSlugs,
} from '@/lib/workspacePrefs';

interface MasterUnifiedConfig {
  id: string;
  slug: string;
  title: string;
  badge: string;
  accentHex: string;
  description: string;
  presets: BentoWorkspacePreset[];
}

const STARTER_PIN_SLUGS = [
  'pdf-compressor-target-kb',
  'image-compressor-lossy-lossless',
  'pdf-merge',
  'indian-passport-size-photo-maker-a4-sheet',
  'json-formatter-validator',
  'indian-land-area-converter-cent-ground-guntha-bigha-kanal-marla',
];

function getCategoryMetaStyle(slug: string): { icon: React.ReactNode; color: string } {
  if (slug.includes('pdf')) return { icon: <FileText className="w-3.5 h-3.5" />, color: '#F43F5E' };
  if (slug.includes('image')) return { icon: <ImageIcon className="w-3.5 h-3.5" />, color: '#0EA5E9' };
  if (slug.includes('audio')) return { icon: <Music className="w-3.5 h-3.5" />, color: '#EC4899' };
  if (slug.includes('text')) return { icon: <Type className="w-3.5 h-3.5" />, color: '#A1A1AA' };
  if (slug.includes('developer')) return { icon: <Code2 className="w-3.5 h-3.5" />, color: '#8B5CF6' };
  if (slug.includes('data')) return { icon: <Database className="w-3.5 h-3.5" />, color: '#8B5CF6' };
  if (slug.includes('cryptography')) return { icon: <Lock className="w-3.5 h-3.5" />, color: '#10B981' };
  if (slug.includes('css')) return { icon: <Palette className="w-3.5 h-3.5" />, color: '#0EA5E9' };
  if (slug.includes('qr')) return { icon: <QrCode className="w-3.5 h-3.5" />, color: '#F59E0B' };
  if (slug.includes('finance') || slug.includes('business')) {
    return { icon: <DollarSign className="w-3.5 h-3.5" />, color: '#10B981' };
  }
  if (slug.includes('seo')) return { icon: <Globe className="w-3.5 h-3.5" />, color: '#3B82F6' };
  if (slug.includes('health')) return { icon: <Activity className="w-3.5 h-3.5" />, color: '#10B981' };
  if (slug.includes('math')) return { icon: <Calculator className="w-3.5 h-3.5" />, color: '#6366F1' };
  if (slug.includes('geometry')) return { icon: <Compass className="w-3.5 h-3.5" />, color: '#6366F1' };
  if (slug.includes('construction')) return { icon: <MapPin className="w-3.5 h-3.5" />, color: '#6366F1' };
  if (slug.includes('unit')) return { icon: <Ruler className="w-3.5 h-3.5" />, color: '#6366F1' };
  if (slug.includes('education')) return { icon: <GraduationCap className="w-3.5 h-3.5" />, color: '#F59E0B' };
  if (slug.includes('date')) return { icon: <Calendar className="w-3.5 h-3.5" />, color: '#A1A1AA' };
  return { icon: <Cpu className="w-3.5 h-3.5" />, color: '#71717A' };
}

export default function HomeClient({ locale }: { locale?: SupportedLocale } = {}) {
  const router = useRouter();
  const dict = locale ? getLocaleDictionary(locale) : null;
  const { region, profile, setRegion } = useRegion();

  const [searchQuery, setSearchQuery] = useState('');
  const [launcherFocused, setLauncherFocused] = useState(false);
  const [launcherCursor, setLauncherCursor] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [catalog, setCatalog] = useState<SearchToolItem[]>(CORE_TOOLS_LIST);
  const [dragSlug, setDragSlug] = useState<string | null>(null);
  const [extraPagination, setExtraPagination] = useState<{ key: string; count: number }>({
    key: 'all::',
    count: 0,
  });

  const launcherWrapRef = useRef<HTMLDivElement>(null);
  const pinnedSlugs = usePinnedSlugs();
  const recentSlugs = useRecentSlugs();

  useEffect(() => {
    let active = true;
    loadFullToolsIndex().then((all) => {
      if (active && all.length > 0) setCatalog(all);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (launcherWrapRef.current && !launcherWrapRef.current.contains(e.target as Node)) {
        setLauncherFocused(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const bySlug = useMemo(() => new Map(catalog.map((t) => [t.slug, t])), [catalog]);

  const pinnedTools = useMemo(
    () =>
      pinnedSlugs
        .map((s) => bySlug.get(s))
        .filter((t): t is SearchToolItem => Boolean(t)),
    [pinnedSlugs, bySlug]
  );

  const recentTools = useMemo(
    () =>
      recentSlugs
        .map((s) => bySlug.get(s))
        .filter((t): t is SearchToolItem => Boolean(t))
        .slice(0, 5),
    [recentSlugs, bySlug]
  );

  // Instant Raycast-style inline fuzzy dropdown matches
  const launcherMatches = useMemo(() => {
    const q = searchQuery.trim();
    if (!q) return [];
    return searchToolsFuzzy(catalog, q, undefined, 8);
  }, [catalog, searchQuery]);

  // 6 Master Unified Workspaces (3x2 Bento Grid with semantic dots & region-adaptive presets)
  const masterCards: MasterUnifiedConfig[] = useMemo(() => {
    const idPresets: BentoWorkspacePreset[] =
      region === 'IN'
        ? [
            { label: 'UPSC Photo', href: '/tools/indian-passport-size-photo-maker-a4-sheet?preset=upsc-photo' },
            { label: 'TNPSC', href: '/tools/indian-passport-size-photo-maker-a4-sheet?preset=tnpsc-photo' },
            { label: '2x2" US', href: '/tools/indian-passport-size-photo-maker-a4-sheet?preset=us-passport' },
          ]
        : region === 'UK' || region === 'EU' || region === 'AU'
          ? [
              { label: '35x45mm Visa', href: '/tools/indian-passport-size-photo-maker-a4-sheet?preset=uk-eu-passport' },
              { label: '2x2" US', href: '/tools/indian-passport-size-photo-maker-a4-sheet?preset=us-passport' },
              { label: 'Canada 50x70', href: '/tools/indian-passport-size-photo-maker-a4-sheet?preset=ca-passport' },
            ]
          : region === 'CA'
            ? [
                { label: 'Canada IRCC', href: '/tools/indian-passport-size-photo-maker-a4-sheet?preset=ca-passport' },
                { label: '2x2" US Visa', href: '/tools/indian-passport-size-photo-maker-a4-sheet?preset=us-passport' },
                { label: '35x45mm EU', href: '/tools/indian-passport-size-photo-maker-a4-sheet?preset=uk-eu-passport' },
              ]
            : [
                { label: '2x2" US Passport', href: '/tools/indian-passport-size-photo-maker-a4-sheet?preset=us-passport' },
                { label: '35x45mm UK/EU', href: '/tools/indian-passport-size-photo-maker-a4-sheet?preset=uk-eu-passport' },
                { label: 'Canada IRCC', href: '/tools/indian-passport-size-photo-maker-a4-sheet?preset=ca-passport' },
              ];

    const financePresets: BentoWorkspacePreset[] =
      region === 'IN'
        ? [
            { label: 'Income Tax FY26', href: '/tools/indian-income-tax-calculator-new-vs-old-regime' },
            { label: 'Home EMI', href: '/tools/home-loan-emi-calculator' },
            { label: 'SIP Wealth', href: '/tools/mutual-fund-sip-calculator' },
          ]
        : region === 'UK' || region === 'EU'
          ? [
              { label: 'PAYE / Tax', href: '/tools/indian-income-tax-calculator-new-vs-old-regime' },
              { label: 'VAT Calc', href: '/tools/gst-calculator-5-12-18-28' },
              { label: 'Mortgage EMI', href: '/tools/home-loan-emi-calculator' },
            ]
          : [
              { label: '401(k) / Compound', href: '/tools/compound-interest-calculator' },
              { label: 'Federal Tax', href: '/tools/indian-income-tax-calculator-new-vs-old-regime' },
              { label: 'Sales Tax / VAT', href: '/tools/gst-calculator-5-12-18-28' },
            ];

    const landPresets: BentoWorkspacePreset[] =
      region === 'IN'
        ? [
            { label: 'Cent / Ground', href: '/tools/indian-land-area-converter-cent-ground-guntha-bigha-kanal-marla' },
            { label: 'UP Bigha', href: '/tools/indian-land-area-converter-cent-ground-guntha-bigha-kanal-marla?bigha=up-pucca' },
            { label: 'Acre / Sq Ft', href: '/tools/acre-to-sq-feet-converter' },
          ]
        : [
            { label: 'Acres / Sq Ft', href: '/tools/acre-to-sq-feet-converter' },
            { label: 'Hectares / m²', href: '/tools/indian-land-area-converter-cent-ground-guntha-bigha-kanal-marla' },
            { label: 'Unit Matrix', href: '/category/unit-measurement-converters' },
          ];

    return [
      {
        id: 'master-pdf',
        slug: 'pdf-compressor-target-kb',
        title: 'PDF Client-Side Workbench',
        badge: 'PDF Workbench',
        accentHex: '#F43F5E',
        description: 'Compress to exact KB targets, merge, split, or extract pages locally.',
        presets: [
          { label: 'Compress 50KB', href: '/tools/compress-pdf-to-50kb' },
          { label: 'PDF to JPG', href: '/tools/pdf-to-jpg-converter' },
          { label: 'Merge PDF', href: '/tools/pdf-merge' },
        ],
      },
      {
        id: 'master-image-compress',
        slug: 'image-compressor-lossy-lossless',
        title: 'Smart Image Studio',
        badge: 'Image Studio',
        accentHex: '#0EA5E9',
        description: 'Batch compress JPG, PNG, and WebP in multi-threaded Web Workers.',
        presets: [
          { label: '20KB', href: '/tools/compress-image-to-20kb' },
          { label: '50KB', href: '/tools/compress-image-to-50kb' },
          { label: '100KB', href: '/tools/compress-image-to-100kb' },
        ],
      },
      {
        id: 'master-exam-photo',
        slug: 'indian-passport-size-photo-maker-a4-sheet',
        title: 'Global Passport & ID Studio',
        badge: `${profile.shortLabel} ID Standard`,
        accentHex: '#F59E0B',
        description: 'Crop 2x2" US, 35x45mm EU/UK & exam photos onto print-ready sheets.',
        presets: idPresets,
      },
      {
        id: 'master-dev',
        slug: 'csv-to-json-converter',
        title: 'Dev & Data Pipeline Suite',
        badge: 'Dev & Data',
        accentHex: '#8B5CF6',
        description: 'Convert CSV to JSON, validate schemas, minify, and infer TypeScript.',
        presets: [
          { label: 'CSV → JSON', href: '/tools/csv-to-json-converter' },
          { label: 'Format JSON', href: '/tools/json-formatter-validator' },
          { label: 'TypeScript', href: '/tools/json-to-typescript-interface' },
        ],
      },
      {
        id: 'master-finance',
        slug: profile.financeSlug,
        title: 'Global Finance & Tax Hub',
        badge: `${profile.currencyCode} (${profile.shortLabel})`,
        accentHex: '#10B981',
        description: 'Model retirement wealth, mortgages, sales tax/VAT, and tax brackets.',
        presets: financePresets,
      },
      {
        id: 'master-land',
        slug: 'indian-land-area-converter-cent-ground-guntha-bigha-kanal-marla',
        title: 'Universal Unit & Land Matrix',
        badge: 'Unit Matrix',
        accentHex: '#6366F1',
        description: 'Convert Acres, Sq Ft, Hectares, m², Cents, Grounds, Guntha & Bigha.',
        presets: landPresets,
      },
    ];
  }, [region, profile]);

  const filterKey = `${selectedCategory}::${searchQuery}`;
  const visibleCount = 60 + (extraPagination.key === filterKey ? extraPagination.count : 0);
  const isCategoryFiltered = selectedCategory !== 'all';

  const categoryFilteredTools = useMemo(() => {
    if (selectedCategory === 'all') return [];
    const pool = catalog.filter((t) => t.category === selectedCategory);
    if (!searchQuery.trim()) return pool;
    return searchToolsFuzzy(pool, searchQuery, undefined, pool.length);
  }, [catalog, selectedCategory, searchQuery]);

  const renderMasterIcon = (id: string) => {
    if (id.includes('pdf')) return <FileText className="w-4 h-4" />;
    if (id.includes('image')) return <ImageIcon className="w-4 h-4" />;
    if (id.includes('exam')) return <Camera className="w-4 h-4" />;
    if (id.includes('dev')) return <Code2 className="w-4 h-4" />;
    if (id.includes('finance')) return <DollarSign className="w-4 h-4" />;
    return <MapPin className="w-4 h-4" />;
  };

  const handleLauncherKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (launcherMatches.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setLauncherFocused(true);
      setLauncherCursor((c) => (c + 1) % launcherMatches.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setLauncherFocused(true);
      setLauncherCursor((c) => (c - 1 + launcherMatches.length) % launcherMatches.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = launcherMatches[Math.min(launcherCursor, launcherMatches.length - 1)];
      if (target) {
        setLauncherFocused(false);
        router.push(`/tools/${target.slug}`);
      }
    } else if (e.key === 'Escape') {
      setLauncherFocused(false);
    }
  };

  return (
    <div className="space-y-12 pb-16">
      {/* SECTION 2: COMPACT PRECISION HERO & RAYCAST COMMAND LAUNCHER */}
      <section className="relative pt-10 pb-10 md:pt-14 md:pb-12 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
          {/* Exclusive Emerald Privacy Status Pill */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#10B981]/30 bg-[#10B981]/10 text-[11px] font-mono text-[#10B981]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse shrink-0" />
            <span>0 KB Server Uploads &bull; 100% In-Browser RAM Processing</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-semibold tracking-[-0.025em] text-[var(--text-primary)] leading-[1.1]">
            {dict ? (
              <>
                {dict.heroTitleStart} <span className="text-[#3B82F6]">{dict.heroTitleAccent}</span>
              </>
            ) : (
              <>
                Every PDF, Image &amp; Dev Utility.{' '}
                <span className="text-[var(--text-secondary)]">Zero Uploads. Instant Speed.</span>
              </>
            )}
          </h1>

          <p className="max-w-2xl mx-auto text-sm text-[var(--text-secondary)] leading-relaxed">
            {dict
              ? dict.heroSubtitle
              : `Run ${TOTAL_TOOLS_LABEL} browser utilities in local memory—chain PDF, image, passport, finance, and code pipelines with 0 KB uploaded.`}
          </p>

          {/* Raycast-Style Hero Command Launcher */}
          <div ref={launcherWrapRef} className="max-w-2xl mx-auto relative text-left pt-1">
            <div className="flex items-center h-12 px-3.5 rounded-xl border border-[var(--border-subtle)] focus-within:border-[var(--border-focus)] bg-[var(--bg-surface)] transition-colors">
              <Search className="w-4 h-4 text-[var(--text-muted)] shrink-0 mr-2.5" />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setLauncherFocused(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setLauncherCursor(0);
                  setLauncherFocused(true);
                }}
                onKeyDown={handleLauncherKeyDown}
                placeholder={`Search ${TOTAL_TOOLS_LABEL} tools (e.g. pdf 50kb, passport, vat, json)...`}
                className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-hidden"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer mr-1"
                >
                  <X className="w-4 h-4" />
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => window.dispatchEvent(new Event('snaptools-open-palette'))}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--border-focus)] text-[10px] font-mono text-[var(--text-secondary)] cursor-pointer shrink-0"
                title="Open full command palette (Ctrl+K or /)"
              >
                ⌘K /
              </button>
            </div>

            {/* Instant Keyboard-Navigable Raycast Results Drawer */}
            {launcherFocused && searchQuery.trim().length > 0 && (
              <div className="absolute left-0 right-0 mt-1.5 rounded-xl border border-[var(--border-focus)] bg-[var(--bg-surface)] shadow-2xl overflow-hidden z-30">
                {launcherMatches.length === 0 ? (
                  <div className="px-4 py-6 text-center text-xs text-[var(--text-muted)]">
                    No matches for &ldquo;{searchQuery}&rdquo;. Press <kbd className="font-mono">⌘K</kbd> for quick actions.
                  </div>
                ) : (
                  <div className="p-1.5 divide-y divide-[var(--border-subtle)]">
                    {launcherMatches.map((tool, idx) => {
                      const active = idx === Math.min(launcherCursor, launcherMatches.length - 1);
                      return (
                        <Link
                          key={tool.slug}
                          href={`/tools/${tool.slug}`}
                          prefetch={false}
                          onMouseEnter={() => setLauncherCursor(idx)}
                          onClick={() => setLauncherFocused(false)}
                          className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg transition ${
                            active ? 'bg-[var(--bg-surface-hover)]' : ''
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-medium text-[var(--text-primary)] truncate">
                              {tool.title}
                            </div>
                            <div className="text-[11px] text-[var(--text-muted)] truncate">
                              {getToolBenefitDescription(tool.title, tool.slug, tool.category)}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded border border-[var(--border-subtle)] text-[var(--text-secondary)]">
                              {tool.categoryName}
                            </span>
                            {active && <CornerDownLeft className="w-3 h-3 text-[#3B82F6]" />}
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Compact Pinned & Recent Dock (0/12 Horizontal Bar Right Below Search) */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1">
              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="inline-flex items-center gap-1 font-mono text-[var(--text-muted)] mr-1">
                  <Star className="w-3 h-3 fill-[#F59E0B] text-[#F59E0B]" />
                  <span>Pinned ({pinnedTools.length}/12):</span>
                </span>
                {pinnedTools.length > 0 ? (
                  pinnedTools.map((tool) => (
                    <div
                      key={tool.slug}
                      draggable
                      onDragStart={() => setDragSlug(tool.slug)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => {
                        if (dragSlug && dragSlug !== tool.slug) {
                          reorderPinnedSlugs(dragSlug, tool.slug);
                        }
                        setDragSlug(null);
                      }}
                      className="inline-flex items-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-focus)] transition"
                    >
                      <Link
                        href={`/tools/${tool.slug}`}
                        prefetch={false}
                        className="px-2 py-1 text-[11px] font-medium text-[var(--text-primary)] truncate max-w-[155px]"
                      >
                        {tool.title}
                      </Link>
                      <button
                        type="button"
                        onClick={() => togglePinnedSlug(tool.slug)}
                        aria-label={`Unpin ${tool.title}`}
                        className="pr-1.5 pl-0.5 text-[var(--text-muted)] hover:text-[#F43F5E] cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))
                ) : (
                  <button
                    type="button"
                    onClick={() => savePinnedSlugs(STARTER_PIN_SLUGS)}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-focus)] text-[11px] font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer transition"
                  >
                    <Plus className="w-3 h-3 text-[#3B82F6]" /> Load 6 Daily Tools
                  </button>
                )}
              </div>

              {recentTools.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="inline-flex items-center gap-1 font-mono text-[var(--text-muted)]">
                    <Clock className="w-3 h-3" /> Recent ({recentTools.length}/5):
                  </span>
                  {recentTools.slice(0, 5).map((rt) => (
                    <Link
                      key={rt.slug}
                      href={`/tools/${rt.slug}`}
                      prefetch={false}
                      className="px-2 py-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--border-focus)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] truncate max-w-[140px] transition"
                    >
                      {rt.title}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Slim Zero-Backend Region Preset Switcher */}
          <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1 text-[11px]">
            <span className="inline-flex items-center gap-1 font-mono text-[var(--text-muted)] mr-1">
              <SlidersHorizontal className="w-3 h-3 text-[#3B82F6]" /> Presets for:
            </span>
            {REGION_ORDER.map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setRegion(code as RegionCode)}
                className={`px-2 py-0.5 rounded-md font-mono transition cursor-pointer border ${
                  region === code
                    ? 'bg-[#3B82F6] border-[#3B82F6] text-white'
                    : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-focus)]'
                }`}
              >
                {REGION_PROFILES[code].shortLabel}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3: 6 MASTER UNIFIED WORKSPACES (3x2 PRECISION BENTO GRID) */}
      <section id="popular" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              Master Unified Workspaces ({profile.shortLabel})
            </h2>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Zero-clutter multi-tool workbenches calibrated for {profile.label}.
            </p>
          </div>
          <Link
            href="/directory"
            prefetch={false}
            className="text-xs font-mono text-[#3B82F6] hover:underline flex items-center gap-1"
          >
            Browse A&ndash;Z ({TOTAL_TOOLS_LABEL}) <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {masterCards.map((card) => (
            <SpotlightBentoCard
              key={card.id}
              id={card.id}
              slug={card.slug}
              title={card.title}
              badge={card.badge}
              accentHex={card.accentHex}
              icon={renderMasterIcon(card.id)}
              description={card.description}
              presets={card.presets}
              isPinned={pinnedSlugs.includes(card.slug)}
              onTogglePin={togglePinnedSlug}
            />
          ))}
        </div>

        {/* Visual In-Memory File Bus Strip */}
        <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-8 h-8 rounded-lg border border-[#10B981]/30 bg-[#10B981]/10 text-[#10B981] flex items-center justify-center shrink-0">
              <Workflow className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-semibold text-[var(--text-primary)] flex flex-wrap items-center gap-2">
                <span>Why SnapTools Beats Cloud PDF Platforms</span>
                <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#10B981]/10 text-[#10B981] border border-[#10B981]/25">
                  0 KB Sent
                </span>
              </div>
              <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                Chain files step-to-step in browser RAM with zero server queues or file size walls.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono shrink-0">
            <Link
              href="/tools/pdf-to-jpg-converter"
              prefetch={false}
              className="px-2.5 py-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--border-focus)] text-[var(--text-primary)]"
            >
              1. PDF &rarr; JPG
            </Link>
            <ArrowRight className="w-3 h-3 text-[var(--text-muted)]" />
            <Link
              href="/tools/compress-image-to-100kb"
              prefetch={false}
              className="px-2.5 py-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--border-focus)] text-[var(--text-primary)]"
            >
              2. Compress 100KB
            </Link>
            <ArrowRight className="w-3 h-3 text-[var(--text-muted)]" />
            <Link
              href="/tools/images-to-pdf-converter"
              prefetch={false}
              className="px-2.5 py-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--border-focus)] text-[var(--text-primary)]"
            >
              3. Rebuild PDF
            </Link>
          </div>
        </div>

        {/* Compact Pro Studios Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          <Link
            href="/studio/invoice"
            prefetch={false}
            className="spotlight-card p-4 rounded-xl flex items-center justify-between gap-3 group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-8 h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[#10B981] flex items-center justify-center shrink-0">
                <FileText className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[var(--text-primary)] truncate">
                  Global Tax &amp; VAT Invoice Studio
                </div>
                <div className="text-[11px] text-[var(--text-secondary)] truncate">
                  USD, EUR, GBP, CAD, AUD &amp; GST PDFs
                </div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--text-primary)] shrink-0" />
          </Link>

          <Link
            href="/studio/signature"
            prefetch={false}
            className="spotlight-card p-4 rounded-xl flex items-center justify-between gap-3 group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-8 h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[#F43F5E] flex items-center justify-center shrink-0">
                <PenTool className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[var(--text-primary)] truncate">
                  Signature &amp; PDF Signer
                </div>
                <div className="text-[11px] text-[var(--text-secondary)] truncate">
                  Vector pad &amp; local PDF stamping
                </div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--text-primary)] shrink-0" />
          </Link>

          <Link
            href="/studio/resume"
            prefetch={false}
            className="spotlight-card p-4 rounded-xl flex items-center justify-between gap-3 group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-8 h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[#0EA5E9] flex items-center justify-center shrink-0">
                <FileCheck2 className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[var(--text-primary)] truncate">
                  ATS Resume PDF Builder
                </div>
                <div className="text-[11px] text-[var(--text-secondary)] truncate">
                  Clean single-column PDF export
                </div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--text-primary)] shrink-0" />
          </Link>
        </div>
      </section>

      {/* Smart Dismissible Offline App (PWA) Prompt Banner */}
      <PwaInstallBanner />

      {/* Non-Intrusive Leaderboard AdSlot (when configured) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <AdSlot slotId="home-leaderboard" format="horizontal" />
      </div>

      {/* SECTION 4: COMPACT CATEGORY EXPLORER (FILTER PILLS + 4-COL MINIMAL GRID) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#3B82F6]" />
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Explore {TOTAL_TOOLS_LABEL} Utilities by Domain
            </h2>
          </div>
          <div className="flex items-center gap-2 text-[11px] font-mono text-[var(--text-muted)]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#10B981]" />
            <span>20 Specialized Domains</span>
          </div>
        </div>

        {/* Filterable Horizontal Pill Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`h-8 px-3 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 border transition cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-[#3B82F6] border-[#3B82F6] text-white'
                : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-focus)]'
            }`}
          >
            All Domains
          </button>
          {SYNCED_CATEGORIES.map((c) => (
            <button
              key={c.slug}
              type="button"
              onClick={() => setSelectedCategory(c.slug)}
              className={`h-8 px-3 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 border transition cursor-pointer inline-flex items-center gap-1.5 ${
                selectedCategory === c.slug
                  ? 'bg-[#3B82F6] border-[#3B82F6] text-white'
                  : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-focus)]'
              }`}
            >
              <span>{c.name}</span>
              <span className="font-mono text-[10px] opacity-75">{c.count}</span>
            </button>
          ))}
        </div>

        {/* Inline Filtered Utility List OR Compact 4-Column Category Grid */}
        {isCategoryFiltered ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
              <span className="font-mono">
                Showing {Math.min(visibleCount, categoryFilteredTools.length)} of{' '}
                {categoryFilteredTools.length} utilities
              </span>
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className="text-[#3B82F6] hover:underline font-medium cursor-pointer"
              >
                &larr; Back to Domains
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {categoryFilteredTools.slice(0, visibleCount).map((tool) => (
                <Link
                  key={tool.slug}
                  href={`/tools/${tool.slug}`}
                  prefetch={false}
                  className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-focus)] hover:bg-[var(--bg-surface-hover)] transition flex items-start justify-between gap-2 group"
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-medium text-[var(--text-primary)] truncate group-hover:text-[#3B82F6]">
                      {tool.title}
                    </div>
                    <p className="text-[11px] text-[var(--text-secondary)] line-clamp-1 mt-0.5">
                      {getToolBenefitDescription(tool.title, tool.slug, tool.category)}
                    </p>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-[var(--text-muted)] mt-0.5 shrink-0" />
                </Link>
              ))}
            </div>

            {categoryFilteredTools.length > visibleCount && (
              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() =>
                    setExtraPagination((prev) => ({
                      key: filterKey,
                      count: (prev.key === filterKey ? prev.count : 0) + 60,
                    }))
                  }
                  className="h-9 px-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-focus)] text-xs font-mono text-[var(--text-primary)] cursor-pointer transition"
                >
                  Load +60 Utilities
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {SYNCED_CATEGORIES.map((cat) => {
              const meta = getCategoryMetaStyle(cat.slug);
              return (
                <Link
                  key={cat.slug}
                  href={`/category/${cat.slug}`}
                  prefetch={false}
                  className="px-3.5 py-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-focus)] hover:bg-[var(--bg-surface-hover)] transition flex items-center justify-between gap-2.5 group"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-7 h-7 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] flex items-center justify-center shrink-0"
                      style={{ color: meta.color }}
                    >
                      {meta.icon}
                    </span>
                    <span className="text-xs font-medium text-[var(--text-primary)] group-hover:text-[#3B82F6] truncate transition-colors">
                      {cat.name}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] text-[var(--text-muted)] shrink-0">
                    {cat.count}
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
