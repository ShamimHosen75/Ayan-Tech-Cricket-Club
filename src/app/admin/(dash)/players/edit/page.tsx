import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PlayerForm } from "@/components/admin/PlayerForm";
import type { PlayerRow } from "@/content/db";
import { requireStaff } from "@/lib/admin/auth";
import { playerToForm } from "@/lib/admin/data";
import { createSessionClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Edit player" };

export default async function EditPlayerPage({ searchParams }: PageProps<"/admin/players/edit">) {
  await requireStaff();
  const id = (await searchParams).id;
  if (typeof id !== "string" || !/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await createSessionClient();
  const { data } = await supabase.from("players").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const p = data as PlayerRow;
  return (
    <div className="ad-stack">
      <Link href="/admin/players" className="link ad-back">← Players</Link>
      <header className="ad-head">
        <h1>{p.name}</h1>
        <a href={`/squad/${p.slug}`} target="_blank" rel="noreferrer" className="ad-btn-plain">View on site ↗</a>
      </header>
      <PlayerForm values={playerToForm(p)} />
    </div>
  );
}
