"use client";

import { useActionState, useId, useState } from "react";
import { submitInquiry, type InquiryState } from "@/app/join/actions";
import { CONTACT_LABELS, CONTACT_METHODS, type ContactMethod } from "@/lib/inquiry";
import { AlertIcon, CheckIcon } from "./Icons";

const initial: InquiryState = { status: "idle" };

/** One id per filled-in form, so the server can ignore a duplicate delivery. Created on first submit. */
function ensureSubmissionId(form: HTMLFormElement) {
  const input = form.elements.namedItem("submissionId") as HTMLInputElement | null;
  if (input && !input.value) input.value = crypto.randomUUID();
}

export function InquiryForm({ previewMode }: { previewMode: boolean }) {
  const [state, action, pending] = useActionState(submitInquiry, initial);
  const [method, setMethod] = useState<ContactMethod>("email");
  const uid = useId();

  const values = "values" in state ? state.values : undefined;
  const errors = state.status === "invalid" ? state.errors : {};
  const errorCount = Object.keys(errors).length;
  const shownMethod = method;
  const contactMeta = CONTACT_LABELS[shownMethod];

  if (state.status === "sent") {
    return (
      <div className="alert alert-ok" role="status" style={{ padding: 28 }}>
        <CheckIcon />
        <div>
          <h3 style={{ fontSize: 30, marginBottom: 8 }}>Message received</h3>
          <p style={{ marginBottom: 16 }}>
            Thanks, {state.name}. The club will reply by {state.method === "whatsapp" ? "WhatsApp" : state.method}.
          </p>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => window.location.reload()}
          >
            Send another message
          </button>
        </div>
      </div>
    );
  }

  const id = (name: string) => `${uid}-${name}`;
  const describedBy = (name: string, hint?: boolean) =>
    [hint ? id(`${name}-hint`) : "", errors[name as keyof typeof errors] ? id(`${name}-msg`) : ""].filter(Boolean).join(" ") || undefined;

  return (
    <form action={action} onSubmit={(e) => ensureSubmissionId(e.currentTarget)} className="form" noValidate aria-describedby={id("status")}>
      <div id={id("status")} aria-live="polite">
        {errorCount > 0 && (
          <div className="alert alert-err" role="alert">
            <AlertIcon />
            <b>Please check {errorCount === 1 ? "1 field" : `${errorCount} fields`} below.</b>
          </div>
        )}
        {state.status === "failed" && (
          <div className="alert alert-err" role="alert">
            <AlertIcon />
            <div>
              <b>Your message was not sent.</b>
              <div>Something went wrong on our side. Your details are still here, so you can try again.</div>
            </div>
          </div>
        )}
        {state.status === "preview" && (
          <div className="alert alert-info" role="status">
            <AlertIcon />
            <div>
              <b>Preview only: your message was not sent.</b>
              <div>Your details are valid, but the club has not connected a delivery address to this form yet.</div>
            </div>
          </div>
        )}
      </div>

      <input type="hidden" name="submissionId" defaultValue="" />
      <div className="hp" aria-hidden="true">
        <label htmlFor={id("company")}>Leave this field empty</label>
        <input id={id("company")} name="company" tabIndex={-1} autoComplete="off" />
      </div>

      <div className={`field${errors.name ? " err" : ""}`}>
        <label htmlFor={id("name")}>Your name</label>
        <input id={id("name")} name="name" autoComplete="name" defaultValue={values?.name} aria-invalid={!!errors.name} aria-describedby={describedBy("name")} required />
        {errors.name && <span className="msg" id={id("name-msg")}><AlertIcon /> {errors.name}</span>}
      </div>

      <fieldset className="field">
        <legend>How should we contact you?</legend>
        <div className="seg">
          {CONTACT_METHODS.map((m) => (
            <label key={m}>
              <input type="radio" name="method" value={m} defaultChecked={shownMethod === m} onChange={() => setMethod(m)} />
              {CONTACT_LABELS[m].label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className={`field${errors.contact ? " err" : ""}`}>
        <label htmlFor={id("contact")}>{contactMeta.field}</label>
        <input
          key={shownMethod}
          id={id("contact")}
          name="contact"
          type={contactMeta.type}
          inputMode={contactMeta.type === "tel" ? "tel" : "email"}
          autoComplete={contactMeta.autoComplete}
          defaultValue={values?.method === shownMethod ? values.contact : undefined}
          aria-invalid={!!errors.contact}
          aria-describedby={describedBy("contact")}
          required
        />
        {errors.contact && <span className="msg" id={id("contact-msg")}><AlertIcon /> {errors.contact}</span>}
      </div>

      <div className={`field${errors.message ? " err" : ""}`}>
        <label htmlFor={id("message")}>Message</label>
        <span className="hint" id={id("message-hint")}>Your playing experience, or what you would like to know.</span>
        <textarea id={id("message")} name="message" defaultValue={values?.message} aria-invalid={!!errors.message} aria-describedby={describedBy("message", true)} required />
        {errors.message && <span className="msg" id={id("message-msg")}><AlertIcon /> {errors.message}</span>}
      </div>

      <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
        <button type="submit" className="btn btn-navy" style={{ minWidth: 220 }} disabled={pending} aria-disabled={pending}>
          {pending ? "Sending…" : state.status === "failed" ? "Try again" : "Send message"}
        </button>
        {previewMode && <span className="muted" style={{ fontSize: 14 }}>Preview mode: messages are not sent until a delivery address is set up.</span>}
      </div>
    </form>
  );
}
