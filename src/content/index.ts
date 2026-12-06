import { cacheLife, cacheTag } from "next/cache";
import { hasSupabase, mediaUrl } from "@/lib/supabase/env";
import { club } from "./club";
import {
  rowToGalleryItem,
  rowToMatch,
  rowToPlayer,
  rowToTournamentResult,
  rowToTournamentUpdate,
  type MatchRow,
  type MediaRow,
  type PlayerRow,
  type TournamentRow,
} from "./db";
import { productionContent } from "./production";
import { sampleContent } from "./sample";
import type { ClubContent, TournamentResult } from "./types";

/**
 * "production" serves real club content. "sample" serves the clearly marked
 * preview data. Defaults to sample until the club's content is entered.
 * It also controls search-engine indexing (see robots.ts).
 */
export const contentSource: "production" | "sample" =
  process.env.CONTENT_SOURCE === "production" ? "production" : "sample";

export const isSampleContent = contentSource === "sample";

/** Typed content files. Articles, the club story, history and the owner card always come from here. */
const fileContent: ClubContent = contentSource === "production" ? productionContent : sampleContent;

/** Cache tag for everything the admin dashboard edits. Server actions refresh it after each change. */
export const CONTENT_TAG = "club-content";

/**
 * All club content. When Supabase is configured, fixtures, results, players,
 * tournaments and gallery photos come from the database the admin dashboard
 * edits. Cached and refreshed whenever the dashboard saves a change.
 */
export async function getContent(): Promise<ClubContent> {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("hours");
  if (!hasSupabase) return fileContent;
  return loadFromDatabase();
}

async function loadFromDatabase(): Promise<ClubContent> {
  const { createPublicClient } = await import("@/lib/supabase/public");
  const db = createPublicClient();
  const [players, matches, tournaments, media] = await Promise.all([
    db.from("players").select("*").order("sort_order").order("name"),
    db.from("matches").select("*").order("starts_at"),
    db.from("tournaments").select("*").order("starts_on", { ascending: true, nullsFirst: false }),
    db.from("media").select("*").order("taken_on", { ascending: false, nullsFirst: false }).order("created_at", { ascending: false }).limit(24),
  ]);
  const failed = [players, matches, tournaments, media].find((r) => r.error);
  if (failed?.error) throw new Error(`Could not load club content: ${failed.error.message}`);

  const tRows = (tournaments.data ?? []) as TournamentRow[];
  const results = tRows
    .map(rowToTournamentResult)
    .filter((t): t is TournamentResult => Boolean(t))
    .sort((a, b) => b.season.localeCompare(a.season));
  const gallery = ((media.data ?? []) as MediaRow[]).map((r) => rowToGalleryItem(r, mediaUrl));

  return {
    ...fileContent,
    players: ((players.data ?? []) as PlayerRow[]).map((r) => rowToPlayer(r, mediaUrl)),
    matches: ((matches.data ?? []) as MatchRow[]).map((r) => rowToMatch(r, club.timeZone)),
    tournaments: results,
    tournamentUpdates: tRows.filter((t) => t.status !== "completed").map(rowToTournamentUpdate),
    gallery,
  };
}

export async function getMatch(slug: string) {
  return (await getContent()).matches.find((m) => m.slug === slug);
}

export async function getPlayer(slug: string) {
  return (await getContent()).players.find((p) => p.slug === slug);
}

export async function getArticle(slug: string) {
  return (await getContent()).articles.find((a) => a.slug === slug);
}

export async function getArticlesNewestFirst() {
  return [...(await getContent()).articles].sort((a, b) => b.date.localeCompare(a.date));
}
