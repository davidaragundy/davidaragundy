import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  typedRoutes: true,
  async rewrites() {
    return [{ source: "/blog/:slug.md", destination: "/blog/:slug/raw" }];
  },
};

export default nextConfig;
