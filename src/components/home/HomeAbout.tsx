import Link from "next/link";
import type { ReactNode } from "react";
import { getContent } from "@/content";
import { club } from "@/content/club";

/** About strip directly below the hero, with the next fixture (or latest result) on the left. Figures are counted from published content, never typed in. */
export async function HomeAbout({ upcoming, results, side }: { upcoming: number; results: number; side: ReactNode }) {
  const content = await getContent();
  const story = content.about.story?.[0];
  const facts = [
    { value: content.players.length, label: content.players.length === 1 ? "Player in the squad" : "Players in the squad" },
    { value: upcoming, label: upcoming === 1 ? "Fixture scheduled" : "Fixtures scheduled" },
    { value: results, label: results === 1 ? "Result recorded" : "Results recorded" },
  ].filter((f) => f.value > 0);

  return (
    <section className="sec home-about" aria-labelledby="about-heading">
      <div className="wrap home-about-grid">
        <div className="home-about-side">{side}</div>
        <div>
          <span className="eyebrow eyebrow-red">About the club</span>
          <h2 id="about-heading">This is {club.shortName}</h2>
          <p className="home-about-lead">{club.description}</p>
          {story && <p className="muted home-about-story">{story}</p>}
          {facts.length > 0 && (
            <dl className="facts">
              {facts.map((f) => (
                <div key={f.label}>
                  <dt>{f.label}</dt>
                  <dd className="num">{f.value}</dd>
                </div>
              ))}
            </dl>
          )}
          <p className="home-about-more"><Link href="/about" className="link">Read the club story</Link></p>
        </div>
      </div>
    </section>
  );
}
