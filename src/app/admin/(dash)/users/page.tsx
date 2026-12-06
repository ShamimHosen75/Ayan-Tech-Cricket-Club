import type { Metadata } from "next";
import { StaffManager, type StaffMember } from "@/components/admin/StaffManager";
import { requireStaff } from "@/lib/admin/auth";
import type { StaffRole } from "@/lib/admin/roles";
import { hasSecretKey } from "@/lib/supabase/admin";
import { createSessionClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Accounts" };

export default async function UsersPage() {
  const me = await requireStaff();
  const supabase = await createSessionClient();
  const { data } = await supabase.from("staff").select("user_id, email, full_name, role").order("created_at");
  const members: StaffMember[] = (data ?? []).map((r) => ({ id: r.user_id, email: r.email, name: r.full_name || r.email, role: r.role as StaffRole }));
  const isAdmin = me.role === "admin";
  return (
    <div className="ad-stack">
      <header className="ad-head">
        <div>
          <h1>{isAdmin ? "Accounts" : "Team"}</h1>
          <p className="ad-muted">{isAdmin ? "Add Managers and Team Owners, change roles or remove access." : "Only Admins can add or remove dashboard accounts."}</p>
        </div>
      </header>
      {isAdmin && !hasSecretKey() && (
        <p className="ad-alert ad-alert-err" role="alert">Adding and removing accounts needs SUPABASE_SECRET_KEY in the server settings.</p>
      )}
      <StaffManager members={members} meId={me.id} canManage={isAdmin} />
    </div>
  );
}
