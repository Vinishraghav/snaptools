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
