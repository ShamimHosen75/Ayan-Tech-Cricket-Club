import type { Extras, Innings, Match } from "@/content/types";

/**
 * Formats a count of legal deliveries as cricket overs.
 * 112 legal balls in a six-ball format -> "18.4" (18 overs and 4 balls).
 */
export function formatOvers(legalBalls: number, ballsPerOver = 6): string {
  if (!Number.isInteger(legalBalls) || legalBalls < 0) {
    throw new RangeError(`legalBalls must be a non-negative integer, got ${legalBalls}`);
  }
  const overs = Math.floor(legalBalls / ballsPerOver);
  const balls = legalBalls % ballsPerOver;
  return balls === 0 ? String(overs) : `${overs}.${balls}`;
}

/** "164/7", or "158 all out" when ten wickets have fallen. */
export function formatScore(innings: Pick<Innings, "runs" | "wickets">): string {
  return innings.wickets >= 10 ? `${innings.runs} all out` : `${innings.runs}/${innings.wickets}`;
}

export function economy(runs: number, legalBalls: number, ballsPerOver = 6): string {
  if (legalBalls === 0) return "–";
  return (runs / (legalBalls / ballsPerOver)).toFixed(2);
}

export function strikeRate(runs: number, balls?: number): string {
  if (!balls) return "–";
  return ((runs * 100) / balls).toFixed(1);
}

export function extrasTotal(extras?: Extras): number {
  if (!extras) return 0;
  return (extras.byes ?? 0) + (extras.legByes ?? 0) + (extras.wides ?? 0) + (extras.noBalls ?? 0) + (extras.penalties ?? 0);
}

export function extrasBreakdown(extras?: Extras): string {
  if (!extras) return "0";
  const parts = [
    ["b", extras.byes],
    ["lb", extras.legByes],
    ["w", extras.wides],
    ["nb", extras.noBalls],
    ["pen", extras.penalties],
  ]
    .filter(([, v]) => v)
    .map(([k, v]) => `${k} ${v}`);
  const total = extrasTotal(extras);
  return parts.length ? `${total} (${parts.join(", ")})` : String(total);
}

export type SideScore = { score: string; overs: string };

/** The score line for one side, or undefined when that side did not bat. */
export function sideScore(match: Match, side: "club" | "opponent"): SideScore | undefined {
  const inns = match.innings?.filter((i) => i.battingSide === side) ?? [];
  if (!inns.length) return undefined;
  const bpo = match.ballsPerOver ?? 6;
  // Multi-innings matches: show each innings, e.g. "212 & 98/3".
  return {
    score: inns.map(formatScore).join(" & "),
    overs: inns.map((i) => `${formatOvers(i.legalBalls, bpo)} ov`).join(" & "),
  };
}

export function hasScorecard(match: Match): boolean {
  return !!match.innings?.some((i) => (i.batting?.length ?? 0) > 0 || (i.bowling?.length ?? 0) > 0);
}
