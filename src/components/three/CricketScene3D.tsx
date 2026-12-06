"use client";

import { useEffect, useRef, useState } from "react";
import type { SceneHandle } from "./batterScene";
import { BatterIllustration } from "./BatterIllustration";

type Mode = "static" | "loading" | "live";

function supportsWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * Lazy 3D stage. Shows a static illustration first, then loads three.js
 * only when the stage scrolls near the viewport. Stays static when WebGL
 * is missing, and waits for an explicit Play when the visitor prefers
 * reduced motion. The animation pauses off-screen and in hidden tabs.
 */
export function CricketScene3D() {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<SceneHandle | null>(null);
  const visibleRef = useRef(false);
  const [mode, setMode] = useState<Mode>("static");
  const [paused, setPaused] = useState(false);
  const [canAnimate, setCanAnimate] = useState(false);
  const [wantsPlay, setWantsPlay] = useState(false);
  const pausedRef = useRef(paused);

  const sync = () => {
    sceneRef.current?.setActive(visibleRef.current && !pausedRef.current && !document.hidden);
  };

  // Decide whether 3D can run, and whether to start it without asking.
  useEffect(() => {
    if (!supportsWebGL()) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- browser capability check after hydration
    setCanAnimate(true);
    if (!reduce) setWantsPlay(true);
  }, []);

  // Load the scene once it is wanted and the stage is near the viewport.
  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!wantsPlay || !stage || !canvas) return;
    let disposed = false;
    let started = false;

    const io = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting;
        if (entry.isIntersecting && !started) {
          started = true;
          setMode("loading");
          import("./batterScene")
            .then(({ createBatterScene }) => {
              if (disposed) return;
              sceneRef.current = createBatterScene(canvas, stage);
              setMode("live");
              sync();
            })
            .catch(() => setMode("static"));
        }
        sync();
      },
      { rootMargin: "200px 0px" },
    );
    io.observe(stage);
    const onVis = () => sync();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      disposed = true;
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, [wantsPlay]);

  useEffect(() => {
    pausedRef.current = paused;
    sync();
  }, [paused]);

  const live = mode === "live";

  return (
    <figure className="stage3d" aria-labelledby="stage3d-caption">
      <div ref={stageRef} className={`stage3d-view${live ? " is-live" : ""}`} data-mode={mode}>
        <BatterIllustration className="stage3d-fallback" />
        <canvas ref={canvasRef} className="stage3d-canvas" aria-hidden="true" />
      </div>
      <figcaption className="stage3d-bar">
        <span id="stage3d-caption" className="stage3d-cap">
          {live ? "Real-time 3D: the ball drops in and is driven down the ground." : "The drive: the batter meets the ball with a full swing."}
        </span>
        {canAnimate && !wantsPlay && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setWantsPlay(true)}>
            Play 3D animation
          </button>
        )}
        {live && (
          <button type="button" className="btn btn-ghost btn-sm" aria-pressed={paused} onClick={() => setPaused((p) => !p)}>
            {paused ? "Play" : "Pause"}
          </button>
        )}
      </figcaption>
    </figure>
  );
}
