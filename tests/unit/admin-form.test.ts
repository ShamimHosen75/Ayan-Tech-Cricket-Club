import { describe, expect, it } from "vitest";
import {
  ballsToOvers,
  buildInnings,
  oversToBalls,
  parseStats,
  slugify,
  statsToText,
  uniqueSlug,
  utcToZonedFields,
  zonedLocalToUtcIso,
} from "@/lib/admin/form";

describe("overs", () => {
  it("converts overs notation to legal balls and back", () => {
    expect(oversToBalls("18.4")).toBe(112);
    expect(oversToBalls("20")).toBe(120);
    expect(oversToBalls("7.4", 8)).toBe(60);
    expect(ballsToOvers(112)).toBe("18.4");
    expect(ballsToOvers(120)).toBe("20");
  });
  it("rejects impossible overs", () => {
    expect(oversToBalls("18.6")).toBeNaN();
    expect(oversToBalls("abc")).toBeNaN();
    expect(oversToBalls("18.45")).toBeNaN();
  });
});

describe("dates in the club time zone", () => {
  it("turns a Dhaka date and time into UTC", () => {
    expect(zonedLocalToUtcIso("2026-12-13", "14:30", "Asia/Dhaka")).toBe("2026-12-13T08:30:00.000Z");
    expect(zonedLocalToUtcIso("2026-12-14", "02:00", "Asia/Dhaka")).toBe("2026-12-13T20:00:00.000Z");
  });
  it("handles daylight saving zones", () => {
    expect(zonedLocalToUtcIso("2026-07-01", "12:00", "Europe/London")).toBe("2026-07-01T11:00:00.000Z");
  });
  it("round-trips back to form fields", () => {
    expect(utcToZonedFields("2026-12-13T20:00:00.000Z", "Asia/Dhaka")).toEqual({ date: "2026-12-14", time: "02:00" });
  });
  it("rejects missing values", () => {
    expect(zonedLocalToUtcIso("", "14:30", "Asia/Dhaka")).toBeNull();
    expect(zonedLocalToUtcIso("2026-12-13", "", "Asia/Dhaka")).toBeNull();
  });
});

describe("slugs", () => {
  it("makes URL-safe slugs", () => {
    expect(slugify("Northfield CC")).toBe("northfield-cc");
    expect(slugify("  Rafi  Ahmed! ")).toBe("rafi-ahmed");
    expect(slugify("আয়ান")).toBe("item");
  });
  it("avoids slugs already in use", () => {
    expect(uniqueSlug("rafi-ahmed", [])).toBe("rafi-ahmed");
    expect(uniqueSlug("rafi-ahmed", ["rafi-ahmed", "rafi-ahmed-2"])).toBe("rafi-ahmed-3");
  });
});

describe("stats", () => {
  it("parses Label: value lines", () => {
    expect(parseStats("Matches: 12\nRuns: 386\nnonsense\nHighest: 71*")).toEqual([
      { label: "Matches", value: "12" },
      { label: "Runs", value: "386" },
      { label: "Highest", value: "71*" },
    ]);
    expect(statsToText([{ label: "Runs", value: "386" }])).toBe("Runs: 386");
  });
});

describe("buildInnings", () => {
  const row = (side: string, runs: string, wickets: string, overs: string) => ({ side, runs, wickets, overs });

  it("builds both innings and skips empty rows", () => {
    const r = buildInnings([row("opponent", "141", "6", "20"), row("club", "142", "4", "18.4")], 6);
    expect(r).toEqual({
      innings: [
        { battingSide: "opponent", runs: 141, wickets: 6, legalBalls: 120 },
        { battingSide: "club", runs: 142, wickets: 4, legalBalls: 112 },
      ],
    });
    expect(buildInnings([row("club", "61", "2", "7.3"), row("opponent", "", "", "")], 6)).toEqual({
      innings: [{ battingSide: "club", runs: 61, wickets: 2, legalBalls: 45 }],
    });
  });

  it("keeps an existing scorecard for the same side", () => {
    const batting = [{ name: "Rafi Ahmed", dismissal: "not out", runs: 50 }];
    const r = buildInnings([row("club", "160", "7", "20")], 6, [{ battingSide: "club", runs: 150, wickets: 7, legalBalls: 120, batting }]);
    expect("innings" in r && r.innings[0].batting).toEqual(batting);
  });

  it("explains mistakes", () => {
    expect(buildInnings([row("club", "100", "11", "20")], 6)).toEqual({ error: "First innings: wickets must be between 0 and 10." });
    expect(buildInnings([row("club", "100", "5", "19.6")], 6)).toMatchObject({ error: expect.stringContaining("18.4") });
    expect(buildInnings([row("club", "100", "5", "20"), row("club", "90", "5", "20")], 6)).toMatchObject({ error: expect.stringContaining("different batting side") });
  });
});
