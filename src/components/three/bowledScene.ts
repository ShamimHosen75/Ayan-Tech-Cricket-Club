/**
 * "Bowled" 3D scene: a ball pitches, hits middle stump, the bails fly.
 * Plain three.js, loaded on demand by CricketScene3D so it never blocks
 * the page. Units are metres, so the wicket and ball are true to size.
 */
import * as THREE from "three";

const COLORS = {
  navy: 0x021028,
  gold: 0xfcbc02,
  red: 0xb8030f,
  ivory: 0xfcf1dd,
  willow: 0xe9c983,
  outfield: 0x0d3324,
  pitch: 0xc9ad74,
};

const BALL_R = 0.036 * 1.35; // a touch larger than life so it reads on small screens
const STUMP_H = 0.71;
const STUMP_R = 0.019;
const STUMP_X = [-0.095, 0, 0.095];
const BAIL_LEN = 0.111;
const BAIL_R = 0.0085;
const G = -9.81;

const LOOP = 4.8; // seconds of scene time per delivery
const HIT_AT = 1.2;

export type BowledScene = {
  setActive: (active: boolean) => void;
  dispose: () => void;
};

type Body = {
  mesh: THREE.Object3D;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  spin: THREE.Vector3;
  restY: number;
  home: THREE.Vector3;
  homeRot: THREE.Euler;
};

function stripeTexture() {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 256;
  const g = c.getContext("2d")!;
  for (let i = 0; i < 8; i++) {
    g.fillStyle = i % 2 ? "#c4a76c" : "#cdb27b";
    g.fillRect(0, i * 32, 64, 32);
  }
  // scuffs around the good length
  g.fillStyle = "rgba(120, 90, 50, 0.18)";
  for (let i = 0; i < 60; i++) g.fillRect(Math.random() * 64, 150 + Math.random() * 60, 2, 2);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function outfieldTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const g = c.getContext("2d")!;
  for (let i = 0; i < 16; i++) {
    g.fillStyle = i % 2 ? "#0e3727" : "#0c2f22";
    g.fillRect(0, i * 32, 512, 32);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 3);
  return t;
}

