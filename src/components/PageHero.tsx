import { Seam } from "./Seam";

export function PageHero({ eyebrow, title, intro }: { eyebrow?: string; title: string; intro?: string }) {
  return (
    <section className="page-hero on-dark">
      <Seam />
      <div className="wrap" style={{ position: "relative" }}>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        {intro && <p className="page-hero-sub">{intro}</p>}
      </div>
    </section>
  );
}
