import Link from "next/link";
import type { Match } from "@/content/types";
import { club } from "@/content/club";
import { sideScore } from "@/lib/cricket";
import { formatMatchDate } from "@/lib/time";
import { StatusLabel } from "./StatusLabel";

export function ScoreRow({ name, score, muted }: { name: string; score?: { score: string; overs: string }; muted?: boolean }) {
  return (
    <div className={`res-row${muted ? " lose" : ""}`}>
      <b>{name}</b>
      {score ? (
        <span className="score">
          {score.score}
          <small>{score.overs}</small>
        </span>
      ) : (
        <span className="muted">Did not bat</span>
      )}
    </div>
  );
}

/** Latest-result card: both scores, overs and the official result wording. */
export function ResultSummary({ match, headingLevel = "h3" }: { match: Match; headingLevel?: "h2" | "h3" }) {
  const H = headingLevel;
  const club_ = sideScore(match, "club");
  const opp = sideScore(match, "opponent");
  const clubFirst = match.innings?.[0]?.battingSide !== "opponent";
  const rows = [
    <ScoreRow key="c" name={club.shortName} score={club_} />,
    <ScoreRow key="o" name={match.opponent.name} score={opp} muted />,
  ];
  return (
    <Link href={`/matches/${match.slug}`} className="card result-card">
      <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
        <span className="eyebrow muted">
          <time dateTime={match.startsAt}>{formatMatchDate(match.startsAt)}</time>
          {match.format ? ` · ${match.format}` : ""}
          {match.competition ? ` · ${match.competition}` : ""}
        </span>
        <StatusLabel status={match.status} />
      </div>
      <H className="visually-hidden">
        {club.shortName} v {match.opponent.name}
      </H>
      {(club_ || opp) && (
        <div style={{ margin: "14px 0 8px" }}>
          <div style={{ borderBottom: "1px solid var(--line)" }}>{clubFirst ? rows[0] : rows[1]}</div>
          {clubFirst ? rows[1] : rows[0]}
        </div>
      )}
      {match.result && <p className="result-text">{match.result}</p>}
      <span className="link">Full scorecard</span>
    </Link>
  );
}
