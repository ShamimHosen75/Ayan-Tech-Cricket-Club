/**
 * Pure helpers that turn dashboard form fields into database values.
 * Kept free of framework code so they are unit tested.
 */
import type { Innings } from "@/content/types";

export type FormState = { status: "idle" } | { status: "error"; message: string } | { status: "ok"; message: string };

export const text = (fd: FormData, name: string) => String(fd.get(name) ?? "").trim();
export const optText = (fd: FormData, name: string) => text(fd, name) || null;

export function optInt(fd: FormData, name: string): number | null {
  const v = text(fd, name);
  if (!v) return null;
  const n = Number(v);
  return Number.isInteger(n) ? n : NaN;
}

/** "Northfield CC" → "northfield-cc". Falls back to "item" for text with no letters or digits. */
export function slugify(value: string) {
  const s = value
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return s || "item";
}

/** Picks the first slug not in use: base, base-2, base-3 … */
export function uniqueSlug(base: string, taken: Iterable<string>) {
  const used = new Set(taken);
  if (!used.has(base)) return base;
  for (let i = 2; ; i++) if (!used.has(`${base}-${i}`)) return `${base}-${i}`;
}

/**
 * Cricket overs notation to legal balls: "18.4" with 6-ball overs is 112.
 * Returns NaN for impossible values such as "18.7".
 */
export function oversToBalls(overs: string, ballsPerOver = 6): number {
  const v = overs.trim();
  if (!/^\d+(\.\d)?$/.test(v)) return NaN;
  const [whole, part = "0"] = v.split(".");
  const balls = Number(part);
  if (balls >= ballsPerOver) return NaN;
  return Number(whole) * ballsPerOver + balls;
}

export function ballsToOvers(balls: number, ballsPerOver = 6): string {
  const whole = Math.floor(balls / ballsPerOver);
  const rest = balls % ballsPerOver;
  return rest ? `${whole}.${rest}` : String(whole);
}

/** UTC offset in minutes of a time zone at an instant. */
function offsetMinutes(instant: number, timeZone: string) {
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
      .formatToParts(new Date(instant))
      .map((p) => [p.type, p.value]),
  );
  const local = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute, +parts.second);
  return Math.round((local - Math.floor(instant / 1000) * 1000) / 60000);
}

/** A local date ("2026-12-13") and time ("14:30") in the club's time zone, as a UTC ISO string. */
export function zonedLocalToUtcIso(date: string, time: string, timeZone: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) return null;
  const guess = Date.parse(`${date}T${time}:00Z`);
  if (Number.isNaN(guess)) return null;
  let utc = guess - offsetMinutes(guess, timeZone) * 60000;
  utc = guess - offsetMinutes(utc, timeZone) * 60000;
  return new Date(utc).toISOString();
}

/** The local date and time fields for an instant, for pre-filling the form. */
export function utcToZonedFields(iso: string, timeZone: string) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    })
      .formatToParts(new Date(iso))
      .map((p) => [p.type, p.value]),
  );
  return { date: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}` };
}

/** "Matches: 12" per line → [{ label: "Matches", value: "12" }]. Lines without a colon are skipped. */
export function parseStats(input: string) {
  return input
    .split("\n")
    .map((line) => {
      const i = line.indexOf(":");
      if (i < 1) return null;
      const label = line.slice(0, i).trim();
      const value = line.slice(i + 1).trim();
      return label && value ? { label, value } : null;
    })
    .filter((s): s is { label: string; value: string } => Boolean(s));
}

export const statsToText = (stats: { label: string; value: string }[] | null | undefined) =>
  (stats ?? []).map((s) => `${s.label}: ${s.value}`).join("\n");

type InningsInput = { side: string; runs: string; wickets: string; overs: string };

/**
 * Builds the innings list from the two score rows on the result form. A row
 * with no runs is skipped. Scorecard rows (batting, bowling, extras) already
 * saved for the same batting side are kept, so editing a score never wipes them.
 */
export function buildInnings(
  rows: InningsInput[],
  ballsPerOver: number,
  existing: Innings[] = [],
): { innings: Innings[] } | { error: string } {
  const out: Innings[] = [];
  for (const [i, row] of rows.entries()) {
    if (!row.runs.trim()) continue;
    const label = i === 0 ? "First innings" : "Second innings";
    const side = row.side === "opponent" ? "opponent" : "club";
    const runs = Number(row.runs);
    const wickets = row.wickets.trim() ? Number(row.wickets) : 0;
    if (!Number.isInteger(runs) || runs < 0) return { error: `${label}: runs must be a whole number.` };
    if (!Number.isInteger(wickets) || wickets < 0 || wickets > 10) return { error: `${label}: wickets must be between 0 and 10.` };
    const legalBalls = oversToBalls(row.overs || "0", ballsPerOver);
    if (Number.isNaN(legalBalls)) return { error: `${label}: write overs like 18.4 (18 overs and 4 balls).` };
    const previous = existing.find((e) => e.battingSide === side);
    out.push({
      ...(previous ? { extras: previous.extras, batting: previous.batting, bowling: previous.bowling } : {}),
      battingSide: side,
      runs,
      wickets,
      legalBalls,
    });
  }
  if (out.length === 2 && out[0].battingSide === out[1].battingSide) {
    return { error: "Each team bats once: pick a different batting side for the second innings." };
  }
  return { innings: out };
}
