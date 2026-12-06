"use client";

import { useState, useTransition, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import type { FormState } from "@/lib/admin/form";

export const initialFormState: FormState = { status: "idle" };

/** Error or success message for a dashboard form. Announced to screen readers. */
export function FormMessage({ state }: { state: FormState }) {
  return (
    <div aria-live="polite">
      {state.status === "error" && <p className="ad-alert ad-alert-err" role="alert">{state.message}</p>}
      {state.status === "ok" && <p className="ad-alert ad-alert-ok" role="status">{state.message}</p>}
    </div>
  );
}

export function SubmitButton({ children, busyLabel = "Saving…", disabled }: { children: ReactNode; busyLabel?: string; disabled?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn btn-navy" disabled={pending || disabled} aria-disabled={pending || disabled}>
      {pending ? busyLabel : children}
    </button>
  );
}

/** Two-step delete: the first click asks, the second click deletes. No browser pop-ups. */
export function ConfirmButton({
  onConfirm,
  label = "Delete",
  confirmLabel = "Yes, delete",
  small = true,
}: {
  onConfirm: () => Promise<unknown>;
  label?: string;
  confirmLabel?: string;
  small?: boolean;
}) {
  const [asking, setAsking] = useState(false);
  const [pending, start] = useTransition();
  const cls = `ad-btn-danger${small ? " ad-btn-sm" : ""}`;
  if (!asking) {
    return (
      <button type="button" className={cls} onClick={() => setAsking(true)}>
        {label}
      </button>
    );
  }
  return (
    <span className="ad-confirm">
      <button type="button" className={`${cls} is-armed`} disabled={pending} onClick={() => start(async () => { await onConfirm(); setAsking(false); })}>
        {pending ? "Deleting…" : confirmLabel}
      </button>
      <button type="button" className="ad-btn-plain ad-btn-sm" onClick={() => setAsking(false)} disabled={pending}>
        Cancel
      </button>
    </span>
  );
}
