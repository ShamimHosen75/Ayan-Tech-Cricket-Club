import "server-only";
import { club } from "@/content/club";
import type { MatchRow, PlayerRow, TournamentRow } from "@/content/db";
import type { MatchFormValues } from "@/components/admin/MatchForm";
import type { PlayerFormValues } from "@/components/admin/PlayerForm";
import type { TournamentFormValues } from "@/components/admin/TournamentForm";
import { mediaUrl } from "@/lib/supabase/env";
import { ballsToOvers, statsToText, utcToZonedFields } from "./form";

/** Request time, read outside components so render stays pure. */
export const currentTime = () => Date.now();

export function todayInClubZone() {
  return utcToZonedFields(new Date().toISOString(), club.timeZone).date;
}

export function matchToForm(m: MatchRow | null): MatchFormValues {
  const when = m ? utcToZonedFields(m.starts_at, club.timeZone) : { date: todayInClubZone(), time: "14:30" };
  const bpo = m?.balls_per_over ?? 6;
  const inn = (i: number) => {
    const x = m?.innings?.[i];
    const fallbackSide = i === 0 ? "club" : "opponent";
    return {
      side: x?.battingSide ?? (m?.innings?.[0] ? (m.innings[0].battingSide === "club" ? "opponent" : "club") : fallbackSide),
      runs: x ? String(x.runs) : "",
      wickets: x ? String(x.wickets) : "",
      overs: x ? ballsToOvers(x.legalBalls, bpo) : "",
    } as const;
  };
  return {
    id: m?.id,
    slug: m?.slug,
    opponent_name: m?.opponent_name ?? "",
    opponent_abbr: m?.opponent_abbr ?? "",
    date: when.date,
    time: when.time,
    status: m?.status ?? "scheduled",
    format: m?.format ?? "T20",
    competition: m?.competition ?? "",
    venue: m?.venue ?? "",
    status_note: m?.status_note ?? "",
    balls_per_over: bpo,
    summary: m?.summary ?? "",
    result: m?.result ?? "",
    innings: [inn(0), inn(1)],
    hasScorecard: Boolean(m?.innings?.some((x) => x.batting?.length || x.bowling?.length)),
  };
}

export function playerToForm(p: PlayerRow | null): PlayerFormValues {
  return {
    id: p?.id,
    name: p?.name ?? "",
    role: p?.role ?? "Batter",
    jersey_number: p?.jersey_number ?? null,
    batting_style: p?.batting_style ?? null,
    bowling_style: p?.bowling_style ?? null,
    bio: p?.bio ?? null,
    statsText: statsToText(p?.stats),
    stats_label: p?.stats_label ?? null,
    sort_order: p?.sort_order ?? 0,
    photo:
      p?.photo_path && p.photo_width && p.photo_height
        ? { path: p.photo_path, width: p.photo_width, height: p.photo_height, src: mediaUrl(p.photo_path) }
        : null,
  };
}

export function tournamentToForm(t: TournamentRow | null): TournamentFormValues {
  return {
    id: t?.id,
    name: t?.name ?? "",
    season: t?.season ?? "",
    status: t?.status ?? "upcoming",
    starts_on: t?.starts_on ?? "",
    ends_on: t?.ends_on ?? "",
    venue: t?.venue ?? "",
    details: t?.details ?? "",
    finish: t?.finish ?? "",
  };
}

const dateFmt = new Intl.DateTimeFormat("en-GB", { timeZone: club.timeZone, weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
export const formatAdminDate = (iso: string) => dateFmt.format(new Date(iso));
