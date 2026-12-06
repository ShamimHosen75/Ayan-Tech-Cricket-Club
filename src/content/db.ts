/**
 * Converts database rows (edited in the admin dashboard) into the content
 * model the public pages already use. Pure functions, so they are unit tested.
 */
import type {
  GalleryItem,
  Innings,
  Match,
  MatchStatus,
  Player,
  PlayerRole,
  TournamentResult,
  TournamentStatus,
  TournamentUpdate,
} from "./types";

export type PlayerRow = {
  id: string;
  slug: string;
  name: string;
  role: PlayerRole;
  jersey_number: number | null;
  photo_path: string | null;
  photo_width: number | null;
  photo_height: number | null;
  batting_style: string | null;
  bowling_style: string | null;
  bio: string | null;
  stats: { label: string; value: string }[] | null;
  stats_label: string | null;
  sort_order: number;
};

export type MatchRow = {
  id: string;
  slug: string;
  opponent_name: string;
  opponent_abbr: string | null;
  starts_at: string;
  status: MatchStatus;
  format: string | null;
  competition: string | null;
  venue: string | null;
  status_note: string | null;
  balls_per_over: number;
  summary: string | null;
  result: string | null;
  innings: Innings[] | null;
  report_slug: string | null;
};

export type TournamentRow = {
  id: string;
  name: string;
  season: string;
  status: TournamentStatus;
  starts_on: string | null;
  ends_on: string | null;
  venue: string | null;
  details: string | null;
  finish: string | null;
};

export type MediaRow = {
  id: string;
  kind: "match" | "story";
  title: string;
  caption: string | null;
  taken_on: string | null;
  path: string;
  width: number;
  height: number;
  alt: string;
  created_at: string;
};

const opt = <T,>(v: T | null | undefined): T | undefined => (v === null || v === "" ? undefined : v);

/** Splits text on blank lines into paragraphs. Returns undefined when empty. */
export function paragraphs(text: string | null | undefined): string[] | undefined {
  const list = (text ?? "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  return list.length ? list : undefined;
}

/**
 * Offset of a time zone at a given instant, as "+06:00". Keeps ISO strings in
 * the club's local offset so date formatting matches the content files.
 */
export function toZonedIso(utcIso: string, timeZone: string): string {
  const date = new Date(utcIso);
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })
      .formatToParts(date)
      .map((p) => [p.type, p.value]),
  );
  const local = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute, +parts.second);
  const offsetMin = Math.round((local - Math.floor(date.getTime() / 1000) * 1000) / 60000);
  const sign = offsetMin >= 0 ? "+" : "-";
  const abs = Math.abs(offsetMin);
  const off = `${sign}${String(Math.floor(abs / 60)).padStart(2, "0")}:${String(abs % 60).padStart(2, "0")}`;
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:${parts.second}${off}`;
}

export function rowToPlayer(r: PlayerRow, url: (path: string) => string): Player {
  return {
    slug: r.slug,
    name: r.name,
    role: r.role,
    jerseyNumber: opt(r.jersey_number),
    photo:
      r.photo_path && r.photo_width && r.photo_height
        ? { src: url(r.photo_path), alt: `${r.name}, ${r.role.toLowerCase()}`, width: r.photo_width, height: r.photo_height }
        : undefined,
    battingStyle: opt(r.batting_style),
    bowlingStyle: opt(r.bowling_style),
    bio: paragraphs(r.bio),
    stats: r.stats?.length ? r.stats : undefined,
    statsLabel: opt(r.stats_label),
  };
}

export function rowToMatch(r: MatchRow, timeZone: string): Match {
  return {
    slug: r.slug,
    opponent: { name: r.opponent_name, abbreviation: opt(r.opponent_abbr) },
    startsAt: toZonedIso(r.starts_at, timeZone),
    status: r.status,
    format: opt(r.format),
    competition: opt(r.competition),
    venue: opt(r.venue),
    statusNote: opt(r.status_note),
    ballsPerOver: r.balls_per_over === 6 ? undefined : r.balls_per_over,
    summary: paragraphs(r.summary),
    result: opt(r.result),
    innings: r.innings?.length ? r.innings : undefined,
    reportSlug: opt(r.report_slug),
  };
}

export function rowToTournamentUpdate(r: TournamentRow): TournamentUpdate {
  return {
    id: r.id,
    name: r.name,
    season: opt(r.season),
    status: r.status,
    startsOn: opt(r.starts_on),
    endsOn: opt(r.ends_on),
    venue: opt(r.venue),
    details: paragraphs(r.details),
  };
}

/** Completed tournaments with an official finish become the honours list. */
export function rowToTournamentResult(r: TournamentRow): TournamentResult | undefined {
  if (r.status !== "completed" || !r.finish) return undefined;
  return { season: r.season, tournament: r.name, finish: r.finish, note: opt(r.details?.split(/\n\s*\n/)[0]?.trim()) };
}

export function rowToGalleryItem(r: MediaRow, url: (path: string) => string): GalleryItem {
  return {
    id: r.id,
    kind: r.kind,
    title: r.title,
    caption: opt(r.caption),
    date: opt(r.taken_on),
    photo: { src: url(r.path), alt: r.alt, width: r.width, height: r.height },
  };
}
