import type { Metadata } from "next";
import Link from "next/link";
import type { MediaRow } from "@/content/db";
import { PhotoGrid } from "@/components/admin/PhotoGrid";
import { PhotoUploader } from "@/components/admin/PhotoUploader";
import { requireStaff } from "@/lib/admin/auth";
import { todayInClubZone } from "@/lib/admin/data";
import { mediaUrl } from "@/lib/supabase/env";
import { createSessionClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Photos" };

export default async function PhotosPage({ searchParams }: PageProps<"/admin/photos">) {
  await requireStaff();
  const kind = (await searchParams).kind;
  const filter = kind === "match" || kind === "story" ? kind : "all";
  const supabase = await createSessionClient();
  let query = supabase.from("media").select("*").order("taken_on", { ascending: false, nullsFirst: false }).order("created_at", { ascending: false }).limit(200);
  if (filter !== "all") query = query.eq("kind", filter);
  const { data } = await query;
  const photos = ((data ?? []) as MediaRow[]).map((r) => ({
    id: r.id, kind: r.kind, title: r.title, caption: r.caption, date: r.taken_on, src: mediaUrl(r.path), width: r.width, height: r.height, alt: r.alt,
  }));

  return (
    <div className="ad-stack">
      <header className="ad-head">
        <div>
          <h1>Photos</h1>
          <p className="ad-muted">The newest 24 appear in the home page gallery. Story photos get a &quot;Story&quot; label.</p>
        </div>
      </header>
      <PhotoUploader today={todayInClubZone()} />
      <section className="ad-card">
        <div className="ad-card-head">
          <h2 className="ad-h2">Published photos</h2>
          <nav className="ad-tabs" aria-label="Filter photos">
            {(["all", "match", "story"] as const).map((k) => (
              <Link key={k} href={k === "all" ? "/admin/photos" : `/admin/photos?kind=${k}`} aria-current={filter === k ? "page" : undefined}>
                {k === "all" ? "All" : k === "match" ? "Match" : "Story"}
              </Link>
            ))}
          </nav>
        </div>
        {photos.length ? <PhotoGrid photos={photos} /> : <p className="ad-muted">No photos yet.</p>}
      </section>
    </div>
  );
}
