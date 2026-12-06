"use client";

import { useActionState, useState } from "react";
import { deleteTournament, saveTournament } from "@/app/admin/actions";
import { ConfirmButton, FormMessage, SubmitButton, initialFormState } from "./FormBits";

export type TournamentFormValues = {
  id?: string;
  name: string;
  season: string;
  status: string;
  starts_on: string;
  ends_on: string;
  venue: string;
  details: string;
  finish: string;
};

export function TournamentForm({ values }: { values: TournamentFormValues }) {
  const [state, action] = useActionState(saveTournament, initialFormState);
  const [status, setStatus] = useState(values.status || "upcoming");
  const v = values;
  return (
    <form action={action} className="form ad-card">
      <FormMessage state={state} />
      {v.id && <input type="hidden" name="id" value={v.id} />}
      <div className="ad-grid-2">
        <div className="field">
          <label htmlFor="name">Tournament name</label>
          <input id="name" name="name" placeholder="Dhaka Winter Cup" defaultValue={v.name} required />
        </div>
        <div className="field">
          <label htmlFor="season">Season (optional)</label>
          <input id="season" name="season" placeholder="2026–27" defaultValue={v.season} />
        </div>
        <div className="field">
          <label htmlFor="status">Status</label>
          <select id="status" name="status" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="upcoming">Upcoming</option>
            <option value="ongoing">In progress</option>
            <option value="completed">Finished</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="venue">Venue (optional)</label>
          <input id="venue" name="venue" defaultValue={v.venue} />
        </div>
        <div className="field">
          <label htmlFor="starts_on">Starts (optional)</label>
          <input id="starts_on" name="starts_on" type="date" defaultValue={v.starts_on} />
        </div>
        <div className="field">
          <label htmlFor="ends_on">Ends (optional)</label>
          <input id="ends_on" name="ends_on" type="date" defaultValue={v.ends_on} />
        </div>
      </div>
      <div className="field">
        <label htmlFor="details">Latest update (optional)</label>
        <textarea id="details" name="details" rows={5} placeholder="Draw announced: we open against Lakeview CC on 10 January." defaultValue={v.details} />
        <span className="hint">Shown on the home page while the tournament is upcoming or in progress. Leave a blank line between paragraphs.</span>
      </div>
      {status === "completed" && (
        <div className="field">
          <label htmlFor="finish">Official finish</label>
          <input id="finish" name="finish" placeholder="Winners / Runners-up / Semi-finalists" defaultValue={v.finish} />
          <span className="hint">Finished tournaments with a finish appear in the tournament record. Confirmed honours only.</span>
        </div>
      )}
      <div className="ad-form-actions">
        <SubmitButton>{v.id ? "Save tournament" : "Add tournament"}</SubmitButton>
        {v.id && <ConfirmButton small={false} label="Delete tournament" onConfirm={() => deleteTournament(v.id!)} />}
      </div>
    </form>
  );
}
