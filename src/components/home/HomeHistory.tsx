import { getContent, isSampleContent } from "@/content";

/** Club history timeline and confirmed tournament finishes. Hidden until the club supplies them. */
export async function HomeHistory() {
  const content = await getContent();
  const history = content.history ?? [];
  const tournaments = content.tournaments ?? [];
  if (!history.length && !tournaments.length) return null;
  return (
    <section className="sec history-sec on-dark" aria-labelledby="history-heading">
      <div className="wrap">
        <div className="sec-head">
          <div>
            <span className="eyebrow">Heritage</span>
            <h2 id="history-heading">History and tournament success</h2>
          </div>
          {isSampleContent && <span className="sample-tag" style={{ color: "var(--willow)" }}>Sample</span>}
        </div>
        <div className="history-grid">
          {history.length > 0 && (
            <div>
              <h3 className="history-sub">Club history</h3>
              <ol className="timeline">
                {history.map((h, i) => (
                  <li key={i}>
                    <span className="tl-year num">{h.year}</span>
                    <div>
                      <b>{h.title}</b>
                      {h.text && <p className="muted">{h.text}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          )}
          {tournaments.length > 0 && (
            <div>
              <h3 className="history-sub">Tournament record</h3>
              <ul className="honours" role="list">
                {tournaments.map((t, i) => (
                  <li key={i} className="honour tilt">
                    <span className="honour-finish">{t.finish}</span>
                    <b>{t.tournament}</b>
                    <span className="muted">{t.season}</span>
                    {t.note && <small className="muted">{t.note}</small>}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
