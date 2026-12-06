import Link from "next/link";
import { Crest } from "@/components/Crest";
import { content } from "@/content";
import { club } from "@/content/club";

/** About strip directly below the hero. Figures are counted from published content, never typed in. */
export function HomeAbout({ upcoming, results }: { upcoming: number; results: number }) {
  const story = content.about.story?.[0];
  const facts = [
    { value: content.players.length, label: content.players.length === 1 ? "Player in the squad" : "Players in the squad" },
    { value: upcoming, label: upcoming === 1 ? "Fixture scheduled" : "Fixtures scheduled" },
    { value: results, label: results === 1 ? "Result recorded" : "Results recorded" },
  ].filter((f) => f.value > 0);

  return (
    <section className="sec home-about" aria-labelledby="about-heading">
      <div className="wrap home-about-grid">
        <div className="home-about-crest tilt" aria-hidden="true">
          <Crest size={260} decorative />
        </div>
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
          <Link href="/about" className="link">Read the club story</Link>
        </div>
      </div>
    </section>
  );
}
