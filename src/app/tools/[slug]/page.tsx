import React from 'react';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import {
  TOOLS_REGISTRY,
  getToolBySlug,
  getRelatedTools,
  getAdjacentTools,
} from '@/data/toolsRegistry';
import ToolHost from '@/components/tools/ToolHost';
import AdSlot from '@/components/ads/AdSlot';
import FeedbackWidget from '@/components/feedback/FeedbackWidget';
import {
  SITE_URL,
  SITE_BRAND_FULL,
  SITE_ORG_ID,
  SITE_WEBSITE_ID,
  SITE_OG_IMAGE,
} from '@/lib/siteConfig';
import { TOTAL_TOOLS_LABEL } from '@/data/catalogMeta';
import { getSchemaApplicationCategory } from '@/lib/seoToolContent';
import { getHreflangAlternates, SUPPORTED_LOCALES } from '@/lib/i18n';
import {
  ChevronRight,
  ChevronLeft,
  HelpCircle,
  ArrowRight,
  CheckCircle,
  Search,
  BookOpen,
} from 'lucide-react';

interface ToolPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = true;
export const revalidate = false;

export async function generateStaticParams() {
  const TARGET_PREBUILD = 10000;
  if (TOOLS_REGISTRY.length <= TARGET_PREBUILD) {
    return TOOLS_REGISTRY.map((t) => ({ slug: t.slug }));
  }
  const selected = TOOLS_REGISTRY.slice(0, 5264);
  const rest = TOOLS_REGISTRY.slice(5264);
  const remainingSlots = TARGET_PREBUILD - selected.length;
  const step = rest.length / remainingSlots;
  for (let i = 0; i < remainingSlots; i++) {
    selected.push(rest[Math.floor(i * step)]);
  }
  return selected.map((t) => ({
    slug: t.slug,
  }));
}

