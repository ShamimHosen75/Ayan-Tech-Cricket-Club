import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MatchForm } from "@/components/admin/MatchForm";
import { club } from "@/content/club";
import type { MatchRow } from "@/content/db";
import { requireStaff } from "@/lib/admin/auth";
import { matchToForm } from "@/lib/admin/data";
import { createSessionClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Edit match" };

export default async function EditMatchPage({ searchParams }: PageProps<"/admin/matches/edit">) {
  await requireStaff();
  const id = (await searchParams).id;
  if (typeof id !== "string" || !/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await createSessionClient();
  const { data } = await supabase.from("matches").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const m = data as MatchRow;
  return (
    <div className="ad-stack">
      <Link href="/admin/matches" className="link ad-back">← Fixtures &amp; results</Link>
      <header className="ad-head"><h1>{club.shortName} v {m.opponent_name}</h1></header>
      <MatchForm values={matchToForm(m)} clubName={club.shortName} timeZoneLabel={club.timeZoneLabel} />
    </div>
  );
}
