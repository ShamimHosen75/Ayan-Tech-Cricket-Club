"use client";

import { useActionState, useState } from "react";
import { deletePlayer, savePlayer } from "@/app/admin/actions";
import { ConfirmButton, FormMessage, SubmitButton, initialFormState } from "./FormBits";
import { PlayerPhotoField } from "./PlayerPhotoField";

export type PlayerFormValues = {
  id?: string;
  name: string;
  role: string;
  jersey_number: number | null;
  batting_style: string | null;
  bowling_style: string | null;
  bio: string | null;
  statsText: string;
  stats_label: string | null;
  sort_order: number;
  photo: { path: string; width: number; height: number; src: string } | null;
};

const ROLES = ["Batter", "Bowler", "All-rounder", "Wicketkeeper"];

export function PlayerForm({ values }: { values: PlayerFormValues }) {
  const [state, action] = useActionState(savePlayer, initialFormState);
  const [uploading, setUploading] = useState(false);
  const v = values;
  return (
    <form action={action} className="form ad-card">
      <FormMessage state={state} />
      {v.id && <input type="hidden" name="id" value={v.id} />}
      <PlayerPhotoField initial={v.photo} onBusyChange={setUploading} />
      <div className="ad-grid-2">
        <div className="field">
          <label htmlFor="name">Full name</label>
          <input id="name" name="name" defaultValue={v.name} required />
        </div>
        <div className="field">
          <label htmlFor="role">Playing role</label>
          <select id="role" name="role" defaultValue={v.role || "Batter"}>
            {ROLES.map((r) => <option key={r}>{r}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="jersey_number">Shirt number (optional)</label>
          <input id="jersey_number" name="jersey_number" type="number" min={0} max={999} inputMode="numeric" defaultValue={v.jersey_number ?? ""} />
        </div>
        <div className="field">
          <label htmlFor="sort_order">Order in squad list</label>
          <input id="sort_order" name="sort_order" type="number" inputMode="numeric" defaultValue={v.sort_order} />
          <span className="hint">Lower numbers show first. The home page shows the first 15.</span>
        </div>
        <div className="field">
          <label htmlFor="batting_style">Batting style (optional)</label>
          <input id="batting_style" name="batting_style" placeholder="Right-hand bat" defaultValue={v.batting_style ?? ""} />
        </div>
        <div className="field">
          <label htmlFor="bowling_style">Bowling style (optional)</label>
          <input id="bowling_style" name="bowling_style" placeholder="Right-arm fast-medium" defaultValue={v.bowling_style ?? ""} />
        </div>
      </div>
      <div className="field">
        <label htmlFor="bio">Biography (optional)</label>
        <textarea id="bio" name="bio" rows={4} defaultValue={v.bio ?? ""} />
        <span className="hint">Leave a blank line between paragraphs.</span>
      </div>
      <div className="ad-grid-2">
        <div className="field">
          <label htmlFor="stats">Statistics (optional)</label>
          <textarea id="stats" name="stats" rows={5} placeholder={"Matches: 12\nRuns: 386\nHighest: 71*"} defaultValue={v.statsText} />
          <span className="hint">One per line as Label: value. Verified figures only.</span>
        </div>
        <div className="field">
          <label htmlFor="stats_label">Statistics heading (optional)</label>
          <input id="stats_label" name="stats_label" placeholder="2026–27 season" defaultValue={v.stats_label ?? ""} />
        </div>
      </div>
      <div className="ad-form-actions">
        <SubmitButton disabled={uploading}>{v.id ? "Save player" : "Add player"}</SubmitButton>
        {v.id && <ConfirmButton small={false} label="Delete player" onConfirm={() => deletePlayer(v.id!)} />}
      </div>
    </form>
  );
}
