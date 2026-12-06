"use client";

import { useActionState } from "react";
import { createFirstAdmin } from "@/app/admin/actions";
import { FormMessage, SubmitButton, initialFormState } from "./FormBits";

export function SetupForm() {
  const [state, action] = useActionState(createFirstAdmin, initialFormState);
  return (
    <form action={action} className="form">
      <FormMessage state={state} />
      <div className="field">
        <label htmlFor="name">Your name</label>
        <input id="name" name="name" autoComplete="name" required />
      </div>
      <div className="field">
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" autoComplete="username" required />
      </div>
      <div className="field">
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required />
        <span className="hint">At least 8 characters.</span>
      </div>
      <SubmitButton busyLabel="Creating…">Create Admin account</SubmitButton>
    </form>
  );
}
