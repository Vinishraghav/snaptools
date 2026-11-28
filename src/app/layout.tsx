import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import CookieConsent from '@/components/layout/CookieConsent';
import PwaRegistrar from '@/components/layout/PwaRegistrar';
import { WorkflowProvider } from '@/lib/workflowStore';
import {
  SITE_URL,
  SITE_NAME,
  SITE_BRAND_FULL,
  SITE_ORG_ID,
  SITE_WEBSITE_ID,
  SITE_OG_IMAGE,
  ADSENSE_CLIENT_ID,
} from '@/lib/siteConfig';
import { TOTAL_TOOLS_LABEL } from '@/data/catalogMeta';

const interSans = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-jetbrains-mono',
  subsets: ['latin'],
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  manifest: '/manifest.json',
  title: {
    default: `${SITE_BRAND_FULL} — ${TOTAL_TOOLS_LABEL} Free Offline & Private Browser Micro-Tools`,
    template: `%s | ${SITE_BRAND_FULL}`,
  },
  description: `Official ${SITE_BRAND_FULL} web app & offline PWA featuring ${TOTAL_TOOLS_LABEL} 100% client-side PDF compressors, UPSC/TNPSC/SSC exam photo resizers, Indian FY 2026–27 tax & land calculators, and developer utilities with zero uploads.`,
  applicationName: SITE_NAME,
  keywords: [
    'SnapTools',
    'snaptool.me',
    'SnapTools online',
    'SnapTools PWA',
    'client side pdf compressor',
    'compress pdf to 50kb',
    'tnpsc photo resizer',
    'indian land area converter',
    'income tax calculator fy 2026-27',
    'offline browser tools',
    'zero upload web utilities',
  ],
  authors: [{ name: SITE_BRAND_FULL, url: SITE_URL }],
  creator: SITE_BRAND_FULL,
  publisher: SITE_BRAND_FULL,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  openGraph: {
    title: `${SITE_BRAND_FULL} — ${TOTAL_TOOLS_LABEL} Free Offline & Private Browser Micro-Tools`,
    description: `100% client-side offline PWA at snaptool.me for PDF compression, Indian exam photo resizing, land & FY 2026–27 tax math, and dev tools. Zero server uploads.`,
    url: SITE_URL,
    siteName: SITE_BRAND_FULL,
    locale: 'en_US',
    type: 'website',
    images: [
      {
        url: SITE_OG_IMAGE,
        width: 512,
        height: 512,
        alt: `${SITE_BRAND_FULL} Logo — Offline Privacy-First Micro-Tools PWA`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE_BRAND_FULL} — ${TOTAL_TOOLS_LABEL} Free Offline & Private Browser Micro-Tools`,
    description:
      'Run PDF, exam photo, Indian land matrix, FY 2026–27 tax & dev utilities 100% offline in your browser at snaptool.me.',
    images: [SITE_OG_IMAGE],
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon.png', type: 'image/png' },
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
    shortcut: '/favicon.ico',
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
      { url: '/apple-icon.svg', type: 'image/svg+xml' },
    ],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const brandGraphJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': SITE_ORG_ID,
        name: SITE_NAME,
        alternateName: [SITE_BRAND_FULL, 'snaptool.me', 'SnapTools PWA'],
        url: SITE_URL,
        logo: {
          '@type': 'ImageObject',
          url: SITE_OG_IMAGE,
          width: 512,
          height: 512,
        },
        description: `Official web application home of SnapTools (snaptool.me) — an offline-capable PWA providing ${TOTAL_TOOLS_LABEL} browser-based PDF, image, Indian exam, finance, land, and developer micro-tools.`,
      },
      {
        '@type': 'WebSite',
        '@id': SITE_WEBSITE_ID,
        url: SITE_URL,
        name: SITE_BRAND_FULL,
        alternateName: ['SnapTools', 'snaptool.me'],
        publisher: { '@id': SITE_ORG_ID },
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${SITE_URL}/directory?q={search_term_string}`,
          },
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };

  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${interSans.variable} ${jetbrainsMono.variable} dark h-full antialiased`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('snaptools_theme');var theme=(t==='light')?'light':'dark';document.documentElement.dataset.theme=theme;document.documentElement.classList.toggle('dark',theme==='dark');}catch(e){document.documentElement.dataset.theme='dark';document.documentElement.classList.add('dark');}})();`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(brandGraphJsonLd) }}
        />
        {/* Google Search Console Ownership Verification */}
        <meta
          name="google-site-verification"
          content="google562716ed7142a0a3"
        />
        {ADSENSE_CLIENT_ID && (
          <>
            <meta name="google-adsense-account" content={ADSENSE_CLIENT_ID} />
            <script
              async
              src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT_ID}`}
              crossOrigin="anonymous"
            />
          </>
        )}
      </head>
      <body className="min-h-full flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)] selection:bg-[#3B82F6] selection:text-white">
        <WorkflowProvider>
          <PwaRegistrar />
          <Header />
          <main className="flex-1 w-full">{children}</main>
          <Footer />
          <CookieConsent />
        </WorkflowProvider>
      </body>
    </html>
  );
}
