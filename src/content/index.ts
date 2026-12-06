import { productionContent } from "./production";
import { sampleContent } from "./sample";
import type { ClubContent } from "./types";

/**
 * "production" serves real club content. "sample" serves the clearly marked
 * preview data. Defaults to sample until the club's content is entered.
 */
export const contentSource: "production" | "sample" =
  process.env.CONTENT_SOURCE === "production" ? "production" : "sample";

export const isSampleContent = contentSource === "sample";

export const content: ClubContent =
  contentSource === "production" ? productionContent : sampleContent;

export function getMatch(slug: string) {
  return content.matches.find((m) => m.slug === slug);
}

export function getPlayer(slug: string) {
  return content.players.find((p) => p.slug === slug);
}

export function getArticle(slug: string) {
  return content.articles.find((a) => a.slug === slug);
}

export function getArticlesNewestFirst() {
  return [...content.articles].sort((a, b) => b.date.localeCompare(a.date));
}
