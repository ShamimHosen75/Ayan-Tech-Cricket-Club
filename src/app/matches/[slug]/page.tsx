import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BackIcon } from "@/components/Icons";
import { Scorecard } from "@/components/Scorecard";
import { Seam } from "@/components/Seam";
import { StatusLabel } from "@/components/StatusLabel";
import { ClubBadge, OpponentBadge } from "@/components/TeamBadge";
import { getArticle, getContent, getMatch } from "@/content";
import { club } from "@/content/club";
import { hasScorecard, sideScore } from "@/lib/cricket";
import { getNow } from "@/lib/clock";
import { isAwaitingResult } from "@/lib/matches";
import { canonical, staticSlugs } from "@/lib/site";
import { formatMatchDate, formatMatchTime, utcOffsetLabel } from "@/lib/time";

export async function generateStaticParams() {
  return staticSlugs((await getContent()).matches);
}

export async function generateMetadata({ params }: PageProps<"/matches/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const m = await getMatch(slug);
  if (!m) return {};
  const title = `${club.shortName} v ${m.opponent.name}, ${formatMatchDate(m.startsAt)}`;
  const description = m.result ?? `${[m.format, m.competition].filter(Boolean).join(" ")} at ${m.venue ?? "venue to be confirmed"}, ${formatMatchTime(m.startsAt)} ${club.timeZoneLabel}.`;
  return { title, description, openGraph: { title, description }, ...canonical(`/matches/${slug}`) };
}

export default async function MatchPage({ params }: PageProps<"/matches/[slug]">) {
  const { slug } = await params;
  const match = await getMatch(slug);
  if (!match) notFound();
  const now = await getNow();
  const awaiting = isAwaitingResult(match, now);
  const isFixture = match.status === "scheduled" && !awaiting;
  const isPast = !isFixture && match.status !== "postponed";
  const cs = sideScore(match, "club");
  const os = sideScore(match, "opponent");
  const report = match.reportSlug ? await getArticle(match.reportSlug) : undefined;
  const formatLine = [match.format, match.competition].filter(Boolean).join(" · ");
  const title = `${club.shortName} v ${match.opponent.name}`;

  return (
    <>
      <section className="hero on-dark" style={{ padding: "40px 0 64px" }}>
        <Seam className="detail-seam" />
        <div className="wrap" style={{ position: "relative" }}>
          <Link href={isPast ? "/matches/results" : "/matches"} className="link back-link">
            <BackIcon /> {isPast ? "All results" : "All matches"}
          </Link>
          <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", marginBottom: 18 }}>
            <span className="eyebrow" style={{ color: "var(--gold)" }}>
              <time dateTime={match.startsAt}>{formatMatchDate(match.startsAt)}</time>
              {formatLine ? ` · ${formatLine}` : ""}
            </span>
            <StatusLabel status={awaiting ? "pending" : match.status} />
          </div>
          <h1 style={{ fontSize: "clamp(34px, 5vw, 56px)", marginBottom: 24 }}>{title}</h1>

          {isPast && (cs || os) ? (
            <div className="detail-scores">
              {[
                { key: "c", badge: <ClubBadge size={56} />, name: club.shortName, s: cs, muted: false },
                { key: "o", badge: <OpponentBadge opponent={match.opponent} size={56} />, name: match.opponent.name, s: os, muted: true },
              ].map((r) => (
                <div key={r.key} className={`res-row${r.muted ? " lose" : ""}`} style={{ padding: "14px 0" }}>
                  <span style={{ display: "flex", gap: 12, alignItems: "center", minWidth: 0 }}>
                    {r.badge}
                    <b style={{ fontSize: "clamp(22px, 3vw, 30px)" }}>{r.name}</b>
                  </span>
                  {r.s ? (
                    <span className="score detail-score">{r.s.score}<small>{r.s.overs}</small></span>
                  ) : (
                    <span className="muted">Did not bat</span>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <dl className="detail-facts">
              <div><dt className="eyebrow">Date</dt><dd className="num">{formatMatchDate(match.startsAt)}</dd></div>
              <div>
                <dt className="eyebrow">Start</dt>
                <dd><span className={`num${match.status === "postponed" ? " struck" : ""}`} style={{ color: "var(--gold)" }}>{formatMatchTime(match.startsAt)}</span><span className="muted small">{club.timeZoneLabel} ({utcOffsetLabel(match.startsAt)})</span></dd>
              </div>
              {match.format && <div><dt className="eyebrow">Format</dt><dd className="num">{match.format}</dd></div>}
              {match.venue && <div><dt className="eyebrow">Venue</dt><dd style={{ fontSize: 18, fontWeight: 600 }}>{match.venue}</dd></div>}
            </dl>
          )}

          {match.result && <p className="detail-result">{match.result}{match.status === "abandoned" && match.statusNote ? ` (${match.statusNote.toLowerCase()})` : ""}</p>}
          {!match.result && match.status !== "scheduled" && match.statusNote && (
            <p className="detail-result">{match.status === "postponed" ? "Postponed" : "Cancelled"}: {match.statusNote}</p>
          )}
          {awaiting && <p className="detail-result">Result to be confirmed</p>}
        </div>
      </section>

      <section className="sec">
        <div className="wrap detail-body">
          <div style={{ display: "grid", gap: 40, alignContent: "start" }}>
            {match.summary?.length ? (
              <div>
                <h2 style={{ fontSize: 34, marginBottom: 14 }}>{isPast ? "Summary" : "Match preview"}</h2>
                <div className="prose">{match.summary.map((p, i) => <p key={i}>{p}</p>)}</div>
              </div>
            ) : null}
            {hasScorecard(match) ? (
              <div>
                <h2 style={{ fontSize: 36, marginBottom: 16 }}>Scorecard</h2>
                <Scorecard match={match} />
              </div>
            ) : null}
            {!match.summary?.length && !hasScorecard(match) && (
              <p className="muted">{isFixture ? "More details will be added closer to the match." : "No further details have been published for this match."}</p>
            )}
          </div>
          <aside style={{ display: "grid", gap: 20, alignContent: "start" }}>
            {report && (
              <div className="card" style={{ padding: 24 }}>
                <h2 className="eyebrow muted" style={{ marginBottom: 12 }}>Match report</h2>
                <p style={{ marginBottom: 12, fontWeight: 600 }}>{report.title}</p>
                <Link href={`/news/${report.slug}`} className="link">Read the report</Link>
              </div>
            )}
            {match.innings?.length ? (
              <div className="card" style={{ padding: 24 }}>
                <h2 className="eyebrow muted" style={{ marginBottom: 12 }}>Reading the overs</h2>
                <p className="muted" style={{ fontSize: 15 }}>18.4 overs means 18 overs and 4 legal balls.</p>
              </div>
            ) : null}
            <div className="card" style={{ padding: 24 }}>
              <h2 className="eyebrow muted" style={{ marginBottom: 12 }}>Questions?</h2>
              <Link href="/join#contact" className="link">Contact the club</Link>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
