import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BackIcon } from "@/components/Icons";
import { PlayerPhoto } from "@/components/PlayerCard";
import { Seam } from "@/components/Seam";
import { getContent, getPlayer } from "@/content";
import { canonical, staticSlugs } from "@/lib/site";

export async function generateStaticParams() {
  return staticSlugs((await getContent()).players);
}

export async function generateMetadata({ params }: PageProps<"/squad/[slug]">): Promise<Metadata> {
  const p = await getPlayer((await params).slug);
  if (!p) return {};
  const description = `${p.name}, ${p.role.toLowerCase()} for Ayan Tech Cricket Club.`;
  return { title: p.name, description, openGraph: { title: p.name, description }, ...canonical(`/squad/${p.slug}`) };
}

export default async function PlayerPage({ params }: PageProps<"/squad/[slug]">) {
  const player = await getPlayer((await params).slug);
  if (!player) notFound();
  const [first, ...rest] = player.name.split(" ");
  const styles = [
    player.battingStyle && { k: "Batting", v: player.battingStyle },
    player.bowlingStyle && { k: "Bowling", v: player.bowlingStyle },
  ].filter(Boolean) as { k: string; v: string }[];

  return (
    <>
      <section className="hero on-dark" style={{ paddingTop: 40 }}>
        <Seam className="detail-seam" />
        <div className="wrap" style={{ position: "relative" }}>
          <Link href="/squad" className="link back-link"><BackIcon /> Full squad</Link>
          <div className="profile-head">
            <div className="ph profile-photo">
              <PlayerPhoto player={player} sizes="(max-width: 760px) 60vw, 360px" priority />
              {player.jerseyNumber !== undefined && <span className="jn" aria-hidden="true">{player.jerseyNumber}</span>}
              {!player.photo && <span className="initials" style={{ fontSize: 14 }}>No photo yet</span>}
            </div>
            <div className="profile-text">
              <p className="eyebrow" style={{ color: "var(--gold)", marginBottom: 10 }}>
                {player.role}{player.jerseyNumber !== undefined ? ` · No. ${player.jerseyNumber}` : ""}
              </p>
              <h1 className="profile-name">{first}{rest.length ? <><br />{rest.join(" ")}</> : null}</h1>
              {styles.length > 0 && (
                <dl className="profile-styles">
                  {styles.map((s) => (
                    <div key={s.k}><dt className="eyebrow muted">{s.k}</dt><dd>{s.v}</dd></div>
                  ))}
                </dl>
              )}
            </div>
          </div>
        </div>
      </section>
      {(player.bio?.length || player.stats?.length) ? (
        <section className="sec">
          <div className="wrap profile-body">
            {player.bio?.length ? (
              <div>
                <h2 style={{ fontSize: 36, marginBottom: 16 }}>About {first}</h2>
                <div className="prose">{player.bio.map((p, i) => <p key={i}>{p}</p>)}</div>
              </div>
            ) : null}
            {player.stats?.length ? (
              <div>
                <h2 style={{ fontSize: 36, marginBottom: 6 }}>Statistics</h2>
                {player.statsLabel && <p className="muted" style={{ marginBottom: 16, fontSize: 15 }}>{player.statsLabel}</p>}
                <dl className="card stats">
                  {player.stats.map((s) => (
                    <div key={s.label}><dt className="eyebrow muted">{s.label}</dt><dd className="num">{s.value}</dd></div>
                  ))}
                </dl>
              </div>
            ) : null}
          </div>
        </section>
      ) : (
        <section className="sec"><div className="wrap"><p className="muted">More about {first} will be added soon.</p></div></section>
      )}
    </>
  );
}