export function createBowledScene(canvas: HTMLCanvasElement, host: HTMLElement): BowledScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(COLORS.navy, 4.5, 11);

  const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 60);
  const lookAt = new THREE.Vector3(0, 0.36, -0.2);

  // ---------- lights: floodlit evening ----------
  scene.add(new THREE.HemisphereLight(0xfff4dc, COLORS.navy, 0.85));
  const key = new THREE.DirectionalLight(0xfff1d2, 2.4);
  key.position.set(3, 6, 3.5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -2.5;
  key.shadow.camera.right = 2.5;
  key.shadow.camera.top = 2.5;
  key.shadow.camera.bottom = -2.5;
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 15;
  key.shadow.bias = -0.0004;
  scene.add(key);
  const rim = new THREE.DirectionalLight(COLORS.gold, 1.4);
  rim.position.set(-3, 2.2, -4);
  scene.add(rim);

  // ---------- ground ----------
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(x: T) => (disposables.push(x), x);

  const outfield = new THREE.Mesh(
    track(new THREE.CircleGeometry(26, 64)),
    track(new THREE.MeshStandardMaterial({ map: track(outfieldTexture()), roughness: 0.95 })),
  );
  outfield.rotation.x = -Math.PI / 2;
  outfield.receiveShadow = true;
  scene.add(outfield);

  const pitch = new THREE.Mesh(
    track(new THREE.PlaneGeometry(3.05, 22)),
    track(new THREE.MeshStandardMaterial({ map: track(stripeTexture()), roughness: 0.9 })),
  );
  pitch.rotation.x = -Math.PI / 2;
  pitch.position.set(0, 0.001, -9.5);
  pitch.receiveShadow = true;
  scene.add(pitch);

  const lineMat = track(new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const line = (w: number, d: number, x: number, z: number) => {
    const m = new THREE.Mesh(track(new THREE.PlaneGeometry(w, d)), lineMat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, 0.002, z);
    scene.add(m);
  };
  line(3.66, 0.05, 0, -1.22); // popping crease
  line(2.64, 0.05, 0, 0); // bowling crease
  line(0.05, 2.44, -1.32, -0.6); // return creases
  line(0.05, 2.44, 1.32, -0.6);

  // ---------- wicket ----------
  const stumpMat = track(new THREE.MeshStandardMaterial({ color: COLORS.ivory, roughness: 0.45 }));
  const bandMat = track(new THREE.MeshStandardMaterial({ color: COLORS.gold, roughness: 0.35, metalness: 0.2 }));
  const navyBandMat = track(new THREE.MeshStandardMaterial({ color: COLORS.navy, roughness: 0.5 }));
  const stumpGeo = track(new THREE.CylinderGeometry(STUMP_R, STUMP_R * 0.92, STUMP_H, 24));
  const bandGeo = track(new THREE.CylinderGeometry(STUMP_R * 1.04, STUMP_R * 1.04, 0.05, 24));
  const capGeo = track(new THREE.SphereGeometry(STUMP_R, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2));

  const stumps = STUMP_X.map((x) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, 0, 0);
    const s = new THREE.Mesh(stumpGeo, stumpMat);
    s.position.y = STUMP_H / 2;
    s.castShadow = true;
    const b1 = new THREE.Mesh(bandGeo, bandMat);
    b1.position.y = STUMP_H - 0.12;
    const b2 = new THREE.Mesh(bandGeo, navyBandMat);
    b2.position.y = STUMP_H - 0.18;
    const cap = new THREE.Mesh(capGeo, stumpMat);
    cap.position.y = STUMP_H;
    pivot.add(s, b1, b2, cap);
    scene.add(pivot);
    return pivot;
  });

  const bailMat = track(new THREE.MeshStandardMaterial({ color: COLORS.willow, roughness: 0.4 }));
  const bailGeo = track(new THREE.CylinderGeometry(BAIL_R, BAIL_R, BAIL_LEN, 12));
  bailGeo.rotateZ(Math.PI / 2);
  const bails: Body[] = [-0.0475, 0.0475].map((x) => {
    const m = new THREE.Mesh(bailGeo, bailMat);
    m.castShadow = true;
    const home = new THREE.Vector3(x, STUMP_H + BAIL_R + 0.004, 0);
    m.position.copy(home);
    scene.add(m);
    return { mesh: m, pos: home.clone(), vel: new THREE.Vector3(), spin: new THREE.Vector3(), restY: BAIL_R, home, homeRot: m.rotation.clone() };
  });

  // ---------- ball ----------
  const ball = new THREE.Group();
  const leather = new THREE.Mesh(
    track(new THREE.SphereGeometry(BALL_R, 48, 32)),
    track(new THREE.MeshPhysicalMaterial({ color: COLORS.red, roughness: 0.38, clearcoat: 0.7, clearcoatRoughness: 0.25 })),
  );
  leather.castShadow = true;
  ball.add(leather);
  const seamMat = track(new THREE.MeshStandardMaterial({ color: COLORS.ivory, roughness: 0.6 }));
  const seamGeo = track(new THREE.TorusGeometry(BALL_R * 1.004, BALL_R * 0.045, 6, 72));
  for (const tilt of [-0.07, 0.07]) {
    const seam = new THREE.Mesh(seamGeo, seamMat);
    seam.rotation.y = Math.PI / 2 + tilt; // seam upright, facing the batter
    ball.add(seam);
  }
  scene.add(ball);

  // ---------- spark burst at impact ----------
  const SPARKS = 46;
  const sparkPos = new Float32Array(SPARKS * 3);
  const sparkVel: THREE.Vector3[] = [];
  const sparkGeo = track(new THREE.BufferGeometry());
  sparkGeo.setAttribute("position", new THREE.BufferAttribute(sparkPos, 3));
  const sparkMat = track(new THREE.PointsMaterial({ color: COLORS.gold, size: 0.022, transparent: true, opacity: 0, depthWrite: false }));
  const sparks = new THREE.Points(sparkGeo, sparkMat);
  scene.add(sparks);
  for (let i = 0; i < SPARKS; i++) sparkVel.push(new THREE.Vector3());

  // ---------- delivery path ----------
  const release = new THREE.Vector3(0.32, 2.15, -17);
  const bounce = new THREE.Vector3(0.07, BALL_R, -2.4);
  const impact = new THREE.Vector3(0.004, 0.43, -STUMP_R - BALL_R * 0.6);
  const BOUNCE_AT = 0.78;

  const ballBody: Body = { mesh: ball, pos: new THREE.Vector3(), vel: new THREE.Vector3(), spin: new THREE.Vector3(), restY: BALL_R, home: release.clone(), homeRot: new THREE.Euler() };

  let hit = false;
  let t = 0;

  function reset() {
    hit = false;
    t = 0;
    stumps.forEach((s) => s.rotation.set(0, 0, 0));
    bails.forEach((b) => {
      b.pos.copy(b.home);
      b.vel.set(0, 0, 0);
      b.spin.set(0, 0, 0);
      b.mesh.position.copy(b.home);
      b.mesh.rotation.copy(b.homeRot);
    });
    ball.rotation.set(0, 0, 0);
    sparkMat.opacity = 0;
  }

  function strike() {
    hit = true;
    ballBody.pos.copy(impact);
    ballBody.vel.set(0.5, 0.9, 1.2);
    const [b1, b2] = bails;
    b1.vel.set(-0.7, 2.5, 1.7);
    b1.spin.set(9, 4, 14);
    b2.vel.set(0.9, 2.9, 1.3);
    b2.spin.set(-7, -5, -16);
    for (let i = 0; i < SPARKS; i++) {
      sparkPos[i * 3] = impact.x;
      sparkPos[i * 3 + 1] = impact.y;
      sparkPos[i * 3 + 2] = impact.z;
      const dir = new THREE.Vector3(Math.random() - 0.5, Math.random() * 0.9, Math.random() * 0.8 - 0.1).normalize();
      sparkVel[i].copy(dir.multiplyScalar(0.8 + Math.random() * 1.6));
    }
    sparkMat.opacity = 1;
  }

  function stepBody(b: Body, dt: number) {
    b.vel.y += G * dt;
    b.pos.addScaledVector(b.vel, dt);
    if (b.pos.y < b.restY) {
      b.pos.y = b.restY;
      if (Math.abs(b.vel.y) > 0.4) {
        b.vel.y *= -0.32;
      } else {
        b.vel.y = 0;
      }
      b.vel.x *= 0.62;
      b.vel.z *= 0.62;
      b.spin.multiplyScalar(0.55);
    }
    b.mesh.position.copy(b.pos);
    b.mesh.rotation.x += b.spin.x * dt;
    b.mesh.rotation.y += b.spin.y * dt;
    b.mesh.rotation.z += b.spin.z * dt;
  }

  const easeOutBack = (x: number) => {
    const c1 = 1.9;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  };

  function update(dt: number) {
    host.dataset.t = t.toFixed(2);
    // slow motion around the moment of impact
    const slow = t > HIT_AT - 0.05 && t < HIT_AT + 0.75 ? 0.32 : 1;
    const sdt = dt * slow;
    t += sdt;

    if (t < BOUNCE_AT) {
      const u = t / BOUNCE_AT;
      ball.position.lerpVectors(release, bounce, u);
      ball.position.y = release.y * (1 - u) * (1 - u * 0.25) + bounce.y * u;
      ball.rotation.x -= 30 * sdt;
    } else if (t < HIT_AT) {
      const v = (t - BOUNCE_AT) / (HIT_AT - BOUNCE_AT);
      ball.position.lerpVectors(bounce, impact, v);
      ball.position.y = bounce.y + (impact.y - bounce.y) * Math.sin((v * Math.PI) / 2);
      ball.rotation.x -= 30 * sdt;
    } else {
      if (!hit) strike();
      ballBody.spin.set(-14, 0, 0);
      stepBody(ballBody, sdt);
      const k = Math.min(1, (t - HIT_AT) / 0.55);
      const e = easeOutBack(k);
      stumps[1].rotation.x = 0.6 * e;
      stumps[1].rotation.z = -0.08 * e;
      stumps[2].rotation.x = 0.22 * e;
      stumps[2].rotation.z = -0.16 * e;
      stumps[0].rotation.x = 0.1 * e;
      stumps[0].rotation.z = 0.05 * e;
      bails.forEach((b) => stepBody(b, sdt));
      for (let i = 0; i < SPARKS; i++) {
        const v = sparkVel[i];
        v.y += G * 0.25 * sdt;
        sparkPos[i * 3] += v.x * sdt;
        sparkPos[i * 3 + 1] += v.y * sdt;
        sparkPos[i * 3 + 2] += v.z * sdt;
      }
      sparkGeo.attributes.position.needsUpdate = true;
      sparkMat.opacity = Math.max(0, 1 - (t - HIT_AT) / 1.1);
    }

    // fade out, reset, fade in
    const fadeOut = Math.min(1, Math.max(0, (t - (LOOP - 0.45)) / 0.45));
    const fadeIn = Math.min(1, t / 0.25);
    canvas.style.opacity = String(Math.min(fadeIn, 1 - fadeOut));
    if (t >= LOOP) reset();
  }

  // ---------- camera: slow drift plus pointer parallax ----------
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const onPointer = (e: PointerEvent) => {
    const r = host.getBoundingClientRect();
    pointer.tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    pointer.ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
  };
  const onLeave = () => {
    pointer.tx = 0;
    pointer.ty = 0;
  };
  host.addEventListener("pointermove", onPointer);
  host.addEventListener("pointerleave", onLeave);

  let clock = 0;
  function placeCamera(dt: number) {
    clock += dt;
    pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 3);
    pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 3);
    const narrow = camera.aspect < 1;
    const angle = 0.85 + Math.sin(clock * 0.18) * 0.14 + pointer.x * 0.3;
    const radius = narrow ? 3.4 : 2.55;
    camera.position.set(Math.sin(angle) * radius, 0.95 + pointer.y * -0.25, lookAt.z + Math.cos(angle) * radius);
    camera.lookAt(lookAt);
  }

  // ---------- sizing ----------
  function resize() {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();

  // ---------- loop ----------
  let raf = 0;
  let last = 0;
  let running = false;
  function frame(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    update(dt);
    placeCamera(dt);
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  }

  reset();
  placeCamera(0);
  ball.position.copy(release);
  renderer.render(scene, camera);

  return {
    setActive(active) {
      if (active === running) return;
      running = active;
      if (active) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      } else {
        cancelAnimationFrame(raf);
      }
    },
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      host.removeEventListener("pointermove", onPointer);
      host.removeEventListener("pointerleave", onLeave);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    },
  };
}
