"use client";

import { useActionState, useRef, useState } from "react";
import { savePhotos } from "@/app/admin/actions";
import type { FormState } from "@/lib/admin/form";
import { FormMessage, SubmitButton, initialFormState } from "./FormBits";
import { discardUpload, uploadPhoto, type Uploaded } from "./upload";

/** Upload one or many match or story photos with a shared title, caption and date. */
export function PhotoUploader({ today }: { today: string }) {
  const [items, setItems] = useState<Uploaded[]>([]);
  const [busy, setBusy] = useState(0);
  const [uploadError, setUploadError] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const [state, action] = useActionState(async (prev: FormState, fd: FormData) => {
    const result = await savePhotos(prev, fd);
    if (result.status === "ok") {
      formRef.current?.reset();
      setItems([]);
    }
    return result;
  }, initialFormState);

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setUploadError("");
    const list = Array.from(files);
    setBusy((n) => n + list.length);
    for (const file of list) {
      try {
        const up = await uploadPhoto(file, "gallery");
        setItems((prev) => [...prev, up]);
      } catch (e) {
        setUploadError(e instanceof Error ? e.message : "Upload failed.");
      } finally {
        setBusy((n) => n - 1);
      }
    }
    if (fileRef.current) fileRef.current.value = "";
  }

  function remove(path: string) {
    setItems((prev) => prev.filter((p) => p.path !== path));
    void discardUpload(path);
  }

  return (
    <form ref={formRef} action={action} className="form ad-card">
      <h2 className="ad-h2">Upload photos</h2>
      <FormMessage state={state} />
      <div className="ad-grid-2">
        <fieldset className="field">
          <legend>Type</legend>
          <div className="ad-choices">
            <label><input type="radio" name="kind" value="match" defaultChecked /> Match photo</label>
            <label><input type="radio" name="kind" value="story" /> Story photo</label>
          </div>
        </fieldset>
        <div className="field">
          <label htmlFor="taken_on">Date taken</label>
          <input id="taken_on" name="taken_on" type="date" defaultValue={today} />
        </div>
      </div>
      <div className="field">
        <label htmlFor="title">Title</label>
        <input id="title" name="title" placeholder="Match day v Northfield CC" required />
        <span className="hint">With several photos, each gets this title with a number.</span>
      </div>
      <div className="field">
        <label htmlFor="caption">Caption (optional)</label>
        <input id="caption" name="caption" placeholder="Rafi Ahmed brings up his fifty" />
      </div>
      <div className="field">
        <label htmlFor="alt">Describe the photo for screen readers (optional)</label>
        <input id="alt" name="alt" placeholder="Players celebrate a wicket on the home ground" />
        <span className="hint">Leave empty to use the title.</span>
      </div>
      <div className="field">
        <label htmlFor="files">Photos</label>
        <input ref={fileRef} id="files" type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" multiple onChange={(e) => onFiles(e.target.files)} />
        <span className="hint">JPEG, PNG or WebP. Large phone photos are resized before upload.</span>
      </div>
      {uploadError && <p className="ad-alert ad-alert-err" role="alert">{uploadError}</p>}
      {(items.length > 0 || busy > 0) && (
        <ul className="ad-thumbs" aria-label="Photos ready to publish">
          {items.map((p) => (
            <li key={p.path}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.preview} alt="" />
              <button type="button" className="ad-thumb-x" onClick={() => remove(p.path)} aria-label="Remove this photo">×</button>
            </li>
          ))}
          {Array.from({ length: busy }, (_, i) => <li key={`busy-${i}`} className="ad-thumb-busy">Uploading…</li>)}
        </ul>
      )}
      <input type="hidden" name="photos" value={JSON.stringify(items.map(({ path, width, height }) => ({ path, width, height })))} />
      <div>
        <SubmitButton busyLabel="Publishing…" disabled={busy > 0 || items.length === 0}>
          {items.length > 1 ? `Publish ${items.length} photos` : "Publish photo"}
        </SubmitButton>
      </div>
    </form>
  );
}
