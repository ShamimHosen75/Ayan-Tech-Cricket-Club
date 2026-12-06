import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/admin/LoginForm";
import { hasSupabase } from "@/lib/supabase/env";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <>
      <h1 className="ad-auth-title">Club dashboard</h1>
      {hasSupabase ? (
        <>
          <p className="ad-auth-copy">Sign in to update photos, fixtures, results, tournaments and players.</p>
          <LoginForm />
          <p className="ad-auth-foot">
            No account? Ask a club Admin to add you. <Link href="/" className="link">Back to the site</Link>
          </p>
        </>
      ) : (
        <p className="ad-auth-copy">The dashboard isn&apos;t connected to its database yet. Set the Supabase environment variables described in the README.</p>
      )}
    </>
  );
}
