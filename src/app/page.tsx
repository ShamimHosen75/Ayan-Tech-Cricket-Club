import type { Metadata } from "next";
import Link from "next/link";
import { ArticleCard } from "@/components/ArticleCard";
import { EmptyState } from "@/components/EmptyState";
import { FixtureSummary } from "@/components/FixtureSummary";
import { ArrowIcon } from "@/components/Icons";
import { ResultSummary } from "@/components/ResultSummary";
import { Seam } from "@/components/Seam";
import { HomeAbout } from "@/components/home/HomeAbout";
import { HomeGallery } from "@/components/home/HomeGallery";
import { HomeHistory } from "@/components/home/HomeHistory";
import { HomeStage } from "@/components/home/HomeStage";
import { HomeTeam } from "@/components/home/HomeTeam";
import { HomeTournaments } from "@/components/home/HomeTournaments";
import { CricketScene3D } from "@/components/three/CricketScene3D";
import { getArticlesNewestFirst, getContent } from "@/content";
import { club } from "@/content/club";
import { getNow } from "@/lib/clock";
import { getLatestResult, getNextFixture, getPast, getUpcoming } from "@/lib/matches";
import { formatMatchDate, formatMatchTime } from "@/lib/time";
import { canonical } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: club.name },
  description: club.description,
  ...canonical("/"),
};

/** Set to true to animate the hero seam (approved as optional; respects reduced motion). */
const ANIMATE_SEAM = false;

export default async function HomePage() {
  const [now, content] = await Promise.all([getNow(), getContent()]);
  const next = getNextFixture(content.matches, now);
  const latest = getLatestResult(content.matches, now);
  const players = content.players;
  const upcomingCount = getUpcoming(content.matches, now).filter((m) => m.status === "scheduled").length;
  const resultCount = getPast(content.matches, now).filter((m) => m.status === "completed").length;
  const articles = (await getArticlesNewestFirst()).slice(0, 3);

  let feature;
  if (next) {
    feature = <FixtureSummary match={next} />;
  } else if (latest) {
    feature = (
      <div style={{ display: "grid", gap: 20 }}>
        <section className="fx on-dark" aria-labelledby="latest-heading" style={{ padding: 0, overflow: "hidden" }}>
          <h2 id="latest-heading" className="visually-hidden">Latest result</h2>
          <ResultSummary match={latest} />
        </section>
        <p className="muted">No upcoming fixture is scheduled yet. New dates appear here as soon as they are confirmed.</p>
      </div>
    );
  } else {
    feature = (
      <section className="fx on-dark" aria-labelledby="season-heading" style={{ textAlign: "center", padding: 40 }}>
        <h2 id="season-heading" style={{ fontSize: 36, marginBottom: 12 }}>Season fixtures coming soon</h2>
        <p className="muted" style={{ margin: "0 auto 26px", maxWidth: "40ch" }}>
          There are no fixtures or results to show yet. Check club news for the first match announcement.
        </p>
        <Link href="/join" className="btn btn-gold">Join the Club</Link>
      </section>
    );
  }

  return (
    <>
      <section className="hero home-hero on-dark">
        <Seam className="hero-seam" animated={ANIMATE_SEAM} />
        <div className="wrap home-hero-grid">
          <div>
            <div className="home-hero-id">
              <h1>
                Ayan Tech<br /><span className="hero-accent">Cricket Club</span>
              </h1>
            </div>
            <p className="home-hero-copy">{club.tagline}</p>
            <div className="home-hero-actions">
              <Link href="/matches" className="btn btn-ghost">All matches</Link>
              <Link href="/join" className="btn btn-gold">Join the Club</Link>
            </div>
            {next && (
              <p className="home-hero-next">
                <span className="eyebrow">Next fixture</span>
                <Link href={`/matches/${next.slug}`}>
                  {club.shortName} vs {next.opponent.name}
                </Link>
                <time dateTime={next.startsAt} className="num">
                  {formatMatchDate(next.startsAt)} · {formatMatchTime(next.startsAt)}
                </time>
              </p>
            )}
          </div>
          <div className="home-hero-stage">
            <CricketScene3D kind="batter" compact />
          </div>
        </div>
      </section>

      <HomeAbout upcoming={upcomingCount} results={resultCount} side={feature} />

      <HomeStage />

      {next && latest && (
        <section className="sec" aria-labelledby="result-heading" style={{ paddingBottom: 0 }}>
          <div className="wrap split">
            <div>
              <h2 id="result-heading" style={{ fontSize: "clamp(32px, 4vw, 44px)", marginBottom: 12 }}>Latest result</h2>
              <p className="muted" style={{ marginBottom: 16 }}>The most recent completed match, with the official result wording.</p>
              <Link href="/matches/results" className="link">All results</Link>
            </div>
            <ResultSummary match={latest} />
          </div>
        </section>
      )}

      <HomeTeam />

      <HomeGallery />

      <HomeTournaments />

      <HomeHistory />

      {articles.length > 0 && (
        <section className="sec" aria-labelledby="news-heading">
          <div className="wrap">
            <div className="sec-head">
              <h2 id="news-heading">Club news</h2>
              <Link href="/news" className="link">All news</Link>
            </div>
            <div className="grid grid-3">
              {articles.map((a) => <ArticleCard key={a.slug} article={a} />)}
            </div>
          </div>
        </section>
      )}

      {!next && !latest && players.length === 0 && articles.length === 0 && (
        <section className="sec">
          <div className="wrap">
            <EmptyState title="More coming soon">
              <p>Squad profiles and club news will appear here once they are published.</p>
            </EmptyState>
          </div>
        </section>
      )}

      <section className="band on-dark" aria-labelledby="join-heading">
        <div className="wrap band-in">
          <div>
            <h2 id="join-heading">Play for {club.shortName}</h2>
            <p>Players of every level can register interest. Tell us how to reach you and the club will be in touch.</p>
          </div>
          <Link href="/join" className="btn btn-gold" style={{ minWidth: 240 }}>
            Register interest <ArrowIcon />
          </Link>
        </div>
      </section>
    </>
  );
}
