import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Crest } from "@/components/Crest";
import type { PlayerRow } from "@/content/db";
import { requireStaff } from "@/lib/admin/auth";
import { mediaUrl } from "@/lib/supabase/env";
import { createSessionClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Players" };

export default async function PlayersAdminPage({ searchParams }: PageProps<"/admin/players">) {
  await requireStaff();
  const saved = (await searchParams).saved;
  const supabase = await createSessionClient();
  const { data } = await supabase.from("players").select("*").order("sort_order").order("name");
  const rows = (data ?? []) as PlayerRow[];
  return (
    <div className="ad-stack">
      <header className="ad-head">
        <div>
          <h1>Players</h1>
          <p className="ad-muted">{rows.length} {rows.length === 1 ? "player" : "players"} in the squad.</p>
        </div>
        <Link href="/admin/players/new" className="btn btn-navy">Add player</Link>
      </header>
      {saved && <p className="ad-alert ad-alert-ok" role="status">{saved === "deleted" ? "Player deleted." : "Player saved."}</p>}
      {rows.length ? (
        <ul className="ad-players">
          {rows.map((p) => (
            <li key={p.id}>
              <Link href={`/admin/players/edit?id=${p.id}`} className="ad-player">
                <span className="ad-player-img">
                  {p.photo_path && p.photo_width && p.photo_height ? (
                    <Image src={mediaUrl(p.photo_path)} alt="" width={p.photo_width} height={p.photo_height} sizes="64px" />
                  ) : (
                    <Crest size={36} decorative />
                  )}
                </span>
                <span>
                  <b>{p.name}</b>
                  <small>{p.role}{p.jersey_number !== null ? ` · #${p.jersey_number}` : ""}</small>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="ad-card ad-muted">No players yet.</p>
      )}
    </div>
  );
}
