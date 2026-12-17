import type { MetadataRoute } from "next";
import { siteOrigin } from "@/lib/marketing-seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/baojia", "/xingcheng", "/api"] },
    sitemap: siteOrigin + "/sitemap.xml",
  };
}
