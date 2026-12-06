import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { hasSupabase } from "@/lib/supabase/env";
import { createSessionClient } from "@/lib/supabase/server";
import type { StaffRole } from "./roles";

export type Staff = { id: string; email: string; name: string; role: StaffRole };

/** The signed-in dashboard user, or null when signed out or not on the staff list. */
export const getStaff = cache(async (): Promise<Staff | null> => {
  if (!hasSupabase) return null;
  const supabase = await createSessionClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return null;
  const { data } = await supabase.from("staff").select("email, full_name, role").eq("user_id", auth.user.id).maybeSingle();
  if (!data) return null;
  return { id: auth.user.id, email: data.email, name: data.full_name || data.email, role: data.role as StaffRole };
});

/** Use at the top of every dashboard page and server action. */
export async function requireStaff(): Promise<Staff> {
  const staff = await getStaff();
  if (!staff) redirect("/admin/login");
  return staff;
}

export async function requireAdmin(): Promise<Staff> {
  const staff = await requireStaff();
  if (staff.role !== "admin") redirect("/admin");
  return staff;
}
