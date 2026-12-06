import type { Metadata } from "next";
import Image from "next/image";
import { Crest } from "@/components/Crest";
import { EmptyState } from "@/components/EmptyState";
import { PageHero } from "@/components/PageHero";
import { getContent } from "@/content";
import { club } from "@/content/club";
import { canonical } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: "About Ayan Tech Cricket Club: the club story, home ground and leadership.",
  ...canonical("/about"),
};

export default async function AboutPage() {
  const { story, ground, leadership } = (await getContent()).about;
  const nothing = !story?.length && !ground && !leadership?.length;
  return (
    <>
      <PageHero eyebrow="About the club" title={`About ${club.shortName}`} />
      <section className="sec">
        <div className="wrap about-grid">
          <div>
            {story?.length ? (
              <>
                <h2 style={{ fontSize: 40, marginBottom: 16 }}>Our story</h2>
                <div className="prose">{story.map((p, i) => <p key={i}>{p}</p>)}</div>
              </>
            ) : nothing ? (
              <EmptyState title="Our story is coming soon"><p>The club will share its story, home ground and leadership here.</p></EmptyState>
            ) : null}
          </div>
          <aside className="card" style={{ padding: 28, alignSelf: "start", textAlign: "center" }}>
            <Crest size={200} />
            <p className="brand-name" style={{ fontSize: 24, marginTop: 12 }}>{club.name}</p>
          </aside>
        </div>
      </section>
      {(ground || leadership?.length) ? (
        <section className="sec sec-tight-top">
          <div className="wrap grid grid-2">
            {ground && (
              <div className="card" style={{ padding: 32 }}>
                <h2 style={{ fontSize: 32, marginBottom: 12 }}>Home ground</h2>
                {ground.photo && <Image src={ground.photo.src} alt={ground.photo.alt} width={ground.photo.width} height={ground.photo.height} sizes="(max-width: 760px) 100vw, 600px" style={{ width: "100%", height: "auto", borderRadius: 10, marginBottom: 16 }} />}
                <p style={{ fontWeight: 600 }}>{ground.name}</p>
                {ground.address && <p className="muted">{ground.address}</p>}
                {ground.mapUrl && <p style={{ marginTop: 12 }}><a href={ground.mapUrl} className="link">Open in maps</a></p>}
              </div>
            )}
            {leadership?.length ? (
              <div className="card" style={{ padding: 32 }}>
                <h2 style={{ fontSize: 32, marginBottom: 16 }}>Club leadership</h2>
                <dl style={{ display: "grid", gap: 14, margin: 0 }}>
                  {leadership.map((l) => (
                    <div key={l.role} style={{ paddingBottom: 14, borderBottom: "1px solid var(--line)" }}>
                      <dt className="eyebrow muted" style={{ fontSize: 13 }}>{l.role}</dt>
                      <dd style={{ margin: "4px 0 0", fontSize: 19, fontWeight: 600 }}>{l.name}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}
    </>
  );
}
