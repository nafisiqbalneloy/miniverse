import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: ["/", "/u/"], disallow: ["/dashboard", "/collection", "/series", "/settings", "/export", "/explore"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
