import { getContent } from "@/content";
import type { TournamentUpdate } from "@/content/types";
import { formatArticleDate } from "@/lib/time";

function dates(t: TournamentUpdate) {
  if (!t.startsOn) return undefined;
  const start = formatArticleDate(t.startsOn);
  return t.endsOn && t.endsOn !== t.startsOn ? `${start} to ${formatArticleDate(t.endsOn)}` : start;
}

/** Upcoming and in-progress tournaments with their latest update, edited from the admin dashboard. Hidden when there are none. */
export async function HomeTournaments() {
  const list = (await getContent()).tournamentUpdates ?? [];
  if (!list.length) return null;
  return (
    <section className="sec tour-sec" aria-labelledby="tour-heading">
      <div className="wrap">
        <div className="sec-head">
          <div>
            <span className="eyebrow eyebrow-red">Tournaments</span>
            <h2 id="tour-heading">Tournament updates</h2>
          </div>
        </div>
        <ul className="tour-list" role="list">
          {list.map((t) => {
            const when = dates(t);
            return (
              <li key={t.id} className="tour-card">
                <span className={`tour-status tour-${t.status}`}>{t.status === "ongoing" ? "In progress" : "Upcoming"}</span>
                <h3>{t.name}</h3>
                <p className="tour-meta">
                  {[t.season, when, t.venue].filter(Boolean).join(" · ")}
                </p>
                {t.details?.map((p, i) => <p key={i} className="tour-text">{p}</p>)}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
