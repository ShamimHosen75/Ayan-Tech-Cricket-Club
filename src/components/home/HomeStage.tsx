import { CricketScene3D } from "@/components/three/CricketScene3D";

export function HomeStage() {
  return (
    <section className="stage-sec on-dark" aria-labelledby="stage-heading">
      <div className="wrap stage-grid">
        <div className="stage-copy">
          <span className="eyebrow">Matchday in 3D</span>
          <h2 id="stage-heading">Hit the stumps</h2>
          <p>Line, length and a little movement off the seam. Watch the delivery pitch and take out middle stump, built in real-time 3D at true wicket scale.</p>
        </div>
        <CricketScene3D />
      </div>
    </section>
  );
}
