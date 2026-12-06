import Link from "next/link";
import type { Match } from "@/content/types";
import { club } from "@/content/club";
import { sideScore } from "@/lib/cricket";
import { matchDateParts } from "@/lib/time";
import { StatusLabel } from "./StatusLabel";
import { ScoreRow } from "./ResultSummary";

export function MatchCard({ match, variant, awaitingResult = false }: { match: Match; variant: "upcoming" | "result"; awaitingResult?: boolean }) {
  const d = matchDateParts(match.startsAt);
  const postponed = match.status === "postponed";
  const meta = [match.format && match.competition ? `${match.format} · ${match.competition}` : match.format ?? match.competition, match.venue].filter(Boolean);
  const status = awaitingResult ? "pending" : match.status;
  const title = `${club.shortName} v ${match.opponent.name}`;
  const date = (
    <time dateTime={match.startsAt} className={postponed ? "struck" : undefined}>
      {d.weekday} {d.day} {d.month} {d.year}
      {variant === "upcoming" ? ` · ${d.time}` : ""}
    </time>
  );

  if (variant === "upcoming") {
    return (
      <Link href={`/matches/${match.slug}`} className="card mcard upcoming" aria-label={`${title}, ${d.weekday} ${d.day} ${d.month}, ${status === "postponed" ? "postponed" : d.time}`}>
        <div className="date-block" aria-hidden="true">
          <div className="mo">{d.weekday}</div>
          <div className={`d${postponed ? " struck" : ""}`}>{d.day}</div>
          <div className="mo">{d.month} {d.year}</div>
        </div>
        <div>
          <p className="eyebrow mcard-date-sm">{date}</p>
          <h3 className="mcard-title">{title}</h3>
          <p className="mcard-meta">
            {meta.map((m) => <span key={m}>{m}</span>)}
            <span className="date-desktop">{postponed ? <span className="struck">{d.time}</span> : d.time} {club.timeZoneLabel}</span>
          </p>
          {match.statusNote && <p className="mcard-note">{match.statusNote}</p>}
        </div>
        <div className="mcard-side">
          <StatusLabel status={status} />
          <span className="link">Match details</span>
        </div>
      </Link>
    );
  }

  const cs = sideScore(match, "club");
  const os = sideScore(match, "opponent");
  const summary =
    match.result ??
    (match.status === "cancelled" ? `Match cancelled${match.statusNote ? `: ${match.statusNote.toLowerCase()}` : ""}` : awaitingResult ? "Result to be confirmed" : "");
  return (
    <Link href={`/matches/${match.slug}`} className="card mcard">
      <div className="date-block" aria-hidden="true">
        <div className="mo">{d.weekday}</div>
        <div className="d">{d.day}</div>
        <div className="mo">{d.month} {d.year}</div>
      </div>
      <div>
        <p className="eyebrow mcard-date-sm">{date}</p>
        {cs || os ? (
          <>
            <h3 className="visually-hidden">{title}</h3>
            <ScoreRow name={club.shortName} score={cs} />
            <ScoreRow name={match.opponent.name} score={os} muted />
          </>
        ) : (
          <h3 className="mcard-title">{title}</h3>
        )}
      </div>
      <div>
        {summary && <p style={{ fontWeight: 600, fontSize: 18 }}>{summary}{match.status === "abandoned" && match.statusNote ? ` (${match.statusNote.toLowerCase()})` : ""}</p>}
        <p className="muted" style={{ fontSize: 15, marginTop: 6 }}>{meta.join(" · ")}</p>
      </div>
      <div className="mcard-side">
        <StatusLabel status={status} />
        <span className="link">{match.innings?.length ? "Scorecard" : "Details"}</span>
      </div>
    </Link>
  );
}
