import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TournamentForm } from "@/components/admin/TournamentForm";
import type { TournamentRow } from "@/content/db";
import { requireStaff } from "@/lib/admin/auth";
import { tournamentToForm } from "@/lib/admin/data";
import { createSessionClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Edit tournament" };

export default async function EditTournamentPage({ searchParams }: PageProps<"/admin/tournaments/edit">) {
  await requireStaff();
  const id = (await searchParams).id;
  if (typeof id !== "string" || !/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await createSessionClient();
  const { data } = await supabase.from("tournaments").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const t = data as TournamentRow;
  return (
    <div className="ad-stack">
      <Link href="/admin/tournaments" className="link ad-back">← Tournaments</Link>
      <header className="ad-head"><h1>{t.name}</h1></header>
      <TournamentForm values={tournamentToForm(t)} />
    </div>
  );
}