export async function generateMetadata({ params }: ToolPageProps): Promise<Metadata> {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool) return {};

  const cleanTitle = tool.title;
  const seoTitle =
    cleanTitle.length > 44
      ? `${cleanTitle} — Offline Tool | ${SITE_BRAND_FULL}`
      : `${cleanTitle} — Free Offline Browser Tool | ${SITE_BRAND_FULL}`;
  const description = `${tool.description} Runs 100% locally in browser memory on ${SITE_BRAND_FULL} with zero uploads.`;

  return {
    title: {
      absolute: seoTitle,
    },
    description,
    keywords: [
      ...tool.keywords,
      cleanTitle.toLowerCase(),
      `${cleanTitle.toLowerCase()} online free`,
      `${cleanTitle.toLowerCase()} offline`,
      'SnapTools',
      'snaptool.me',
      'no server upload',
      tool.categoryName.toLowerCase(),
    ],
    alternates: {
      canonical: `${SITE_URL}/tools/${tool.slug}`,
      languages: getHreflangAlternates(`/tools/${tool.slug}`),
    },
    openGraph: {
      title: seoTitle,
      description,
      url: `${SITE_URL}/tools/${tool.slug}`,
      siteName: SITE_BRAND_FULL,
      type: 'website',
      locale: 'en_US',
      images: [
        {
          url: SITE_OG_IMAGE,
          width: 512,
          height: 512,
          alt: `${cleanTitle} — ${SITE_BRAND_FULL}`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: seoTitle,
      description,
      images: [SITE_OG_IMAGE],
    },
  };
}

export default async function ToolPage({ params }: ToolPageProps) {
  const { slug } = await params;
  const tool = getToolBySlug(slug);

  if (!tool) {
    notFound();
  }

  const relatedTools = getRelatedTools(tool, 8);
  const { prevTool, nextTool } = getAdjacentTools(tool);
  const appCategory = getSchemaApplicationCategory(tool.category);

  // Triple-layer Structured JSON-LD Schema (WebApplication/SoftwareApplication + BreadcrumbList + FAQPage)
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['WebApplication', 'SoftwareApplication'],
        '@id': `${SITE_URL}/tools/${tool.slug}#app`,
        name: `${tool.title} — ${SITE_BRAND_FULL}`,
        url: `${SITE_URL}/tools/${tool.slug}`,
        description: tool.seoTechnicalNote || tool.description,
        applicationCategory: appCategory,
        operatingSystem: 'Any',
        browserRequirements: 'Modern HTML5 Browser; installable offline PWA at snaptool.me',
        isAccessibleForFree: true,
        publisher: { '@id': SITE_ORG_ID },
        isPartOf: { '@id': SITE_WEBSITE_ID },
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
        featureList: tool.features.join(', '),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: SITE_URL,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: tool.categoryName,
            item: `${SITE_URL}/category/${tool.category}`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: tool.title,
            item: `${SITE_URL}/tools/${tool.slug}`,
          },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: tool.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      },
    ],
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Breadcrumb Navigation + Multi-Language Hreflang Links */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--text-muted)]">
          <Link href="/" className="hover:text-[var(--text-primary)] transition">
            SnapTools Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link href={`/category/${tool.category}`} className="hover:text-[var(--text-primary)] transition">
            {tool.categoryName}
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="font-medium text-[var(--text-primary)] truncate max-w-xs">
            {tool.title}
          </span>
        </nav>

        <nav aria-label="Available languages" className="flex flex-wrap items-center gap-1 text-[11px] font-mono">
          {SUPPORTED_LOCALES.map((loc) => (
            <Link
              key={loc}
              href={`/${loc}/tools/${tool.slug}`}
              className="px-2 py-0.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-focus)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] uppercase transition"
            >
              {loc}
            </Link>
          ))}
        </nav>
      </div>

      {/* Precision Tool Hero Header */}
      <div className="space-y-2.5">
        <div className="inline-flex flex-wrap items-center gap-2 px-3 py-1 rounded-full text-[11px] font-mono bg-[var(--bg-surface)] text-[var(--text-secondary)] border border-[var(--border-subtle)]">
          <span>{tool.categoryName}</span>
          <span>&bull;</span>
          <span className="text-[var(--text-muted)]">#{tool.id}</span>
          <span>&bull;</span>
          <span className="text-[#10B981]">Offline Zero-Upload</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-semibold text-[var(--text-primary)] tracking-[-0.025em]">
          {tool.title}
        </h1>

        <p className="text-sm sm:text-base text-[var(--text-secondary)] max-w-3xl leading-relaxed">
          {tool.description}
        </p>
      </div>

      {/* Top AdSlot Leaderboard (Fixed Min-Height Prevents CLS) */}
      <AdSlot slotId={`tool-top-${tool.id}`} format="horizontal" />

      {/* Interactive Client-Side Working Tool UI */}
      <section aria-label="Tool Application">
        <ToolHost tool={tool} />
      </section>

      {/* In-Content AdSlot */}
      <AdSlot slotId={`tool-mid-${tool.id}`} format="horizontal" />

      {/* Server-Rendered Programmatic SEO Guide, Technical Notes & Schema-Matched FAQs */}
      <article className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-subtle)] p-6 md:p-8 space-y-7">
        <div className="space-y-2.5">
          <h2 className="text-xl font-bold text-neutral-950 dark:text-white">
            About {tool.title} on {SITE_BRAND_FULL}
          </h2>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
            {tool.seoTechnicalNote}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-neutral-950 dark:text-white flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-emerald-500" /> Key Privacy &amp; Speed Capabilities
            </h2>
            <ul className="space-y-2.5 text-sm text-neutral-600 dark:text-neutral-400">
              {tool.features.map((feat, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-2 shrink-0" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4">
            <h2 className="text-lg font-bold text-neutral-950 dark:text-white">
              How to Use {tool.title} (Step-by-Step)
            </h2>
            <ol className="space-y-2.5 text-sm text-neutral-600 dark:text-neutral-400 list-decimal list-inside">
              {tool.howToUse.map((step, idx) => (
                <li key={idx} className="leading-relaxed">
                  {step}
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Next Step in Workflow (Crawlable Contextual Internal Links) */}
        <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] space-y-2.5">
          <h3 className="text-xs font-semibold text-[var(--text-primary)]">
            Next Step in Workflow (In-Memory Browser Piping)
          </h3>
          <div className="flex flex-wrap gap-2 text-xs font-mono">
            {(tool.category === 'pdf-tools'
              ? [
                  { label: 'PDF to JPG Converter', href: '/tools/pdf-to-jpg-converter' },
                  { label: 'Compress PDF to 50KB', href: '/tools/compress-pdf-to-50kb' },
                  { label: 'Protect PDF with Password', href: '/tools/pdf-password-protector' },
                  { label: 'Sign PDF Online', href: '/studio/signature' },
                ]
              : tool.category === 'image-editing-optimization'
                ? [
                    { label: 'Convert JPG/PNG to WebP', href: '/tools/jpg-png-to-webp-converter' },
                    { label: 'Compress Image to 100KB', href: '/tools/compress-image-to-100kb' },
                    { label: 'Images to PDF Converter', href: '/tools/images-to-pdf-converter' },
                    { label: 'Strip EXIF GPS Data', href: '/tools/exif-gps-camera-remover' },
                  ]
                : [
                    { label: 'JSON Formatter & Validator', href: '/tools/json-formatter-validator' },
                    { label: 'PDF Compressor Workbench', href: '/tools/pdf-compressor-target-kb' },
                    { label: 'Smart Image Compressor', href: '/tools/image-compressor-lossy-lossless' },
                    { label: 'Global Tax & VAT Invoice Studio', href: '/studio/invoice' },
                  ]
            )
              .filter((w) => !w.href.endsWith(`/${tool.slug}`))
              .map((w) => (
                <Link
                  key={w.href}
                  href={w.href}
                  className="px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--border-focus)] text-[#3B82F6] transition"
                >
                  {w.label} &rarr;
                </Link>
              ))}
          </div>
        </div>

        {/* Use Cases & Semantic Tags */}
        <div className="p-5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] space-y-3">
          <h3 className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-2">
            <Search className="w-3.5 h-3.5 text-[#3B82F6]" /> Supported Workflows &amp; Common Searches
          </h3>
          <div className="flex flex-wrap gap-1.5 text-[11px] font-mono">
            {(tool.useCases || tool.keywords).map((tag, i) => (
              <span
                key={i}
                className="px-2.5 py-1 rounded-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Schema-Matched FAQ Section */}
        <div>
          <h2 className="text-lg font-semibold text-[var(--text-primary)] mb-4 flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-[#3B82F6]" /> Frequently Asked Questions
          </h2>
          <div className="divide-y divide-[var(--border-subtle)]">
            {tool.faqs.map((faq, idx) => (
              <div key={idx} className="py-3.5 space-y-1">
                <h3 className="text-sm font-medium text-[var(--text-primary)]">
                  {faq.question}
                </h3>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </div>
      </article>

      {/* Developer Feedback Section */}
      <FeedbackWidget toolName={tool.title} toolSlug={tool.slug} />

      {/* Crawlable Sequential Neighbor Mesh (Prev / Next Tools in Same Category) */}
      {(prevTool || nextTool) && (
        <nav
          aria-label="Adjacent category utilities"
          className="grid grid-cols-1 sm:grid-cols-2 gap-3"
        >
          {prevTool ? (
            <Link
              href={`/tools/${prevTool.slug}`}
              className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-focus)] transition flex items-center gap-3 text-xs"
            >
              <ChevronLeft className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
              <div className="min-w-0">
                <div className="text-[10px] font-mono uppercase text-[var(--text-muted)]">Previous Utility</div>
                <div className="font-medium text-[var(--text-primary)] truncate">{prevTool.title}</div>
              </div>
            </Link>
          ) : (
            <div />
          )}
          {nextTool && (
            <Link
              href={`/tools/${nextTool.slug}`}
              className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-focus)] transition flex items-center justify-end gap-3 text-xs text-right"
            >
              <div className="min-w-0">
                <div className="text-[10px] font-mono uppercase text-[var(--text-muted)]">Next Utility</div>
                <div className="font-medium text-[var(--text-primary)] truncate">{nextTool.title}</div>
              </div>
              <ChevronRight className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
            </Link>
          )}
        </nav>
      )}

      {/* Related Tools Internal Linking Mesh + Directory Hub Anchor */}
      {relatedTools.length > 0 && (
        <section className="space-y-4 pt-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Related {tool.categoryName} Micro-Tools
            </h2>
            <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
              <Link
                href={`/category/${tool.category}`}
                className="text-[#3B82F6] hover:underline flex items-center gap-1"
              >
                All {tool.categoryName} <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/directory"
                className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline flex items-center gap-1"
              >
                <BookOpen className="w-3.5 h-3.5" /> A&ndash;Z Directory ({TOTAL_TOOLS_LABEL})
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            {relatedTools.map((rt) => (
              <Link
                key={rt.slug}
                href={`/tools/${rt.slug}`}
                className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-focus)] transition group flex flex-col justify-between"
              >
                <div>
                  <span className="text-[10px] text-[var(--text-muted)] font-mono">#{rt.id}</span>
                  <h3 className="text-xs font-medium text-[var(--text-primary)] group-hover:text-[#3B82F6] transition truncate mt-1">
                    {rt.title}
                  </h3>
                  <p className="text-[11px] text-[var(--text-secondary)] line-clamp-2 mt-1">
                    {rt.description}
                  </p>
                </div>
                <div className="mt-3 pt-2 border-t border-[var(--border-subtle)] text-[11px] font-medium text-[#3B82F6] flex items-center justify-between">
                  <span>Open Tool</span>
                  <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
