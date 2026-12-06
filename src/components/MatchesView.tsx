import Link from "next/link";
import { getContent } from "@/content";
import { club } from "@/content/club";
import { getNow } from "@/lib/clock";
import { getPast, getUpcoming, isAwaitingResult } from "@/lib/matches";
import { EmptyState } from "./EmptyState";
import { MatchCard } from "./MatchCard";
import { PageHero } from "./PageHero";

/** Upcoming and Results share one page layout; each view has its own shareable URL. */
export async function MatchesView({ view }: { view: "upcoming" | "results" }) {
  const [now, content] = await Promise.all([getNow(), getContent()]);
  const list = view === "upcoming" ? getUpcoming(content.matches, now) : getPast(content.matches, now);
  return (
    <>
      <PageHero eyebrow="Fixtures and results" title="Matches" />
      <div className="tabbar">
        <nav className="wrap tabs" aria-label="Match views">
          <Link href="/matches" className="tab" aria-current={view === "upcoming" ? "page" : undefined}>Upcoming</Link>
          <Link href="/matches/results" className="tab" aria-current={view === "results" ? "page" : undefined}>Results</Link>
        </nav>
      </div>
      <div className="wrap sec" style={{ paddingTop: 36 }}>
        <h2 className="visually-hidden">{view === "upcoming" ? "Upcoming matches" : "Results"}</h2>
        {list.length ? (
          <div className="mlist">
            {list.map((m) => (
              <MatchCard key={m.slug} match={m} variant={view === "upcoming" ? "upcoming" : "result"} awaitingResult={isAwaitingResult(m, now)} />
            ))}
          </div>
        ) : view === "upcoming" ? (
          <EmptyState title="No upcoming fixtures">
            <p style={{ marginBottom: 16 }}>New dates appear here as soon as they are confirmed.</p>
            <Link href="/matches/results" className="link">See results</Link>
          </EmptyState>
        ) : (
          <EmptyState title="No results yet">
            <p>Results appear after the first completed match.</p>
          </EmptyState>
        )}
        <p className="muted" style={{ marginTop: 28, fontSize: 15 }}>All dates and times are {club.timeZoneLabel}.</p>
      </div>
    </>
  );
}
