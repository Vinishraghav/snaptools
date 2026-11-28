/**
 * Central domain, brand disambiguation, and AdSense configuration
 * consumed across metadata, canonical URLs, OpenGraph, JSON-LD, robots, and sitemaps.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://snaptool.me'
).replace(/\/+$/, '');

export const SITE_NAME = 'SnapTools';
export const SITE_DOMAIN = 'snaptool.me';
export const SITE_BRAND_FULL = 'SnapTools (snaptool.me)';
export const SITE_ORG_ID = `${SITE_URL}/#organization`;
export const SITE_WEBSITE_ID = `${SITE_URL}/#website`;
export const SITE_OG_IMAGE = `${SITE_URL}/icon-512.png`;

export const ADSENSE_CLIENT_ID = (
  process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || 'ca-pub-5622567381988548'
).trim();
