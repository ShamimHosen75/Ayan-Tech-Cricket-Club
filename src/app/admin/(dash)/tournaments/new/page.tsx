import type { Metadata } from "next";
import Link from "next/link";
import { TournamentForm } from "@/components/admin/TournamentForm";
import { requireStaff } from "@/lib/admin/auth";
import { tournamentToForm } from "@/lib/admin/data";

export const metadata: Metadata = { title: "Add tournament" };

export default async function NewTournamentPage() {
  await requireStaff();
  return (
    <div className="ad-stack">
      <Link href="/admin/tournaments" className="link ad-back">← Tournaments</Link>
      <header className="ad-head"><h1>Add tournament</h1></header>
      <TournamentForm values={tournamentToForm(null)} />
    </div>
  );
}
