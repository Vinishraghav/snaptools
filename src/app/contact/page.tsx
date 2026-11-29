import React from 'react';
import { Metadata } from 'next';
import ContactForm from '@/components/contact/ContactForm';
import { SITE_URL, SITE_BRAND_FULL, SITE_OG_IMAGE } from '@/lib/siteConfig';

export const metadata: Metadata = {
  title: `Contact & Support — ${SITE_BRAND_FULL}`,
  description: `Reach the ${SITE_BRAND_FULL} engineering team to request missing micro-tools, report edge cases, or send partnership and compliance inquiries.`,
  alternates: {
    canonical: `${SITE_URL}/contact`,
  },
  openGraph: {
    title: `Contact & Support | ${SITE_BRAND_FULL}`,
    description: `Submit tool requests, feedback, or compliance questions directly to the SnapTools team.`,
    url: `${SITE_URL}/contact`,
    siteName: SITE_BRAND_FULL,
    type: 'website',
    images: [{ url: SITE_OG_IMAGE, width: 512, height: 512, alt: SITE_BRAND_FULL }],
  },
};

export default function ContactPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
      <div className="space-y-2.5">
        <h1 className="text-3xl sm:text-4xl font-semibold text-[var(--text-primary)] tracking-[-0.025em]">
          Contact &amp; Support
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Have a missing tool request, spotted a formatting edge case, or need support? Our maintainers review messages daily and ship fixes rapidly.
        </p>
      </div>

      <ContactForm />
    </div>
  );
}
