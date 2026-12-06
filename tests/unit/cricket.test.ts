import { describe, expect, it } from "vitest";
import { economy, extrasBreakdown, formatOvers, formatScore, hasScorecard, sideScore, strikeRate } from "@/lib/cricket";
import { sampleContent } from "@/content/sample";
import type { Match } from "@/content/types";

describe("formatOvers", () => {
  it("shows complete overs without a ball count", () => {
    expect(formatOvers(120)).toBe("20");
    expect(formatOvers(0)).toBe("0");
  });
  it("shows 18 overs and 4 legal balls as 18.4", () => {
    expect(formatOvers(112)).toBe("18.4");
    expect(formatOvers(45)).toBe("7.3");
  });
  it("never shows a ball count of 6 or more in a six-ball over", () => {
    for (let b = 0; b < 200; b++) expect(Number(formatOvers(b).split(".")[1] ?? 0)).toBeLessThan(6);
  });
  it("supports other over lengths", () => {
    expect(formatOvers(17, 8)).toBe("2.1");
  });
  it("rejects invalid counts", () => {
    expect(() => formatOvers(-1)).toThrow(RangeError);
    expect(() => formatOvers(1.5)).toThrow(RangeError);
  });
});

describe("scores", () => {
  it("formats wickets and all out", () => {
    expect(formatScore({ runs: 164, wickets: 7 })).toBe("164/7");
    expect(formatScore({ runs: 98, wickets: 10 })).toBe("98 all out");
  });
  it("calculates economy and strike rate", () => {
    expect(economy(31, 24)).toBe("7.75");
    expect(economy(10, 0)).toBe("–");
    expect(strikeRate(42, 31)).toBe("135.5");
    expect(strikeRate(4)).toBe("–");
  });
  it("breaks down extras", () => {
    expect(extrasBreakdown({ byes: 2, legByes: 4, wides: 8, noBalls: 1 })).toBe("15 (b 2, lb 4, w 8, nb 1)");
    expect(extrasBreakdown()).toBe("0");
  });
  it("derives each side's score line from innings", () => {
    const m = sampleContent.matches.find((x) => x.slug === "2026-11-22-eastgate-cc")!;
    expect(sideScore(m, "club")).toEqual({ score: "142/4", overs: "18.4 ov" });
    expect(sideScore(m, "opponent")).toEqual({ score: "141/6", overs: "20 ov" });
  });
  it("reports a side that did not bat", () => {
    const m = sampleContent.matches.find((x) => x.slug === "2026-11-08-hillside-cc")!;
    expect(sideScore(m, "opponent")).toBeUndefined();
  });
  it("shows the scorecard only when innings details exist", () => {
    const base: Match = { slug: "x", opponent: { name: "X" }, startsAt: "2026-01-01T10:00:00+06:00", status: "completed" };
    expect(hasScorecard(base)).toBe(false);
    expect(hasScorecard({ ...base, innings: [{ battingSide: "club", runs: 1, wickets: 0, legalBalls: 6 }] })).toBe(false);
    expect(hasScorecard(sampleContent.matches.find((x) => x.slug === "2026-11-29-riverside-cc")!)).toBe(true);
  });
});

describe("sample scorecard integrity", () => {
  it("adds up: batting runs plus extras equal the total, bowling overs and wickets match", () => {
    const m = sampleContent.matches.find((x) => x.slug === "2026-11-29-riverside-cc")!;
    for (const inn of m.innings!) {
      const bat = inn.batting!.reduce((s, b) => s + b.runs, 0);
      const ex = inn.extras ?? {};
      expect(bat + (ex.byes ?? 0) + (ex.legByes ?? 0) + (ex.wides ?? 0) + (ex.noBalls ?? 0)).toBe(inn.runs);
      expect(inn.bowling!.reduce((s, b) => s + b.legalBalls, 0)).toBe(inn.legalBalls);
      expect(inn.bowling!.reduce((s, b) => s + b.runs, 0)).toBe(inn.runs - (ex.byes ?? 0) - (ex.legByes ?? 0));
    }
  });
});
