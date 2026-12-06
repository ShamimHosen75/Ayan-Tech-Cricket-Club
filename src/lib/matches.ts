import type { Match } from "@/content/types";

/**
 * A scheduled match stays "next" for this long after its start time, so
 * match-day visitors still see it until the result is entered.
 */
export const MATCH_DAY_WINDOW_MS = 8 * 60 * 60 * 1000;

const start = (m: Match) => new Date(m.startsAt).getTime();

/** Earliest scheduled match that has not finished its match-day window. Postponed matches are never "next". */
export function getNextFixture(matches: Match[], now: number): Match | undefined {
  return matches
    .filter((m) => m.status === "scheduled" && start(m) + MATCH_DAY_WINDOW_MS > now)
    .sort((a, b) => start(a) - start(b))[0];
}

/** Most recent completed match that has started. */
export function getLatestResult(matches: Match[], now: number): Match | undefined {
  return matches
    .filter((m) => m.status === "completed" && start(m) <= now)
    .sort((a, b) => start(b) - start(a))[0];
}

/** Scheduled matches still ahead plus postponed ones, soonest first. */
export function getUpcoming(matches: Match[], now: number): Match[] {
  return matches
    .filter(
      (m) =>
        (m.status === "scheduled" && start(m) + MATCH_DAY_WINDOW_MS > now) ||
        (m.status === "postponed" && start(m) + MATCH_DAY_WINDOW_MS > now),
    )
    .sort((a, b) => start(a) - start(b));
}

/** Everything else that is in the past (including scheduled matches awaiting a result), newest first. */
export function getPast(matches: Match[], now: number): Match[] {
  const upcoming = new Set(getUpcoming(matches, now).map((m) => m.slug));
  return matches.filter((m) => !upcoming.has(m.slug)).sort((a, b) => start(b) - start(a));
}

/** True for a scheduled match whose window has passed without a result. */
export function isAwaitingResult(m: Match, now: number) {
  return m.status === "scheduled" && start(m) + MATCH_DAY_WINDOW_MS <= now;
}
