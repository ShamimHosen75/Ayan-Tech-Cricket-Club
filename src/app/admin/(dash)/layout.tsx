import { Suspense } from "react";
import { AdminNav } from "@/components/admin/AdminNav";
import { requireStaff } from "@/lib/admin/auth";
import { ROLE_LABELS } from "@/lib/admin/roles";

async function Shell({ children }: { children: React.ReactNode }) {
  const staff = await requireStaff();
  return (
    <div className="ad-shell">
      <AdminNav name={staff.name} roleLabel={ROLE_LABELS[staff.role]} isAdmin={staff.role === "admin"} />
      <div className="ad-main">{children}</div>
    </div>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="ad-loading">Loading dashboard…</div>}>
      <Shell>{children}</Shell>
    </Suspense>
  );
}
