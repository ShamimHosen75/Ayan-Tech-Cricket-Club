"use client";

import { useState } from "react";
import { discardUpload, uploadPhoto } from "./upload";

type Value = { path: string; width: number; height: number; src: string } | null;

/** Player photo picker: uploads straight away and stores the path in hidden fields for the form. */
export function PlayerPhotoField({ initial, onBusyChange }: { initial: Value; onBusyChange: (busy: boolean) => void }) {
  const [value, setValue] = useState<Value>(initial);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onFile(file: File | undefined) {
    if (!file) return;
    setError("");
    setBusy(true);
    onBusyChange(true);
    try {
      const up = await uploadPhoto(file, "players");
      if (value && value.path !== initial?.path) void discardUpload(value.path);
      setValue({ path: up.path, width: up.width, height: up.height, src: up.preview });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setBusy(false);
      onBusyChange(false);
    }
  }

  return (
    <div className="field">
      <span className="ad-label">Photo (optional)</span>
      <div className="ad-player-photo">
        <div className="ad-player-photo-box">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {value ? <img src={value.src} alt="Player photo preview" /> : <span>{busy ? "Uploading…" : "No photo"}</span>}
        </div>
        <div className="ad-player-photo-actions">
          <label className="btn btn-ghost btn-sm ad-file-btn">
            {value ? "Replace photo" : "Choose photo"}
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => onFile(e.target.files?.[0])} className="visually-hidden" />
          </label>
          {value && (
            <button type="button" className="ad-btn-plain ad-btn-sm" onClick={() => setValue(null)}>
              Remove photo
            </button>
          )}
          <span className="hint">A portrait photo works best. Without one, the site shows the club crest.</span>
        </div>
      </div>
      {error && <p className="ad-alert ad-alert-err" role="alert">{error}</p>}
      <input type="hidden" name="photo_path" value={value?.path ?? ""} />
      <input type="hidden" name="photo_width" value={value?.width ?? ""} />
      <input type="hidden" name="photo_height" value={value?.height ?? ""} />
    </div>
  );
}
