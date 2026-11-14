import type { NextConfig } from "next";
const backend = (process.env.BACKEND_URL ?? "http://localhost:8080").replace(/\/$/, "");
const nextConfig: NextConfig = {
  output: "standalone",
  // Browser tests build into .next-e2e (see tests/e2e/server.mjs) so they never touch the dev server's .next.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  poweredByHeader: false,
  devIndicators: false,
  async rewrites() {
    return ["/api/:path*", "/oauth2/:path*", "/login/oauth2/:path*", "/logout"].map(source => ({ source, destination: `${backend}${source}` }));
  },
};
export default nextConfig;
