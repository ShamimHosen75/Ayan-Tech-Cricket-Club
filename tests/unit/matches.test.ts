import { describe, expect, it } from "vitest";
import { getLatestResult, getNextFixture, getPast, getUpcoming, isAwaitingResult, MATCH_DAY_WINDOW_MS } from "@/lib/matches";
import { formatMatchDate, formatMatchTime, matchDateParts } from "@/lib/time";
import type { Match } from "@/content/types";
import { sampleContent } from "@/content/sample";

const m = (slug: string, startsAt: string, status: Match["status"] = "scheduled"): Match => ({ slug, opponent: { name: slug }, startsAt, status });
const t = (iso: string) => Date.parse(iso);

describe("next fixture", () => {
  const matches = [
    m("late-night", "2026-12-14T00:30:00+06:00"),
    m("afternoon", "2026-12-14T14:30:00+06:00"),
    m("postponed", "2026-12-13T10:00:00+06:00", "postponed"),
    m("cancelled", "2026-12-13T12:00:00+06:00", "cancelled"),
  ];

  it("picks the earliest scheduled match, ignoring postponed and cancelled ones", () => {
    expect(getNextFixture(matches, t("2026-12-13T09:00:00+06:00"))?.slug).toBe("late-night");
  });

  it("is correct either side of midnight in the club time zone", () => {
    // 23:59 Dhaka on the 13th (17:59 UTC): the 00:30 match is next.
    expect(getNextFixture(matches, t("2026-12-13T23:59:00+06:00"))?.slug).toBe("late-night");
    // 00:01 Dhaka on the 14th (18:01 UTC on the 13th): still next, it starts in 29 minutes.
    expect(getNextFixture(matches, t("2026-12-14T00:01:00+06:00"))?.slug).toBe("late-night");
  });

  it("keeps a started match as next during its match-day window, then moves on", () => {
    const start = t("2026-12-14T00:30:00+06:00");
    expect(getNextFixture(matches, start + MATCH_DAY_WINDOW_MS - 1)?.slug).toBe("late-night");
    expect(getNextFixture(matches, start + MATCH_DAY_WINDOW_MS)?.slug).toBe("afternoon");
  });

  it("returns nothing when no fixture is scheduled", () => {
    expect(getNextFixture([m("p", "2027-01-01T10:00:00+06:00", "postponed")], t("2026-12-01T00:00:00Z"))).toBeUndefined();
    expect(getNextFixture([], Date.now())).toBeUndefined();
  });
});

describe("latest result", () => {
  it("picks the most recent completed match only", () => {
    const list = [
      m("old", "2026-11-01T14:30:00+06:00", "completed"),
      m("new", "2026-11-20T14:30:00+06:00", "completed"),
      m("abandoned", "2026-11-25T14:30:00+06:00", "abandoned"),
    ];
    expect(getLatestResult(list, t("2026-12-01T00:00:00Z"))?.slug).toBe("new");
    expect(getLatestResult([], Date.now())).toBeUndefined();
  });

  it("uses the sample data as expected on 6 December 2026", () => {
    const now = t("2026-12-06T12:00:00+06:00");
    expect(getNextFixture(sampleContent.matches, now)?.slug).toBe("2026-12-13-northfield-cc");
    expect(getLatestResult(sampleContent.matches, now)?.slug).toBe("2026-11-29-riverside-cc");
  });
});

describe("upcoming and results lists", () => {
  const now = t("2026-12-06T12:00:00+06:00");
  it("lists postponed matches under upcoming with the scheduled ones", () => {
    expect(getUpcoming(sampleContent.matches, now).map((x) => x.status)).toEqual(["scheduled", "scheduled", "postponed"]);
  });
  it("lists completed, cancelled and abandoned matches under results, newest first", () => {
    expect(getPast(sampleContent.matches, now).map((x) => x.status)).toEqual(["completed", "completed", "cancelled", "abandoned"]);
  });
  it("flags a scheduled match without a result once its window passes", () => {
    const old = m("old", "2026-11-01T14:30:00+06:00");
    expect(isAwaitingResult(old, now)).toBe(true);
    expect(getPast([old], now)).toHaveLength(1);
  });
});

describe("dates in the club time zone", () => {
  it("shows a 00:30 Dhaka start on the correct day, not the UTC day", () => {
    const iso = "2026-12-14T00:30:00+06:00"; // 18:30 UTC on 13 Dec
    expect(formatMatchDate(iso)).toBe("Mon 14 Dec 2026");
    expect(formatMatchTime(iso)).toBe("12:30 AM");
  });
  it("formats afternoon starts", () => {
    expect(formatMatchDate("2026-12-13T14:30:00+06:00")).toBe("Sun 13 Dec 2026");
    expect(matchDateParts("2026-12-13T14:30:00+06:00").time).toBe("2:30 PM");
  });
  it("converts times stored with another offset", () => {
    expect(formatMatchTime("2026-12-13T08:30:00Z")).toBe("2:30 PM");
  });
});
