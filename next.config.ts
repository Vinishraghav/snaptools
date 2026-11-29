import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  staticPageGenerationTimeout: 300,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/pdf.worker.min.mjs",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/sw.js",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=0, must-revalidate",
          },
        ],
      },
      {
        source: "/tools-index.json",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
          },
        ],
      },
      {
        source: "/tools/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=0, s-maxage=86400, stale-while-revalidate=604800",
          },
          {
            key: "CDN-Cache-Control",
            value: "public, s-maxage=86400, stale-while-revalidate=604800",
          },
          {
            key: "Vercel-CDN-Cache-Control",
            value: "public, s-maxage=86400, stale-while-revalidate=604800",
          },
        ],
      },
      {
        source: "/category/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=0, s-maxage=86400, stale-while-revalidate=604800",
          },
          {
            key: "CDN-Cache-Control",
            value: "public, s-maxage=86400, stale-while-revalidate=604800",
          },
          {
            key: "Vercel-CDN-Cache-Control",
            value: "public, s-maxage=86400, stale-while-revalidate=604800",
          },
        ],
      },
      {
        source: "/(en|es|de|fr|pt|ar)/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=0, s-maxage=86400, stale-while-revalidate=604800",
          },
          {
            key: "CDN-Cache-Control",
            value: "public, s-maxage=86400, stale-while-revalidate=604800",
          },
          {
            key: "Vercel-CDN-Cache-Control",
            value: "public, s-maxage=86400, stale-while-revalidate=604800",
          },
        ],
      },
      {
        source: "/sitemaps/:path*",
        headers: [
          {
            key: "Vercel-CDN-Cache-Control",
            value: "public, s-maxage=86400, stale-while-revalidate=604800",
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/tools/tnpsc-photo-resizer",
        destination: "/tools/indian-passport-size-photo-maker-a4-sheet?preset=tnpsc-photo",
        permanent: true,
      },
      {
        source: "/tools/upsc-photo-resizer",
        destination: "/tools/indian-passport-size-photo-maker-a4-sheet?preset=upsc-photo",
        permanent: true,
      },
      {
        source: "/tools/ssc-photo-resizer",
        destination: "/tools/indian-passport-size-photo-maker-a4-sheet?preset=ssc-photo",
        permanent: true,
      },
      {
        source: "/tools/ibps-photo-resizer",
        destination: "/tools/indian-passport-size-photo-maker-a4-sheet?preset=ibps-photo",
        permanent: true,
      },
      {
        source: "/tools/pan-card-photo-resizer",
        destination: "/tools/indian-passport-size-photo-maker-a4-sheet?preset=pan-photo",
        permanent: true,
      },
      {
        source: "/tools/pdf-split",
        destination: "/tools/pdf-split-by-range",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
