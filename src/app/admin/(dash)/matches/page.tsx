import type { Metadata } from "next";
import Link from "next/link";
import type { MatchRow } from "@/content/db";
import { requireStaff } from "@/lib/admin/auth";
import { currentTime, formatAdminDate } from "@/lib/admin/data";
import { createSessionClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Fixtures & results" };

const SAVED: Record<string, string> = { fixture: "Fixture saved.", result: "Result saved.", deleted: "Match deleted." };
const STATUS_LABEL: Record<string, string> = { scheduled: "Scheduled", completed: "Result", postponed: "Postponed", cancelled: "Cancelled", abandoned: "Abandoned" };

export default async function MatchesAdminPage({ searchParams }: PageProps<"/admin/matches">) {
  await requireStaff();
  const sp = await searchParams;
  const view = sp.view === "results" ? "results" : "upcoming";
  const saved = typeof sp.saved === "string" ? SAVED[sp.saved] : undefined;
  const supabase = await createSessionClient();
  const { data } = await supabase.from("matches").select("*").order("starts_at", { ascending: view === "upcoming" });
  const now = currentTime();
  const rows = ((data ?? []) as MatchRow[]).filter((m) => {
    const future = new Date(m.starts_at).getTime() > now;
    const upcoming = (m.status === "scheduled" || m.status === "postponed") && future;
    return view === "upcoming" ? upcoming : !upcoming;
  });

  return (
    <div className="ad-stack">
      <header className="ad-head">
        <div>
          <h1>Fixtures &amp; results</h1>
          <p className="ad-muted">Add a fixture before the match. Afterwards, open it, set the status to Completed and enter the score.</p>
        </div>
        <Link href="/admin/matches/new" className="btn btn-navy">Add fixture</Link>
      </header>
      {saved && <p className="ad-alert ad-alert-ok" role="status">{saved}</p>}
      <section className="ad-card">
        <nav className="ad-tabs" aria-label="Match views">
          <Link href="/admin/matches" aria-current={view === "upcoming" ? "page" : undefined}>Upcoming</Link>
          <Link href="/admin/matches?view=results" aria-current={view === "results" ? "page" : undefined}>Past and results</Link>
        </nav>
        {rows.length ? (
          <div className="ad-table-wrap">
            <table className="ad-table">
              <thead><tr><th>Date</th><th>Opponent</th><th>Status</th><th>Result</th><th><span className="visually-hidden">Actions</span></th></tr></thead>
              <tbody>
                {rows.map((m) => {
                  const needsResult = m.status === "scheduled" && new Date(m.starts_at).getTime() <= now;
                  return (
                    <tr key={m.id}>
                      <td className="ad-nowrap">{formatAdminDate(m.starts_at)}</td>
                      <td>{m.opponent_name}{m.competition ? <small className="ad-muted"> · {m.competition}</small> : null}</td>
                      <td><span className={`ad-pill ad-pill-${needsResult ? "warn" : m.status}`}>{needsResult ? "Needs result" : STATUS_LABEL[m.status]}</span></td>
                      <td>{m.result ?? <span className="ad-muted">–</span>}</td>
                      <td className="ad-right"><Link href={`/admin/matches/edit?id=${m.id}`} className="link">{needsResult ? "Enter result" : "Edit"}</Link></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="ad-muted">{view === "upcoming" ? "No upcoming fixtures." : "No past matches yet."}</p>
        )}
      </section>
    </div>
  );
}
