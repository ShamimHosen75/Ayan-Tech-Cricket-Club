import Link from "next/link";
import type { Player, PlayerRole } from "@/content/types";
import { EmptyState } from "./EmptyState";
import { PlayerCard } from "./PlayerCard";

export const ROLE_FILTERS: { slug: string; label: string; role?: PlayerRole }[] = [
  { slug: "all", label: "All" },
  { slug: "batters", label: "Batters", role: "Batter" },
  { slug: "bowlers", label: "Bowlers", role: "Bowler" },
  { slug: "all-rounders", label: "All-rounders", role: "All-rounder" },
  { slug: "wicketkeepers", label: "Wicketkeepers", role: "Wicketkeeper" },
];

/** Filters appear only once the squad is big enough for them to help. */
export const MIN_PLAYERS_FOR_FILTERS = 8;

export function SquadGrid({ players, roleSlug }: { players: Player[]; roleSlug: string }) {
  if (!players.length) {
    return (
      <EmptyState title="Squad coming soon">
        <p>Player profiles will appear here once the club publishes the squad.</p>
      </EmptyState>
    );
  }
  const showFilters = players.length >= MIN_PLAYERS_FOR_FILTERS;
  const active = (showFilters && ROLE_FILTERS.find((f) => f.slug === roleSlug)) || ROLE_FILTERS[0];
  const shown = active.role ? players.filter((p) => p.role === active.role) : players;
  return (
    <>
      {showFilters && (
        <nav aria-label="Filter by role" style={{ marginBottom: 20 }}>
          <ul className="chips" style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {ROLE_FILTERS.map((f) => (
              <li key={f.slug}>
                <Link href={f.slug === "all" ? "/squad" : `/squad?role=${f.slug}`} className="chip" aria-current={f.slug === active.slug ? "true" : undefined} scroll={false}>
                  {f.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
      <p className="muted" style={{ marginBottom: 18 }} aria-live="polite">
        Showing {shown.length} {shown.length === 1 ? "player" : "players"}
        {active.role ? ` · ${active.label}` : ""}
      </p>
      {shown.length ? (
        <div className="grid grid-4">
          {shown.map((p) => <PlayerCard key={p.slug} player={p} />)}
        </div>
      ) : (
        <EmptyState title={`No ${active.label.toLowerCase()} listed`} as="h3">
          <p><Link href="/squad" className="link">Show the full squad</Link></p>
        </EmptyState>
      )}
    </>
  );
}
