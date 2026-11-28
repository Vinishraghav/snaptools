import type { Metadata } from 'next';
import { SITE_URL, SITE_BRAND_FULL, SITE_OG_IMAGE } from '@/lib/siteConfig';

export const metadata: Metadata = {
  title: `Contact & Feedback — ${SITE_BRAND_FULL}`,
  description: `Send feedback, request a new micro-tool, or contact the ${SITE_BRAND_FULL} engineering team.`,
  alternates: {
    canonical: `${SITE_URL}/contact`,
  },
  openGraph: {
    title: `Contact & Feedback | ${SITE_BRAND_FULL}`,
    description: `Reach the ${SITE_BRAND_FULL} engineering team at snaptool.me.`,
    url: `${SITE_URL}/contact`,
    siteName: SITE_BRAND_FULL,
    type: 'website',
    images: [{ url: SITE_OG_IMAGE, width: 512, height: 512, alt: SITE_BRAND_FULL }],
  },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
