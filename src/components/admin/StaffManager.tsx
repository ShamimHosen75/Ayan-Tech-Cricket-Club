"use client";

import { useActionState, useState, useTransition } from "react";
import { addStaff, changeStaffRole, removeStaff } from "@/app/admin/actions";
import type { FormState } from "@/lib/admin/form";
import { ROLE_HELP, ROLE_LABELS, STAFF_ROLES, type StaffRole } from "@/lib/admin/roles";
import { ConfirmButton, FormMessage, SubmitButton, initialFormState } from "./FormBits";

export type StaffMember = { id: string; name: string; email: string; role: StaffRole };

export function StaffManager({ members, meId, canManage }: { members: StaffMember[]; meId: string; canManage: boolean }) {
  const [addState, addAction] = useActionState(addStaff, initialFormState);
  const [rowState, setRowState] = useState<FormState>(initialFormState);
  const [pending, start] = useTransition();

  return (
    <div className="ad-stack">
      <section className="ad-card">
        <h2 className="ad-h2">Accounts</h2>
        <FormMessage state={rowState} />
        <div className="ad-table-wrap">
          <table className="ad-table">
            <thead>
              <tr><th>Name</th><th>Email</th><th>Role</th><th><span className="visually-hidden">Actions</span></th></tr>
            </thead>
            <tbody>
              {members.map((m) => (
                <tr key={m.id}>
                  <td>{m.name}{m.id === meId && <span className="ad-muted"> (you)</span>}</td>
                  <td>{m.email}</td>
                  <td>
                    <label className="visually-hidden" htmlFor={`role-${m.id}`}>Role for {m.name}</label>
                    <select
                      id={`role-${m.id}`}
                      defaultValue={m.role}
                      disabled={!canManage || pending}
                      onChange={(e) => {
                        const role = e.target.value;
                        start(async () => setRowState(await changeStaffRole(m.id, role)));
                      }}
                    >
                      {STAFF_ROLES.map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
                    </select>
                  </td>
                  <td className="ad-right">
                    {canManage && m.id !== meId && (
                      <ConfirmButton label="Remove" confirmLabel="Yes, remove" onConfirm={async () => setRowState(await removeStaff(m.id))} />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ul className="ad-role-help">
          {STAFF_ROLES.map((r) => <li key={r}><b>{ROLE_LABELS[r]}:</b> {ROLE_HELP[r]}</li>)}
        </ul>
      </section>

      {canManage && (
        <form action={addAction} className="form ad-card">
          <h2 className="ad-h2">Add an account</h2>
          <FormMessage state={addState} />
          <div className="ad-grid-2">
            <div className="field">
              <label htmlFor="s-name">Name</label>
              <input id="s-name" name="name" required />
            </div>
            <div className="field">
              <label htmlFor="s-email">Email</label>
              <input id="s-email" name="email" type="email" autoComplete="off" required />
            </div>
            <div className="field">
              <label htmlFor="s-role">Role</label>
              <select id="s-role" name="role" defaultValue="manager">
                {STAFF_ROLES.map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
              </select>
            </div>
            <div className="field">
              <label htmlFor="s-password">Temporary password</label>
              <input id="s-password" name="password" type="text" autoComplete="off" minLength={8} required />
              <span className="hint">Share it with them privately. They can change it under Account.</span>
            </div>
          </div>
          <div><SubmitButton busyLabel="Adding…">Add account</SubmitButton></div>
        </form>
      )}
    </div>
  );
}
