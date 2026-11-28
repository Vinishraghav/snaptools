import coreToolsRaw from './coreTools.json';
import { CATEGORIES } from './categories';
import { buildAllTools, ToolEngine, ToolSpec } from './expandedToolsBuilder';
import { buildToolSeoContent } from '@/lib/seoToolContent';
import { getToolBenefitDescription } from '@/lib/toolDescriptions';

export type { ToolEngine, ToolSpec };

export interface ToolFAQ {
  question: string;
  answer: string;
}

export interface ToolDef {
  id: number;
  slug: string;
  title: string;
  category: string;
  categoryName: string;
  description: string;
  seoTechnicalNote?: string;
  useCases?: string[];
  engine: ToolEngine;
  spec?: ToolSpec;
  features: string[];
  howToUse: string[];
  faqs: ToolFAQ[];
  keywords: string[];
}

type RawCoreTuple = [number, string, string, string, ToolEngine];

const CATEGORY_NAME_MAP = new Map<string, string>(
  CATEGORIES.map((c) => [c.slug, c.name])
);

const compactSeeds = buildAllTools(coreToolsRaw as RawCoreTuple[]);

// Empty arrays on registry items keep client JS bundle ultra-light across 25,694 tools;
// getToolBySlug() hydrates rich technical overviews, howToUse, and unique FAQs on the server.
const EMPTY_STRINGS: string[] = [];
const EMPTY_FAQS: ToolFAQ[] = [];

export const TOOLS_REGISTRY: ToolDef[] = compactSeeds.map((seed) => {
  const categoryName = CATEGORY_NAME_MAP.get(seed.category) || 'General Utilities';
  const normalizedEngine: ToolEngine =
    /(?:^|-)(cent|cents|ground|grounds|bigha|guntha|kanal|marla|katha|ankanam|ankadam)(?:-|$)|land-area/i.test(
      seed.slug
    )
      ? 'converter'
      : seed.engine;
  return {
    id: seed.id,
    slug: seed.slug,
    title: seed.title,
    category: seed.category,
    categoryName,
    description: getToolBenefitDescription(seed.title, seed.slug, seed.category),
    engine: normalizedEngine,
    spec: seed.spec,
    features: EMPTY_STRINGS,
    howToUse: EMPTY_STRINGS,
    faqs: EMPTY_FAQS,
    keywords: seed.slug.split('-').filter((w) => w.length > 2),
  };
});

export const TOTAL_TOOLS_COUNT: number = TOOLS_REGISTRY.length;
export const TOTAL_TOOLS_LABEL: string = TOTAL_TOOLS_COUNT.toLocaleString('en-US');

// Synchronize accurate category counts dynamically
const categoryCounter = new Map<string, number>();
for (const t of TOOLS_REGISTRY) {
  categoryCounter.set(t.category, (categoryCounter.get(t.category) || 0) + 1);
}
for (const cat of CATEGORIES) {
  cat.count = categoryCounter.get(cat.slug) || 0;
}

export const TOOLS_BY_SLUG = new Map<string, ToolDef>(
  TOOLS_REGISTRY.map((t) => [t.slug, t])
);

function hydrateToolDetails(base: ToolDef): ToolDef {
  const seo = buildToolSeoContent(base);
  return {
    ...base,
    description: seo.description,
    seoTechnicalNote: seo.seoTechnicalNote,
    useCases: seo.useCases,
    features: seo.features,
    howToUse: seo.howToUse,
    faqs: seo.faqs,
  };
}

export function getToolBySlug(slug: string): ToolDef | undefined {
  const base = TOOLS_BY_SLUG.get(slug);
  return base ? hydrateToolDetails(base) : undefined;
}

export function getToolsByCategory(categorySlug: string): ToolDef[] {
  return TOOLS_REGISTRY.filter((t) => t.category === categorySlug);
}

/**
 * Deterministic internal-linking mesh across all 25,694 tools so Googlebot can crawl
 * neighbors instead of concentrating all internal equity onto the top 6 items.
 */
export function getRelatedTools(tool: ToolDef, limit = 8): ToolDef[] {
  const catList = getToolsByCategory(tool.category);
  const len = catList.length;
  if (len <= 1) return [];
  const idx = catList.findIndex((t) => t.slug === tool.slug);
  if (idx === -1) return catList.slice(0, limit);

  const offsets = [1, 2, -1, 3, -2, Math.max(4, Math.floor(len / 4)), Math.max(5, Math.floor(len / 2)), 7];
  const seen = new Set<string>([tool.slug]);
  const picked: ToolDef[] = [];

  for (const off of offsets) {
    if (picked.length >= limit) break;
    const targetIdx = ((idx + off) % len + len) % len;
    const candidate = catList[targetIdx];
    if (candidate && !seen.has(candidate.slug)) {
      seen.add(candidate.slug);
      picked.push(candidate);
    }
  }

  for (let i = 0; i < Math.min(len, limit * 2) && picked.length < limit; i++) {
    const c = catList[(idx + 1 + i) % len];
    if (c && !seen.has(c.slug)) {
      seen.add(c.slug);
      picked.push(c);
    }
  }

  return picked;
}

export function getAdjacentTools(tool: ToolDef): { prevTool: ToolDef | null; nextTool: ToolDef | null } {
  const catList = getToolsByCategory(tool.category);
  if (catList.length <= 1) return { prevTool: null, nextTool: null };
  const idx = catList.findIndex((t) => t.slug === tool.slug);
  if (idx === -1) return { prevTool: null, nextTool: catList[0] ?? null };
  const prevTool = catList[(idx - 1 + catList.length) % catList.length];
  const nextTool = catList[(idx + 1) % catList.length];
  return { prevTool, nextTool };
}
