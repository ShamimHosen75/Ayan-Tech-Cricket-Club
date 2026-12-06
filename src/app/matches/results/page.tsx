import type { Metadata } from "next";
import { MatchesView } from "@/components/MatchesView";
import { canonical } from "@/lib/site";

export const metadata: Metadata = {
  title: "Results",
  description: "Match results for Ayan Tech Cricket Club, with scores, overs and official result wording.",
  ...canonical("/matches/results"),
};

export default function ResultsPage() {
  return <MatchesView view="results" />;
}
