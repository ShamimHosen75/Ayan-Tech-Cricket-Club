import type { Metadata } from "next";
import { AccountForm } from "@/components/admin/AccountForm";
import { requireStaff } from "@/lib/admin/auth";
import { ROLE_LABELS } from "@/lib/admin/roles";

export const metadata: Metadata = { title: "My account" };

export default async function AccountPage() {
  const me = await requireStaff();
  return (
    <div className="ad-stack">
      <header className="ad-head">
        <div>
          <h1>My account</h1>
          <p className="ad-muted">{me.email} · {ROLE_LABELS[me.role]}</p>
        </div>
      </header>
      <section className="ad-card">
        <h2 className="ad-h2">Change password</h2>
        <AccountForm />
      </section>
    </div>
  );
}
