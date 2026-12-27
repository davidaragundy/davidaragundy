import type { NextConfig } from "next";
import { wgslTurbopackRule } from "@vgpu/wgsl/next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  typedRoutes: true,
  turbopack: {
    rules: { "*.wgsl": wgslTurbopackRule({ minify: true }) },
  },
  async rewrites() {
    return [{ source: "/blog/:slug.md", destination: "/blog/:slug/raw" }];
  },
};

export default nextConfig;
