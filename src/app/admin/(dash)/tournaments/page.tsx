import type { Metadata } from "next";
import Link from "next/link";
import type { TournamentRow } from "@/content/db";
import { requireStaff } from "@/lib/admin/auth";
import { createSessionClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Tournaments" };

const STATUS: Record<string, string> = { upcoming: "Upcoming", ongoing: "In progress", completed: "Finished" };

export default async function TournamentsAdminPage({ searchParams }: PageProps<"/admin/tournaments">) {
  await requireStaff();
  const saved = (await searchParams).saved;
  const supabase = await createSessionClient();
  const { data } = await supabase.from("tournaments").select("*").order("starts_on", { ascending: false, nullsFirst: true }).order("created_at", { ascending: false });
  const rows = (data ?? []) as TournamentRow[];
  return (
    <div className="ad-stack">
      <header className="ad-head">
        <div>
          <h1>Tournaments</h1>
          <p className="ad-muted">Upcoming and in-progress tournaments show on the home page with their latest update. Finished ones with an official finish go into the tournament record.</p>
        </div>
        <Link href="/admin/tournaments/new" className="btn btn-navy">Add tournament</Link>
      </header>
      {saved && <p className="ad-alert ad-alert-ok" role="status">{saved === "deleted" ? "Tournament deleted." : "Tournament saved."}</p>}
      <section className="ad-card">
        {rows.length ? (
          <div className="ad-table-wrap">
            <table className="ad-table">
              <thead><tr><th>Tournament</th><th>Season</th><th>Dates</th><th>Status</th><th><span className="visually-hidden">Actions</span></th></tr></thead>
              <tbody>
                {rows.map((t) => (
                  <tr key={t.id}>
                    <td>{t.name}</td>
                    <td>{t.season || <span className="ad-muted">–</span>}</td>
                    <td className="ad-nowrap">{t.starts_on ? `${t.starts_on}${t.ends_on ? ` to ${t.ends_on}` : ""}` : <span className="ad-muted">–</span>}</td>
                    <td><span className={`ad-pill ad-pill-${t.status}`}>{STATUS[t.status]}{t.finish ? `: ${t.finish}` : ""}</span></td>
                    <td className="ad-right"><Link href={`/admin/tournaments/edit?id=${t.id}`} className="link">Edit</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="ad-muted">No tournaments yet.</p>
        )}
      </section>
    </div>
  );
}
