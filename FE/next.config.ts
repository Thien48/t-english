import type { NextConfig } from "next";
const backend = (process.env.BACKEND_URL ?? "http://localhost:8080").replace(/\/$/, "");
const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  async rewrites() {
    return ["/api/:path*", "/oauth2/:path*", "/login/oauth2/:path*", "/logout"].map(source => ({ source, destination: `${backend}${source}` }));
  },
};
export default nextConfig;
