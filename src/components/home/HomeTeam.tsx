import Link from "next/link";
import { ArrowIcon } from "@/components/Icons";
import { PlayerCard } from "@/components/PlayerCard";
import { content, isSampleContent } from "@/content";
import { ROLE_FILTERS } from "@/components/SquadGrid";


/** How many players the home page previews. The full list lives on /squad. */
export const HOME_SQUAD_LIMIT = 15;

/** Team management plus a squad preview, with a button to the full squad. */
export function HomeTeam() {
  const players = content.players;
  const leaders = content.about.leadership ?? [];
  if (!players.length && !leaders.length) return null;
  const counts = ROLE_FILTERS.filter((f) => f.role).map((f) => ({ ...f, n: players.filter((p) => p.role === f.role).length })).filter((f) => f.n > 0);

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
                    <li key={c.slug}>
                      <Link href={`/squad?role=${c.slug}`}>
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
              <p className="team-swipe muted" aria-hidden="true">Swipe to see {Math.min(players.length, HOME_SQUAD_LIMIT)} players</p>
              <div className="team-cards">
                {players.slice(0, HOME_SQUAD_LIMIT).map((p) => <PlayerCard key={p.slug} player={p} />)}
              </div>
              <Link href="/squad" className="btn btn-navy team-all">
                See all squad{players.length > HOME_SQUAD_LIMIT ? ` (${players.length})` : ""} <ArrowIcon />
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
