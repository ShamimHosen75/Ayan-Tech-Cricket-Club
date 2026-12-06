import { club } from "@/content/club";

function parts(iso: string, timeZone: string, opts: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("en-GB", { timeZone, ...opts }).formatToParts(new Date(iso));
}

function pick(p: Intl.DateTimeFormatPart[], type: Intl.DateTimeFormatPartTypes) {
  return p.find((x) => x.type === type)?.value ?? "";
}

/** Date pieces in the club's time zone, so a 00:30 start never shows the previous day. */
export function matchDateParts(iso: string, timeZone = club.timeZone) {
  const p = parts(iso, timeZone, { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  const t = parts(iso, timeZone, { hour: "numeric", minute: "2-digit", hour12: true });
  const hour = pick(t, "hour");
  const minute = pick(t, "minute");
  const period = pick(t, "dayPeriod").toUpperCase();
  return {
    weekday: pick(p, "weekday"),
    day: pick(p, "day"),
    month: pick(p, "month"),
    year: pick(p, "year"),
    time: `${hour}:${minute} ${period}`.trim(),
  };
}

/** "Sat 13 Dec 2026" */
export function formatMatchDate(iso: string, timeZone = club.timeZone) {
  const d = matchDateParts(iso, timeZone);
  return `${d.weekday} ${d.day} ${d.month} ${d.year}`;
}

/** "2:30 PM" */
export function formatMatchTime(iso: string, timeZone = club.timeZone) {
  return matchDateParts(iso, timeZone).time;
}

/** Article dates are calendar dates ("YYYY-MM-DD"), formatted without time-zone shifts. */
export function formatArticleDate(date: string, long = false) {
  const [y, m, d] = date.split("-").map(Number);
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    weekday: long ? "long" : undefined,
    day: "numeric",
    month: long ? "long" : "short",
    year: "numeric",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

/** "UTC+6" for the club's zone at the given instant. */
export function utcOffsetLabel(iso: string, timeZone = club.timeZone) {
  const p = parts(iso, timeZone, { timeZoneName: "shortOffset" });
  return pick(p, "timeZoneName").replace("GMT", "UTC") || "UTC";
}
