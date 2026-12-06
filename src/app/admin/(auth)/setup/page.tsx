import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { SetupForm } from "@/components/admin/SetupForm";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Set up" };

/** Creates the very first Admin account. Closes for good once any dashboard account exists. */
async function SetupGate() {
  const admin = createAdminClient();
  if (!admin) {
    return <p className="ad-auth-copy">Add SUPABASE_SECRET_KEY to the server settings first, then reload this page.</p>;
  }
  const { count, error } = await admin.from("staff").select("*", { count: "exact", head: true });
  if (error) return <p className="ad-auth-copy">Couldn&apos;t reach the database: {error.message}</p>;
  if ((count ?? 0) > 0) {
    return (
      <p className="ad-auth-copy">
        Setup is complete. <Link href="/admin/login" className="link">Sign in</Link>
      </p>
    );
  }
  return (
    <>
      <p className="ad-auth-copy">Create the first Admin account. After this, Admins add everyone else from the dashboard.</p>
      <SetupForm />
    </>
  );
}

export default function SetupPage() {
  return (
    <>
      <h1 className="ad-auth-title">Set up the dashboard</h1>
      <Suspense fallback={<p className="ad-auth-copy">Checking…</p>}>
        <SetupGate />
      </Suspense>
    </>
  );
}
