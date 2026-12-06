import type { Metadata } from "next";
import Link from "next/link";
import { PlayerForm } from "@/components/admin/PlayerForm";
import { requireStaff } from "@/lib/admin/auth";
import { playerToForm } from "@/lib/admin/data";

export const metadata: Metadata = { title: "Add player" };

export default async function NewPlayerPage() {
  await requireStaff();
  return (
    <div className="ad-stack">
      <Link href="/admin/players" className="link ad-back">← Players</Link>
      <header className="ad-head"><h1>Add player</h1></header>
      <PlayerForm values={playerToForm(null)} />
    </div>
  );
}
