"use client";

import { useActionState } from "react";
import { signIn } from "@/app/admin/actions";
import { FormMessage, SubmitButton, initialFormState } from "./FormBits";

export function LoginForm() {
  const [state, action] = useActionState(signIn, initialFormState);
  return (
    <form action={action} className="form">
      <FormMessage state={state} />
      <div className="field">
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" autoComplete="username" required />
      </div>
      <div className="field">
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required />
      </div>
      <SubmitButton busyLabel="Signing in…">Sign in</SubmitButton>
    </form>
  );
}
