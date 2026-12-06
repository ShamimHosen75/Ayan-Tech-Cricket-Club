import { club } from "@/content/club";

/** Production URL: NEXT_PUBLIC_SITE_URL if set, otherwise club.siteUrl. */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || club.siteUrl).replace(/\/$/, "");

/** Canonical path metadata, only when the production domain is configured. */
export function canonical(path: string) {
  return siteUrl ? { alternates: { canonical: path } } : {};
}

/** Cache Components needs at least one param at build time; an unknown placeholder renders 404. */
export function staticSlugs(items: { slug: string }[]) {
  return items.length ? items.map((i) => ({ slug: i.slug })) : [{ slug: "__none__" }];
}
