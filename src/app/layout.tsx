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
  manifest: '/manifest.json?v=3',
  title: {
    default: `${SITE_BRAND_FULL} — ${TOTAL_TOOLS_LABEL} Free Offline & Private Browser Micro-Tools`,
    template: `%s | ${SITE_BRAND_FULL}`,
  },
  description: `Every PDF, Image & Dev Utility. Zero Uploads. Instant Speed. Official ${SITE_BRAND_FULL} offline PWA with ${TOTAL_TOOLS_LABEL} client-side PDF tools, smart image compression, passport photos, finance calculators & dev utilities.`,
  applicationName: SITE_NAME,
  keywords: [
    'SnapTools',
    'snaptool.me',
    'SnapTools PWA',
    'offline browser tools',
    'zero upload pdf compressor',
    'client side pdf converter',
    'smart image compressor',
    'passport photo resizer online',
    'global invoice generator',
    'developer utilities json csv',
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
    title: `${SITE_BRAND_FULL} — Every PDF, Image & Dev Utility. Zero Uploads.`,
    description: `100% client-side offline PWA at snaptool.me: ${TOTAL_TOOLS_LABEL} PDF, image, passport photo, finance & developer utilities running inside your browser RAM with 0 KB server uploads.`,
    url: SITE_URL,
    siteName: SITE_BRAND_FULL,
    locale: 'en_US',
    type: 'website',
    images: [
      {
        url: `${SITE_OG_IMAGE}?v=3`,
        width: 512,
        height: 512,
        alt: `${SITE_BRAND_FULL} — Precision Offline Browser Tools`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE_BRAND_FULL} — Every PDF, Image & Dev Utility. Zero Uploads.`,
    description:
      'Run PDF, smart image, passport photo, VAT/tax & dev pipelines 100% offline in browser RAM at snaptool.me.',
    images: [`${SITE_OG_IMAGE}?v=3`],
  },
  icons: {
    icon: [
      { url: '/favicon.ico?v=3', sizes: 'any' },
      { url: '/favicon.png?v=3', sizes: '96x96', type: 'image/png' },
      { url: '/icon-192.png?v=3', sizes: '192x192', type: 'image/png' },
      { url: '/icon.svg?v=3', type: 'image/svg+xml' },
      { url: '/favicon.svg?v=3', type: 'image/svg+xml' },
    ],
    shortcut: '/favicon.ico?v=3',
    apple: [
      { url: '/apple-touch-icon.png?v=3', sizes: '180x180', type: 'image/png' },
      { url: '/apple-icon.svg?v=3', type: 'image/svg+xml' },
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
          url: `${SITE_OG_IMAGE}?v=3`,
          width: 512,
          height: 512,
        },
        description: `Official home of SnapTools (snaptool.me) — ${TOTAL_TOOLS_LABEL} zero-upload, offline-capable PDF, image compression, global passport photo, finance, unit, and developer utilities running locally in browser memory.`,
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
