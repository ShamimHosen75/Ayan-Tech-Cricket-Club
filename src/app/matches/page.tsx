import type { Metadata } from "next";
import { MatchesView } from "@/components/MatchesView";
import { canonical } from "@/lib/site";

export const metadata: Metadata = {
  title: "Upcoming matches",
  description: "Upcoming fixtures for Ayan Tech Cricket Club, with dates, times, venues and formats.",
  ...canonical("/matches"),
};

export default function MatchesPage() {
  return <MatchesView view="upcoming" />;
}
