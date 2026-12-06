import { CricketScene3D } from "@/components/three/CricketScene3D";

export function HomeStage() {
  return (
    <section className="stage-sec on-dark" aria-labelledby="stage-heading">
      <div className="wrap stage-grid">
        <div className="stage-copy">
          <span className="eyebrow">Matchday in 3D</span>
          <h2 id="stage-heading">Down the ground</h2>
          <p>The ball drops in, the front foot goes down the pitch and the bat comes through in one clean arc. Our batter, in club navy and gold, built in real-time 3D.</p>
        </div>
        <CricketScene3D />
      </div>
    </section>
  );
}
