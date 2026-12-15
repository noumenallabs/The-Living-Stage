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
};

export default nextConfig;
