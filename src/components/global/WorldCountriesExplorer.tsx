'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ContinentName, WORLD_COUNTRIES, WorldCountryStandard } from '@/data/worldCountries';
import { Globe, Search, Camera, Receipt, FileText, Zap, Clock } from 'lucide-react';

const CONTINENTS: Array<'All' | ContinentName> = [
  'All',
  'North America',
  'Europe',
  'Asia',
  'South America',
  'Africa',
  'Oceania',
];

function getPassportHref(c: WorldCountryStandard): string {
  const s = c.passportSize.toLowerCase();
  if (c.iso === 'CA') return '/tools/global-passport-photo-studio?preset=ca-passport';
  if (c.iso === 'GB' || c.continent === 'Europe') {
    return '/tools/global-passport-photo-studio?preset=uk-eu-passport';
  }
  if (c.iso === 'AU') return '/tools/global-passport-photo-studio?preset=au-passport';
  if (c.iso === 'IN') return '/tools/global-passport-photo-studio?preset=passport-seva';
  if (s.includes('2x2')) return '/tools/global-passport-photo-studio?preset=us-passport';
  return '/tools/global-passport-photo-studio?preset=uk-eu-passport';
}

export default function WorldCountriesExplorer() {
  const [query, setQuery] = useState('');
  const [continent, setContinent] = useState<'All' | ContinentName>('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return WORLD_COUNTRIES.filter((c) => {
      if (continent !== 'All' && c.continent !== continent) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.iso.toLowerCase() === q ||
        c.currencyCode.toLowerCase().includes(q) ||
        c.taxStandard.toLowerCase().includes(q) ||
        c.passportSize.toLowerCase().includes(q)
      );
    });
  }, [query, continent]);

  return (
    <div className="space-y-6">
      {/* Search & Continent Filter Bar */}
      <div className="p-4 sm:p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search all ${WORLD_COUNTRIES.length} countries by name, currency (USD, EUR, GBP), VAT, or passport size...`}
              aria-label="Search worldwide countries"
              className="w-full h-11 pl-10 pr-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-hidden focus:border-[#3B82F6]"
            />
          </div>
          <div className="h-11 px-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] flex items-center gap-2 text-xs font-mono text-[var(--text-secondary)] shrink-0">
            <Globe className="w-4 h-4 text-[#10B981]" />
            <span>
              Showing <strong className="text-[var(--text-primary)]">{filtered.length}</strong> /{' '}
              {WORLD_COUNTRIES.length} Countries
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CONTINENTS.map((cont) => (
            <button
              key={cont}
              type="button"
              onClick={() => setContinent(cont)}
              className={`h-8 px-3 rounded-lg text-xs font-medium border transition cursor-pointer ${
                continent === cont
                  ? 'bg-[#3B82F6] border-[#3B82F6] text-white'
                  : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-focus)]'
              }`}
            >
              {cont === 'All' ? `All (${WORLD_COUNTRIES.length})` : cont}
            </button>
          ))}
        </div>
      </div>

      {/* Responsive Worldwide Country Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {filtered.map((c) => (
          <article
            key={c.iso}
            className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-focus)] transition flex flex-col justify-between gap-3"
          >
            <div className="space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                    {c.name}
                  </h2>
                  <div className="text-[11px] font-mono text-[var(--text-muted)]">
                    {c.continent} &bull; ISO {c.iso} &bull; {c.currencyCode}
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[10px] font-mono text-[#10B981] shrink-0">
                  {c.taxStandard}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px] font-mono pt-1">
                <div className="p-2 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)]">
                  <div className="text-[10px] text-[var(--text-muted)] flex items-center gap-1">
                    <Camera className="w-3 h-3 text-[#F59E0B]" /> Passport ID
                  </div>
                  <div className="text-[var(--text-primary)] truncate mt-0.5">{c.passportSize}</div>
                </div>
                <div className="p-2 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)]">
                  <div className="text-[10px] text-[var(--text-muted)] flex items-center gap-1">
                    <Clock className="w-3 h-3 text-[#3B82F6]" /> Time / Power
                  </div>
                  <div className="text-[var(--text-primary)] truncate mt-0.5">
                    {c.timeZone} &bull; {c.plugVoltage}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[var(--border-subtle)] text-[11px] font-mono">
              <Link
                href={getPassportHref(c)}
                prefetch={false}
                className="px-2.5 py-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[#3B82F6] text-[var(--text-primary)] inline-flex items-center gap-1 transition"
              >
                <Camera className="w-3 h-3 text-[#F59E0B]" /> Photo
              </Link>
              <Link
                href="/tools/global-vat-sales-tax-calculator"
                prefetch={false}
                className="px-2.5 py-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[#3B82F6] text-[var(--text-primary)] inline-flex items-center gap-1 transition"
              >
                <Receipt className="w-3 h-3 text-[#10B981]" /> Tax/VAT
              </Link>
              <Link
                href="/studio/invoice"
                prefetch={false}
                className="px-2.5 py-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[#3B82F6] text-[var(--text-primary)] inline-flex items-center gap-1 transition"
              >
                <FileText className="w-3 h-3 text-[#0EA5E9]" /> Invoice
              </Link>
              <Link
                href="/tools/global-land-area-converter"
                prefetch={false}
                className="px-2.5 py-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[#3B82F6] text-[var(--text-primary)] inline-flex items-center gap-1 transition"
              >
                <Zap className="w-3 h-3 text-[#8B5CF6]" /> Units
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
