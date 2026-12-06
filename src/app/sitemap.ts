import type { MetadataRoute } from "next";
import { getContent } from "@/content";
import { siteUrl } from "@/lib/site";

const base = siteUrl || "http://localhost:3000";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const content = await getContent();
  const pages = ["", "/matches", "/matches/results", "/squad", "/news", "/about", "/join"];
  return [
    ...pages.map((p) => ({ url: `${base}${p}` })),
    ...content.matches.map((m) => ({ url: `${base}/matches/${m.slug}` })),
    ...content.players.map((p) => ({ url: `${base}/squad/${p.slug}` })),
    ...content.articles.map((a) => ({ url: `${base}/news/${a.slug}`, lastModified: a.date })),
  ];
}
