import { describe, expect, it } from "vitest";
import { paragraphs, rowToGalleryItem, rowToMatch, rowToPlayer, rowToTournamentResult, toZonedIso, type MatchRow, type TournamentRow } from "@/content/db";

const url = (p: string) => `https://cdn.test/${p}`;

describe("database rows to site content", () => {
  it("keeps match times in the club offset", () => {
    expect(toZonedIso("2026-12-13T08:30:00+00:00", "Asia/Dhaka")).toBe("2026-12-13T14:30:00+06:00");
  });

  it("maps a match and drops empty optional fields", () => {
    const row: MatchRow = {
      id: "1", slug: "2026-12-13-northfield-cc", opponent_name: "Northfield CC", opponent_abbr: null,
      starts_at: "2026-12-13T08:30:00+00:00", status: "scheduled", format: "T20", competition: "", venue: null,
      status_note: null, balls_per_over: 6, summary: "One.\n\nTwo.", result: null, innings: [], report_slug: null,
    };
    expect(rowToMatch(row, "Asia/Dhaka")).toEqual({
      slug: "2026-12-13-northfield-cc",
      opponent: { name: "Northfield CC", abbreviation: undefined },
      startsAt: "2026-12-13T14:30:00+06:00",
      status: "scheduled",
      format: "T20",
      competition: undefined,
      venue: undefined,
      statusNote: undefined,
      ballsPerOver: undefined,
      summary: ["One.", "Two."],
      result: undefined,
      innings: undefined,
      reportSlug: undefined,
    });
  });

  it("maps a player photo only when it has dimensions", () => {
    const base = { id: "1", slug: "rafi", name: "Rafi Ahmed", role: "Batter" as const, jersey_number: 7, batting_style: null, bowling_style: null, bio: null, stats: [], stats_label: null, sort_order: 0 };
    expect(rowToPlayer({ ...base, photo_path: "players/a.webp", photo_width: 800, photo_height: 1000 }, url).photo).toEqual({
      src: "https://cdn.test/players/a.webp", alt: "Rafi Ahmed, batter", width: 800, height: 1000,
    });
    expect(rowToPlayer({ ...base, photo_path: "players/a.webp", photo_width: null, photo_height: null }, url).photo).toBeUndefined();
  });

  it("lists only finished tournaments with a finish as honours", () => {
    const t: TournamentRow = { id: "1", name: "Winter Cup", season: "2025–26", status: "completed", starts_on: null, ends_on: null, venue: null, details: "Beat Lakeview in the final.\n\nMore.", finish: "Winners" };
    expect(rowToTournamentResult(t)).toEqual({ season: "2025–26", tournament: "Winter Cup", finish: "Winners", note: "Beat Lakeview in the final." });
    expect(rowToTournamentResult({ ...t, status: "upcoming" })).toBeUndefined();
    expect(rowToTournamentResult({ ...t, finish: null })).toBeUndefined();
  });

  it("maps gallery photos with their kind", () => {
    expect(rowToGalleryItem({ id: "m", kind: "story", title: "Nets", caption: null, taken_on: "2026-12-01", path: "gallery/x.webp", width: 2000, height: 1500, alt: "Nets", created_at: "" }, url)).toMatchObject({
      kind: "story", date: "2026-12-01", photo: { src: "https://cdn.test/gallery/x.webp", width: 2000, height: 1500 },
    });
  });

  it("splits paragraphs on blank lines", () => {
    expect(paragraphs("  ")).toBeUndefined();
    expect(paragraphs("a\nb\n\n c ")).toEqual(["a\nb", "c"]);
  });
});
