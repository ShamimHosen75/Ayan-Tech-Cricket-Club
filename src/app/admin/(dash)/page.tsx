import type { Metadata } from "next";
import Link from "next/link";
import type { MatchRow } from "@/content/db";
import { requireStaff } from "@/lib/admin/auth";
import { formatAdminDate } from "@/lib/admin/data";
import { createSessionClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Overview" };

export default async function OverviewPage() {
  const staff = await requireStaff();
  const supabase = await createSessionClient();
  const nowIso = new Date().toISOString();
  const count = (table: string) => supabase.from(table).select("*", { count: "exact", head: true });
  const [photos, players, upcoming, tournaments, awaiting] = await Promise.all([
    count("media"),
    count("players"),
    supabase.from("matches").select("*").eq("status", "scheduled").gte("starts_at", nowIso).order("starts_at").limit(3),
    supabase.from("tournaments").select("*", { count: "exact", head: true }).neq("status", "completed"),
    supabase.from("matches").select("*").eq("status", "scheduled").lt("starts_at", nowIso).order("starts_at", { ascending: false }),
  ]);
  const next = (upcoming.data ?? []) as MatchRow[];
  const needResult = (awaiting.data ?? []) as MatchRow[];

  return (
    <div className="ad-stack">
      <header className="ad-head">
        <div>
          <h1>Hello, {staff.name.split(" ")[0]}</h1>
          <p className="ad-muted">Everything you publish here shows on the website within a few seconds.</p>
        </div>
      </header>

      <div className="ad-quick">
        <Link href="/admin/photos" className="ad-quick-card"><b>Upload photos</b><span>Match day and story photos</span></Link>
        <Link href="/admin/matches/new" className="ad-quick-card"><b>Add a fixture</b><span>Opponent, date, venue</span></Link>
        <Link href="/admin/matches?view=results" className="ad-quick-card"><b>Enter a result</b><span>Score and official wording</span></Link>
        <Link href="/admin/tournaments/new" className="ad-quick-card"><b>Tournament update</b><span>Upcoming or in progress</span></Link>
        <Link href="/admin/players/new" className="ad-quick-card"><b>Add a player</b><span>Profile and photo</span></Link>
      </div>

      {needResult.length > 0 && (
        <section className="ad-card ad-card-warn">
          <h2 className="ad-h2">Waiting for a result</h2>
          <ul className="ad-list">
            {needResult.map((m) => (
              <li key={m.id}>
                <span>v {m.opponent_name} · {formatAdminDate(m.starts_at)}</span>
                <Link href={`/admin/matches/edit?id=${m.id}`} className="link">Enter result</Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <dl className="ad-stats">
        <div><dt>Photos</dt><dd>{photos.count ?? 0}</dd></div>
        <div><dt>Players</dt><dd>{players.count ?? 0}</dd></div>
        <div><dt>Upcoming fixtures</dt><dd>{next.length}{next.length === 3 ? "+" : ""}</dd></div>
        <div><dt>Active tournaments</dt><dd>{tournaments.count ?? 0}</dd></div>
      </dl>

      <section className="ad-card">
        <h2 className="ad-h2">Next fixtures</h2>
        {next.length ? (
          <ul className="ad-list">
            {next.map((m) => (
              <li key={m.id}>
                <span>v {m.opponent_name} · {formatAdminDate(m.starts_at)}{m.venue ? ` · ${m.venue}` : ""}</span>
                <Link href={`/admin/matches/edit?id=${m.id}`} className="link">Edit</Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="ad-muted">No upcoming fixtures. <Link href="/admin/matches/new" className="link">Add one</Link></p>
        )}
      </section>
    </div>
  );
}
