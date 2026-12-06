"use client";

import { useActionState } from "react";
import { changePassword } from "@/app/admin/actions";
import { FormMessage, SubmitButton, initialFormState } from "./FormBits";

export function AccountForm() {
  const [state, action] = useActionState(changePassword, initialFormState);
  return (
    <form action={action} className="form ad-narrow">
      <FormMessage state={state} />
      <div className="field">
        <label htmlFor="password">New password</label>
        <input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required />
      </div>
      <div className="field">
        <label htmlFor="confirm">Repeat new password</label>
        <input id="confirm" name="confirm" type="password" autoComplete="new-password" minLength={8} required />
      </div>
      <div><SubmitButton>Change password</SubmitButton></div>
    </form>
  );
}
