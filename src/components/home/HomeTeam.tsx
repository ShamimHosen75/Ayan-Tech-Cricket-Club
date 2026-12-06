import Link from "next/link";
import { ArrowIcon } from "@/components/Icons";
import { PlayerCard } from "@/components/PlayerCard";
import { content, isSampleContent } from "@/content";
import type { PlayerRole } from "@/content/types";

const ROLES: { role: PlayerRole; label: string }[] = [
  { role: "Batter", label: "Batters" },
  { role: "Bowler", label: "Bowlers" },
  { role: "All-rounder", label: "All-rounders" },
  { role: "Wicketkeeper", label: "Wicketkeepers" },
];

/** Team management plus a squad preview, with a button to the full squad. */
export function HomeTeam() {
  const players = content.players;
  const leaders = content.about.leadership ?? [];
  if (!players.length && !leaders.length) return null;
  const counts = ROLES.map((r) => ({ ...r, n: players.filter((p) => p.role === r.role).length })).filter((r) => r.n > 0);

  return (
    <section className="sec team-sec" aria-labelledby="squad-heading">
      <div className="wrap">
        <div className="sec-head">
          <div>
            <span className="eyebrow eyebrow-red">Team</span>
            <h2 id="squad-heading">Management and squad</h2>
          </div>
          {isSampleContent && <span className="sample-tag muted">Sample</span>}
        </div>
        <div className="team-grid">
          {leaders.length > 0 && (
            <aside className="mgmt on-dark" aria-labelledby="mgmt-heading">
              <h3 id="mgmt-heading">Team management</h3>
              <dl>
                {leaders.map((l) => (
                  <div key={l.role}>
                    <dt>{l.role}</dt>
                    <dd>{l.name}</dd>
                  </div>
                ))}
              </dl>
              {counts.length > 0 && (
                <ul className="role-counts" aria-label="Squad by role">
                  {counts.map((c) => (
                    <li key={c.role}>
                      <Link href={`/squad?role=${encodeURIComponent(c.role)}`}>
                        <span className="num">{c.n}</span> {c.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </aside>
          )}
          {players.length > 0 && (
            <div className="team-players">
              <div className="grid grid-4 team-cards">
                {players.slice(0, 4).map((p) => <PlayerCard key={p.slug} player={p} />)}
              </div>
              <Link href="/squad" className="btn btn-navy team-all">
                See all squad <ArrowIcon />
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
