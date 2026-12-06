import Link from "next/link";
import { ArrowIcon } from "@/components/Icons";
import Image from "next/image";
import { Crest } from "@/components/Crest";
import { PlayerCard } from "@/components/PlayerCard";
import { getContent, isSampleContent } from "@/content";
import { ROLE_FILTERS } from "@/components/SquadGrid";


/** How many players the home page previews. The full list lives on /squad. */
export const HOME_SQUAD_LIMIT = 15;

/** Team management plus a squad preview, with a button to the full squad. */
export async function HomeTeam() {
  const content = await getContent();
  const players = content.players;
  const owner = content.about.owner;
  if (!players.length && !owner) return null;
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
        <div className={`team-grid${owner ? "" : " no-owner"}`}>
          {owner && (
            <aside className="mgmt on-dark" aria-labelledby="mgmt-heading">
              <h3 id="mgmt-heading">Team management</h3>
              <div className="owner-card">
                <div className="owner-photo">
                  {owner.photo ? (
                    <Image src={owner.photo.src} alt={owner.photo.alt} width={owner.photo.width} height={owner.photo.height} sizes="120px" />
                  ) : (
                    <Crest size={72} decorative className="owner-crest" />
                  )}
                </div>
                <p className="owner-name">{owner.name}</p>
                <p className="owner-title">{owner.title ?? "Team Owner & Manager"}</p>
              </div>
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
