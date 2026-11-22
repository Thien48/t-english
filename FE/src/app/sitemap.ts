import type { MetadataRoute } from "next";
import { publicPaths, siteOrigin } from "@/features/seo/public-routes";

/** Lists only public guest learning pages; signed-in, admin and API routes are never included. */
export default function sitemap(): MetadataRoute.Sitemap {
  const origin = siteOrigin();
  return publicPaths().map(path => ({ url: `${origin}${path}`, changeFrequency: "weekly", priority: path === "/guest" ? 1 : 0.8 }));
}
