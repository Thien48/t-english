import type { MetadataRoute } from "next";
import { privatePathPrefixes, siteOrigin } from "@/features/seo/public-routes";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: [...privatePathPrefixes] },
    sitemap: `${siteOrigin()}/sitemap.xml`,
  };
}
