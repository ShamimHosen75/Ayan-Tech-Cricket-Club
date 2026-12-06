import type { Metadata } from "next";
import Link from "next/link";
import { MatchForm } from "@/components/admin/MatchForm";
import { club } from "@/content/club";
import { requireStaff } from "@/lib/admin/auth";
import { matchToForm } from "@/lib/admin/data";

export const metadata: Metadata = { title: "Add fixture" };

export default async function NewMatchPage() {
  await requireStaff();
  return (
    <div className="ad-stack">
      <Link href="/admin/matches" className="link ad-back">← Fixtures &amp; results</Link>
      <header className="ad-head"><h1>Add fixture</h1></header>
      <MatchForm values={matchToForm(null)} clubName={club.shortName} timeZoneLabel={club.timeZoneLabel} />
    </div>
  );
}
