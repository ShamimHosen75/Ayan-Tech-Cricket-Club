"use client";

import { useActionState, useState } from "react";
import { deleteMatch, saveMatch } from "@/app/admin/actions";
import { ConfirmButton, FormMessage, SubmitButton, initialFormState } from "./FormBits";

type InningsValues = { side: "club" | "opponent"; runs: string; wickets: string; overs: string };

export type MatchFormValues = {
  id?: string;
  slug?: string;
  opponent_name: string;
  opponent_abbr: string;
  date: string;
  time: string;
  status: string;
  format: string;
  competition: string;
  venue: string;
  status_note: string;
  balls_per_over: number;
  summary: string;
  result: string;
  innings: [InningsValues, InningsValues];
  hasScorecard: boolean;
};

const STATUSES = [
  { value: "scheduled", label: "Scheduled (upcoming fixture)" },
  { value: "completed", label: "Completed (result)" },
  { value: "postponed", label: "Postponed" },
  { value: "cancelled", label: "Cancelled" },
  { value: "abandoned", label: "Abandoned" },
];

export function MatchForm({ values, clubName, timeZoneLabel }: { values: MatchFormValues; clubName: string; timeZoneLabel: string }) {
  const [state, action] = useActionState(saveMatch, initialFormState);
  const [status, setStatus] = useState(values.status);
  const v = values;
  const showScores = status === "completed" || status === "abandoned";
  const showNote = status === "postponed" || status === "cancelled" || status === "abandoned";

  return (
    <form action={action} className="form ad-card">
      <FormMessage state={state} />
      {v.id && <input type="hidden" name="id" value={v.id} />}

      <h2 className="ad-h2">Fixture</h2>
      <div className="ad-grid-2">
        <div className="field">
          <label htmlFor="opponent_name">Opponent</label>
          <input id="opponent_name" name="opponent_name" placeholder="Northfield CC" defaultValue={v.opponent_name} required />
        </div>
        <div className="field">
          <label htmlFor="opponent_abbr">Opponent short name (optional)</label>
          <input id="opponent_abbr" name="opponent_abbr" maxLength={3} placeholder="NF" defaultValue={v.opponent_abbr} />
          <span className="hint">2 or 3 letters for the badge.</span>
        </div>
        <div className="field">
          <label htmlFor="date">Date</label>
          <input id="date" name="date" type="date" defaultValue={v.date} required />
        </div>
        <div className="field">
          <label htmlFor="time">Start time ({timeZoneLabel})</label>
          <input id="time" name="time" type="time" defaultValue={v.time} required />
        </div>
        <div className="field">
          <label htmlFor="format">Format (optional)</label>
          <input id="format" name="format" list="formats" placeholder="T20" defaultValue={v.format} />
          <datalist id="formats"><option value="T20" /><option value="T10" /><option value="30 overs" /><option value="50 overs" /></datalist>
        </div>
        <div className="field">
          <label htmlFor="competition">Competition (optional)</label>
          <input id="competition" name="competition" placeholder="League match" defaultValue={v.competition} />
        </div>
        <div className="field">
          <label htmlFor="venue">Venue (optional)</label>
          <input id="venue" name="venue" placeholder="Club home ground" defaultValue={v.venue} />
        </div>
        <div className="field">
          <label htmlFor="status">Status</label>
          <select id="status" name="status" value={status} onChange={(e) => setStatus(e.target.value)}>
            {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>
      </div>
      {showNote && (
        <div className="field">
          <label htmlFor="status_note">Reason or note</label>
          <input id="status_note" name="status_note" placeholder="Rain / New date to be confirmed" defaultValue={v.status_note} />
        </div>
      )}
      {!showNote && <input type="hidden" name="status_note" value={v.status_note} />}
      <div className="field">
        <label htmlFor="summary">Preview or match summary (optional)</label>
        <textarea id="summary" name="summary" rows={3} defaultValue={v.summary} />
        <span className="hint">Leave a blank line between paragraphs.</span>
      </div>

      {showScores ? (
        <>
          <h2 className="ad-h2">Result</h2>
          <div className="field">
            <label htmlFor="result">Official result</label>
            <input id="result" name="result" placeholder={`${clubName} won by 6 runs`} defaultValue={v.result} required={status === "completed"} />
            <span className="hint">Shown exactly as written, for example &quot;{clubName} won by 6 wickets (8 balls remaining)&quot;, &quot;Match tied&quot; or &quot;No result&quot;.</span>
          </div>
          {[0, 1].map((i) => {
            const inn = v.innings[i];
            const n = i + 1;
            return (
              <fieldset key={i} className="ad-innings">
                <legend>{i === 0 ? "First innings" : "Second innings"}</legend>
                <div className="field">
                  <label htmlFor={`inn${n}_side`}>Batting</label>
                  <select id={`inn${n}_side`} name={`inn${n}_side`} defaultValue={inn.side}>
                    <option value="club">{clubName}</option>
                    <option value="opponent">Opponent</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor={`inn${n}_runs`}>Runs</label>
                  <input id={`inn${n}_runs`} name={`inn${n}_runs`} type="number" min={0} inputMode="numeric" defaultValue={inn.runs} />
                </div>
                <div className="field">
                  <label htmlFor={`inn${n}_wickets`}>Wickets</label>
                  <input id={`inn${n}_wickets`} name={`inn${n}_wickets`} type="number" min={0} max={10} inputMode="numeric" defaultValue={inn.wickets} />
                </div>
                <div className="field">
                  <label htmlFor={`inn${n}_overs`}>Overs</label>
                  <input id={`inn${n}_overs`} name={`inn${n}_overs`} inputMode="decimal" placeholder="18.4" defaultValue={inn.overs} />
                </div>
              </fieldset>
            );
          })}
          <p className="hint">Leave runs empty for an innings that didn&apos;t happen.{v.hasScorecard ? " The full scorecard already saved for this match is kept." : ""}</p>
          <div className="field ad-narrow">
            <label htmlFor="balls_per_over">Balls per over</label>
            <input id="balls_per_over" name="balls_per_over" type="number" min={4} max={8} defaultValue={v.balls_per_over} />
          </div>
        </>
      ) : (
        <>
          <input type="hidden" name="result" value={v.result} />
          <input type="hidden" name="balls_per_over" value={v.balls_per_over} />
          {v.innings.map((inn, i) => (
            <span key={i} hidden>
              <input type="hidden" name={`inn${i + 1}_side`} value={inn.side} />
              <input type="hidden" name={`inn${i + 1}_runs`} value={inn.runs} />
              <input type="hidden" name={`inn${i + 1}_wickets`} value={inn.wickets} />
              <input type="hidden" name={`inn${i + 1}_overs`} value={inn.overs} />
            </span>
          ))}
        </>
      )}

      <div className="ad-form-actions">
        <SubmitButton>{v.id ? "Save match" : "Add match"}</SubmitButton>
        {v.slug && <a className="ad-btn-plain" href={`/matches/${v.slug}`} target="_blank" rel="noreferrer">View on site</a>}
        {v.id && <ConfirmButton small={false} label="Delete match" onConfirm={() => deleteMatch(v.id!)} />}
      </div>
    </form>
  );
}
