"use client";

import { useState } from "react";
import type { Innings, Match } from "@/content/types";
import { club } from "@/content/club";
import { economy, extrasBreakdown, formatOvers, formatScore, strikeRate } from "@/lib/cricket";

function teamName(match: Match, side: Innings["battingSide"]) {
  return side === "club" ? club.shortName : match.opponent.name;
}

function InningsTables({ match, innings }: { match: Match; innings: Innings }) {
  const bpo = match.ballsPerOver ?? 6;
  const batting = teamName(match, innings.battingSide);
  const bowling = teamName(match, innings.battingSide === "club" ? "opponent" : "club");
  return (
    <div style={{ display: "grid", gap: 28 }}>
      {innings.batting?.length ? (
        <div className="table-wrap">
          <table className="sc">
            <caption>{batting} batting</caption>
            <thead>
              <tr>
                <th scope="col">Batter</th>
                <th scope="col"><abbr title="Runs">R</abbr></th>
                <th scope="col"><abbr title="Balls">B</abbr></th>
                <th scope="col" className="opt">4s</th>
                <th scope="col" className="opt">6s</th>
                <th scope="col"><abbr title="Strike rate">SR</abbr></th>
              </tr>
            </thead>
            <tbody>
              {innings.batting.map((b) => (
                <tr key={b.name}>
                  <th scope="row">
                    <b>{b.name}</b>
                    <small>{b.dismissal}</small>
                  </th>
                  <td><b>{b.runs}</b></td>
                  <td>{b.balls ?? "–"}</td>
                  <td className="opt">{b.fours ?? "–"}</td>
                  <td className="opt">{b.sixes ?? "–"}</td>
                  <td>{strikeRate(b.runs, b.balls)}</td>
                </tr>
              ))}
              <tr>
                <td>Extras</td>
                <td colSpan={5}>{extrasBreakdown(innings.extras)}</td>
              </tr>
            </tbody>
            <tfoot>
              <tr>
                <td>Total</td>
                <td colSpan={5} style={{ fontSize: 18 }}>
                  {formatScore(innings)} · {formatOvers(innings.legalBalls, bpo)} ov
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      ) : null}
      {innings.bowling?.length ? (
        <div className="table-wrap">
          <table className="sc">
            <caption>{bowling} bowling</caption>
            <thead>
              <tr>
                <th scope="col">Bowler</th>
                <th scope="col"><abbr title="Overs">O</abbr></th>
                <th scope="col" className="opt"><abbr title="Maidens">M</abbr></th>
                <th scope="col"><abbr title="Runs">R</abbr></th>
                <th scope="col"><abbr title="Wickets">W</abbr></th>
                <th scope="col">Econ</th>
              </tr>
            </thead>
            <tbody>
              {innings.bowling.map((b) => (
                <tr key={b.name}>
                  <td><b>{b.name}</b></td>
                  <td>{formatOvers(b.legalBalls, bpo)}</td>
                  <td className="opt">{b.maidens ?? "–"}</td>
                  <td>{b.runs}</td>
                  <td><b>{b.wickets}</b></td>
                  <td>{economy(b.runs, b.legalBalls, bpo)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}

/** Innings tabs. Rendered only when at least one innings has batting or bowling data. */
export function Scorecard({ match }: { match: Match }) {
  const innings = (match.innings ?? []).filter((i) => i.batting?.length || i.bowling?.length);
  const [active, setActive] = useState(0);
  if (!innings.length) return null;
  const sel = Math.min(active, innings.length - 1);
  return (
    <div>
      {innings.length > 1 && (
        <div className="tabs" role="tablist" aria-label="Innings" style={{ borderBottom: "2px solid var(--line)", marginBottom: 24 }}>
          {innings.map((inn, i) => (
            <button
              key={i}
              type="button"
              role="tab"
              id={`inn-tab-${i}`}
              aria-selected={i === sel}
              aria-controls={`inn-panel-${i}`}
              tabIndex={i === sel ? 0 : -1}
              className="tab"
              style={{ marginBottom: -2 }}
              onClick={() => setActive(i)}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                  const next = (i + (e.key === "ArrowRight" ? 1 : -1) + innings.length) % innings.length;
                  setActive(next);
                  document.getElementById(`inn-tab-${next}`)?.focus();
                }
              }}
            >
              {teamName(match, inn.battingSide)}
            </button>
          ))}
        </div>
      )}
      <div role={innings.length > 1 ? "tabpanel" : undefined} id={`inn-panel-${sel}`} aria-labelledby={innings.length > 1 ? `inn-tab-${sel}` : undefined}>
        <InningsTables match={match} innings={innings[sel]} />
      </div>
    </div>
  );
}
