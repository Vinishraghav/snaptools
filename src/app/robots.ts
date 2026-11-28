import { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/siteConfig';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/en/', '/es/', '/de/', '/fr/', '/pt/', '/ar/', '/tools/', '/category/', '/studio/', '/directory', '/arcade', '/sitemaps/'],
        disallow: ['/api/'],
      },
      {
        userAgent: 'Googlebot',
        allow: ['/'],
        disallow: ['/api/'],
      },
      {
        userAgent: 'Mediapartners-Google',
        allow: ['/'],
      },
    ],
    sitemap: [`${SITE_URL}/sitemap.xml`, `${SITE_URL}/sitemap-index.xml`],
    host: SITE_URL,
  };
}
