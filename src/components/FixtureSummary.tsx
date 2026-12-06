import Link from "next/link";
import type { Match } from "@/content/types";
import { club } from "@/content/club";
import { formatMatchDate, formatMatchTime, utcOffsetLabel } from "@/lib/time";
import { ArrowIcon } from "./Icons";
import { StatusLabel } from "./StatusLabel";
import { ClubBadge, OpponentBadge } from "./TeamBadge";

/** The featured next fixture, framed by the shield's gold edge. */
export function FixtureSummary({ match, headingLevel = "h2" }: { match: Match; headingLevel?: "h2" | "h3" }) {
  const H = headingLevel;
  const formatLine = [match.format, match.competition].filter(Boolean).join(" · ");
  return (
    <section className="fx on-dark" aria-labelledby="next-fixture-heading">
      <div className="fx-top">
        <H id="next-fixture-heading" className="eyebrow">Next fixture</H>
        <StatusLabel status={match.status} />
      </div>
      <div className="fx-teams">
        <div className="team">
          <ClubBadge />
          <span className="team-name">{club.shortName}</span>
        </div>
        <span className="vs" aria-label="versus">VS</span>
        <div className="team">
          <OpponentBadge opponent={match.opponent} />
          <span className="team-name">{match.opponent.name}</span>
        </div>
      </div>
      <p className="fx-when">
        <time dateTime={match.startsAt} className="num">{formatMatchDate(match.startsAt)}</time>
        <span className="num fx-time">{formatMatchTime(match.startsAt)}</span>
      </p>
      <dl className="meta">
        {formatLine && (
          <div><dt>Format</dt><dd>{formatLine}</dd></div>
        )}
        {match.venue && (
          <div><dt>Venue</dt><dd>{match.venue}</dd></div>
        )}
        <div><dt>Time</dt><dd>{club.timeZoneLabel} ({utcOffsetLabel(match.startsAt)})</dd></div>
      </dl>
      <Link href={`/matches/${match.slug}`} className="btn btn-gold btn-block">
        Match details <ArrowIcon />
      </Link>
    </section>
  );
}
