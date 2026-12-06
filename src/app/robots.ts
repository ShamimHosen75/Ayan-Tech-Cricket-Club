import type { MetadataRoute } from "next";
import { isSampleContent } from "@/content";
import { siteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  // Keep previews with sample data out of search engines.
  if (isSampleContent || !siteUrl) return { rules: { userAgent: "*", disallow: "/" } };
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${siteUrl}/sitemap.xml` };
}
