import type { NextConfig } from "next";
// API/auth paths are served in-process (src/proxy.ts -> /next-backend). The BACKEND_URL rewrites to Spring were removed
// when Spring was retired (ARCH-007).
const nextConfig: NextConfig = {
  output: "standalone",
  // Browser tests build into .next-e2e (see tests/e2e/server.mjs) so they never touch the dev server's .next.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  async redirects() {
    return [
      { source: "/guest/ai-engineering", destination: "/ai-engineering", permanent: false },
      { source: "/home/ai-engineering", destination: "/ai-engineering", permanent: false },
    ];
  },
  poweredByHeader: false,
  devIndicators: false,
  // kuromoji loads its dictionary from node_modules at runtime (romaji under Japanese translations).
  serverExternalPackages: ["kuromoji"],
  outputFileTracingIncludes: { "/next-backend/**": ["./node_modules/kuromoji/dict/**"] },
};
export default nextConfig;
