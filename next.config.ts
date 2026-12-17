import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";

const nextConfig: NextConfig = {
  ...(isProd ? { output: "export" } : {}),
  ...(!isProd
    ? {
        async redirects() {
          return [{ source: "/", destination: "/en/", permanent: false }];
        },
      }
    : {}),
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  reactStrictMode: true,
  reactCompiler: true,
  poweredByHeader: false,
  // Next.js 16.5 prefetchInlining omits __next.$d$locale.txt when a layout segment is small (< 8 KB),
  // causing cross-locale Link prefetches from /te/* to /en/* to 404 in static export.
  experimental: {
    prefetchInlining: false,
  },
};

export default nextConfig;
