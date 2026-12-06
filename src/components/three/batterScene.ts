/**
 * "Drive" 3D scene: the ball drops in, the batter steps forward and
 * drives it back down the ground. An original, code-built batter in the club's navy and gold kit.
 *
 * The body is posed from a few keyframed control points (pelvis, front foot,
 * bat grip and bat angle). Arms and legs are solved with two-bone IK so the
 * hands always stay on the handle and the feet stay planted.
 *
 * Plain three.js, loaded on demand by CricketScene3D. Units are metres.
 * Axes: the bowler is towards -z, the batter (right-handed) faces +x.
 */
import * as THREE from "three";

const C = {
  navy: 0x0b1d4a,
  navyDeep: 0x021028,
  gold: 0xfcbc02,
  ivory: 0xfcf1dd,
  skin: 0xc68a5e,
  willow: 0xe8cf9c,
  grip: 0x1a1a1a,
  white: 0xf4f1ea,
  red: 0xb8030f,
  outfield: 0x0d3324,
};

const BALL_R = 0.036 * 1.3;
const LOOP = 4.6;
const CONTACT = 1.95;

export type SceneHandle = {
  setActive: (active: boolean) => void;
  dispose: () => void;
};

// ---------------------------------------------------------------- keyframes
type Pose = {
  pelvis: [number, number, number];
  front: [number, number, number]; // left (front) foot
  grip: [number, number, number]; // top hand on the handle
  theta: number; // bat angle in the y-z plane: 0 = up, PI = down
  yaw: number; // chest rotation towards the bowler
  lean: number; // forward lean of the torso
};

const KEYS: { t: number; p: Pose }[] = [
  { t: 0.0, p: { pelvis: [0, 0.93, 0.02], front: [0.02, 0, -0.24], grip: [0.24, 0.92, 0.04], theta: 2.85, yaw: 0, lean: 0.18 } },
  { t: 0.55, p: { pelvis: [0, 0.92, 0.02], front: [0.02, 0, -0.24], grip: [0.25, 0.94, 0.02], theta: 2.95, yaw: 0, lean: 0.2 } },
  { t: 1.25, p: { pelvis: [0, 0.94, 0.04], front: [0.02, 0, -0.26], grip: [0.12, 1.38, 0.24], theta: 0.75, yaw: -0.15, lean: 0.12 } },
  { t: 1.6, p: { pelvis: [0.04, 0.9, -0.1], front: [0.14, 0, -0.56], grip: [0.16, 1.3, 0.12], theta: 0.6, yaw: -0.1, lean: 0.22 } },
  { t: CONTACT, p: { pelvis: [0.08, 0.86, -0.2], front: [0.16, 0, -0.62], grip: [0.34, 0.86, -0.34], theta: Math.PI + 0.18, yaw: 0.05, lean: 0.36 } },
  { t: 2.35, p: { pelvis: [0.08, 0.88, -0.22], front: [0.16, 0, -0.62], grip: [0.28, 1.3, -0.42], theta: Math.PI + 1.25, yaw: 0.35, lean: 0.28 } },
  { t: 2.8, p: { pelvis: [0.06, 0.9, -0.2], front: [0.16, 0, -0.62], grip: [0.08, 1.62, -0.22], theta: Math.PI + 2.15, yaw: 0.5, lean: 0.18 } },
  { t: 3.7, p: { pelvis: [0.06, 0.9, -0.2], front: [0.16, 0, -0.62], grip: [0.08, 1.6, -0.2], theta: Math.PI + 2.2, yaw: 0.5, lean: 0.16 } },
  { t: LOOP, p: { pelvis: [0, 0.93, 0.02], front: [0.02, 0, -0.24], grip: [0.24, 0.92, 0.04], theta: 2.85 + Math.PI * 2, yaw: 0, lean: 0.18 } },
];

function flat(p: Pose) {
  return [...p.pelvis, ...p.front, ...p.grip, p.theta, p.yaw, p.lean];
}
const KEYV = KEYS.map((k) => flat(k.p));

/** Catmull-Rom through the keyframes, clamped at the ends. */
function sample(t: number, out: number[]) {
  let i = 0;
  while (i < KEYS.length - 2 && t > KEYS[i + 1].t) i++;
  const t0 = KEYS[i].t;
  const t1 = KEYS[i + 1].t;
  const u = Math.min(1, Math.max(0, (t - t0) / (t1 - t0)));
  const a = KEYV[Math.max(0, i - 1)];
  const b = KEYV[i];
  const c = KEYV[i + 1];
  const d = KEYV[Math.min(KEYV.length - 1, i + 2)];
  const u2 = u * u;
  const u3 = u2 * u;
  for (let k = 0; k < b.length; k++) {
    out[k] = 0.5 * (2 * b[k] + (-a[k] + c[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u2 + (-a[k] + 3 * b[k] - 3 * c[k] + d[k]) * u3);
  }
  // the loop's last key repeats the first with theta + 2PI so the bat keeps turning the same way
  out[9] = ((out[9] % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
}

const batDir = (theta: number, v = new THREE.Vector3()) => v.set(0.12, Math.cos(theta), Math.sin(theta)).normalize();

// ---------------------------------------------------------------- helpers
const UP = new THREE.Vector3(0, 1, 0);
const tmpA = new THREE.Vector3();
const tmpB = new THREE.Vector3();
const tmpC = new THREE.Vector3();

/** Two-bone IK: returns the middle joint for root -> target with fixed lengths. */
function solveIK(root: THREE.Vector3, target: THREE.Vector3, l1: number, l2: number, pole: THREE.Vector3, out: THREE.Vector3) {
  const dir = tmpA.subVectors(target, root);
  let d = dir.length();
  d = Math.min(Math.max(d, Math.abs(l1 - l2) + 1e-4), l1 + l2 - 1e-4);
  dir.normalize();
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const bend = tmpB.copy(pole).addScaledVector(dir, -pole.dot(dir)).normalize();
  return out.copy(root).addScaledVector(dir, a).addScaledVector(bend, h);
}

/** Place a Y-aligned mesh so it runs from a to b. */
function span(mesh: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3) {
  mesh.position.addVectors(a, b).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(UP, tmpC.subVectors(b, a).normalize());
}

export function createBatterScene(canvas: HTMLCanvasElement, host: HTMLElement): SceneHandle {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(C.navyDeep, 6, 16);
  const camera = new THREE.PerspectiveCamera(32, 1, 0.05, 60);
  const lookAt = new THREE.Vector3(0.1, 0.84, -0.45);

  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(x: T) => (disposables.push(x), x);
  const mat = (color: number, rough = 0.55, metal = 0) => track(new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal }));

  // ---------- lights ----------
  scene.add(new THREE.HemisphereLight(0xfff4dc, C.navyDeep, 0.9));
  const key = new THREE.DirectionalLight(0xfff1d2, 2.6);
  key.position.set(3.5, 6, -2);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -2.5, right: 2.5, top: 2.5, bottom: -2.5, near: 1, far: 15 });
  key.shadow.bias = -0.0004;
  scene.add(key);
  const rim = new THREE.DirectionalLight(C.gold, 1.6);
  rim.position.set(-3, 2.5, 2);
  scene.add(rim);

  // ---------- ground ----------
  const outfield = new THREE.Mesh(track(new THREE.CircleGeometry(26, 64)), mat(C.outfield, 0.95));
  outfield.rotation.x = -Math.PI / 2;
  outfield.receiveShadow = true;
  scene.add(outfield);
  const pitch = new THREE.Mesh(track(new THREE.PlaneGeometry(3.05, 22)), mat(0xc9ad74, 0.9));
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
  line(3.66, 0.05, 0, -0.32); // popping crease
  line(2.64, 0.05, 0, 0.9); // bowling crease

  // ---------- stumps behind the batter ----------
  const stumpMat = mat(C.ivory, 0.45);
  const stumpGeo = track(new THREE.CylinderGeometry(0.019, 0.017, 0.71, 16));
  for (const x of [-0.095, 0, 0.095]) {
    const s = new THREE.Mesh(stumpGeo, stumpMat);
    s.position.set(x - 0.05, 0.355, 0.9);
    s.castShadow = true;
    scene.add(s);
  }
  const bailGeo = track(new THREE.CylinderGeometry(0.0085, 0.0085, 0.11, 8));
  bailGeo.rotateZ(Math.PI / 2);
  for (const x of [-0.0475, 0.0475]) {
    const b = new THREE.Mesh(bailGeo, mat(C.willow, 0.4));
    b.position.set(x - 0.05, 0.72, 0.9);
    scene.add(b);
  }

  // ---------- batter ----------
  const kit = mat(C.navy, 0.62);
  const gold = mat(C.gold, 0.35, 0.25);
  const skin = mat(C.skin, 0.6);
  const white = mat(C.white, 0.5);
  const cast = <T extends THREE.Mesh>(m: T) => ((m.castShadow = true), m);
  const capsule = (r: number, len: number, m: THREE.Material) => cast(new THREE.Mesh(track(new THREE.CapsuleGeometry(r, len, 6, 14)), m));

  const L = { thigh: 0.46, shin: 0.46, upper: 0.29, fore: 0.27 };

  const torso = new THREE.Group();
  const chestMesh = capsule(0.15, 0.34, kit);
  chestMesh.scale.set(1.15, 1, 0.82);
  chestMesh.position.y = 0.25;
  const collar = cast(new THREE.Mesh(track(new THREE.TorusGeometry(0.075, 0.012, 8, 24)), gold));
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.52;
  const belt = cast(new THREE.Mesh(track(new THREE.TorusGeometry(0.15, 0.018, 8, 32)), gold));
  belt.rotation.x = Math.PI / 2;
  belt.scale.set(1.15, 0.82, 1);
  belt.position.y = 0.02;
  // gold side panels
  for (const z of [-1, 1]) {
    const panel = cast(new THREE.Mesh(track(new THREE.BoxGeometry(0.02, 0.32, 0.03)), gold));
    panel.position.set(0, 0.26, z * 0.123);
    torso.add(panel);
  }
  const hipsMesh = capsule(0.14, 0.08, kit);
  hipsMesh.scale.set(1.1, 1, 0.95);
  hipsMesh.rotation.x = Math.PI / 2;
  torso.add(chestMesh, collar, belt);
  scene.add(torso, hipsMesh);

  const head = new THREE.Group();
  const face = cast(new THREE.Mesh(track(new THREE.SphereGeometry(0.095, 24, 16)), skin));
  face.scale.set(1, 1.1, 0.95);
  const helmet = cast(new THREE.Mesh(track(new THREE.SphereGeometry(0.115, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.55)), kit));
  helmet.position.y = 0.02;
  const peak = cast(new THREE.Mesh(track(new THREE.BoxGeometry(0.09, 0.012, 0.16)), kit));
  peak.position.set(0.12, 0.035, 0);
  peak.rotation.z = -0.25;
  const grilleMat = gold;
  const grille = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    // a half ring in the horizontal plane, curving round the front of the face (+x)
    const bar = cast(new THREE.Mesh(track(new THREE.TorusGeometry(0.112, 0.005, 6, 24, Math.PI)), grilleMat));
    bar.rotation.x = Math.PI / 2;
    const holder = new THREE.Group();
    holder.rotation.y = Math.PI / 2;
    holder.position.y = -0.015 - i * 0.032;
    holder.add(bar);
    grille.add(holder);
  }
  head.add(face, helmet, peak, grille);
  scene.add(head);

  const neck = capsule(0.045, 0.06, skin);
  scene.add(neck);

  const limb = (r: number, len: number, m: THREE.Material) => {
    const g = new THREE.Group();
    const c = capsule(r, len, m);
    g.add(c);
    scene.add(g);
    return g;
  };
  const armL = { upper: limb(0.05, L.upper - 0.06, kit), fore: limb(0.042, L.fore - 0.06, skin) };
  const armR = { upper: limb(0.05, L.upper - 0.06, kit), fore: limb(0.042, L.fore - 0.06, skin) };
  for (const arm of [armL, armR]) {
    const cuff = cast(new THREE.Mesh(track(new THREE.CylinderGeometry(0.054, 0.054, 0.03, 16)), gold));
    cuff.position.y = -(L.upper - 0.06) / 2 + 0.01;
    arm.upper.add(cuff);
  }
  const legL = { thigh: limb(0.075, L.thigh - 0.1, kit), shin: limb(0.07, L.shin - 0.12, kit) };
  const legR = { thigh: limb(0.075, L.thigh - 0.1, kit), shin: limb(0.07, L.shin - 0.12, kit) };
  // batting pads: a flat front plate with gold straps over each shin
  for (const leg of [legL, legR]) {
    const pad = cast(new THREE.Mesh(track(new THREE.BoxGeometry(0.13, L.shin + 0.02, 0.06)), kit));
    pad.position.set(0.05, 0, 0);
    pad.rotation.y = Math.PI / 2;
    const strap = cast(new THREE.Mesh(track(new THREE.BoxGeometry(0.135, 0.02, 0.065)), gold));
    strap.rotation.y = Math.PI / 2;
    strap.position.set(0.05, 0.08, 0);
    const strap2 = strap.clone();
    strap2.position.y = -0.1;
    leg.shin.add(pad, strap, strap2);
  }
  const knees = [0, 1].map(() => {
    const k = cast(new THREE.Mesh(track(new THREE.SphereGeometry(0.075, 16, 12)), kit));
    scene.add(k);
    return k;
  });
  const shoes = [0, 1].map(() => {
    const s = cast(new THREE.Mesh(track(new THREE.BoxGeometry(0.26, 0.07, 0.1)), white));
    const sole = cast(new THREE.Mesh(track(new THREE.BoxGeometry(0.27, 0.015, 0.105)), gold));
    sole.position.y = -0.035;
    s.add(sole);
    scene.add(s);
    return s;
  });
  const gloves = [0, 1].map(() => {
    const g = cast(new THREE.Mesh(track(new THREE.SphereGeometry(0.052, 16, 12)), white));
    g.scale.set(1, 1.15, 1);
    const band = cast(new THREE.Mesh(track(new THREE.CylinderGeometry(0.05, 0.05, 0.025, 14)), gold));
    band.position.y = 0.045;
    g.add(band);
    scene.add(g);
    return g;
  });

  // bat: Y axis runs from the top of the handle towards the toe
  const bat = new THREE.Group();
  const handle = cast(new THREE.Mesh(track(new THREE.CylinderGeometry(0.016, 0.018, 0.3, 12)), mat(C.grip, 0.8)));
  handle.position.y = 0.11;
  const blade = cast(new THREE.Mesh(track(new THREE.BoxGeometry(0.108, 0.56, 0.038)), mat(C.willow, 0.5)));
  blade.position.y = 0.26 + 0.28;
  const spine = cast(new THREE.Mesh(track(new THREE.BoxGeometry(0.05, 0.5, 0.03)), mat(C.willow, 0.5)));
  spine.position.set(0, 0.55, -0.025);
  const sticker = cast(new THREE.Mesh(track(new THREE.BoxGeometry(0.09, 0.14, 0.002)), gold));
  sticker.position.set(0, 0.42, -0.041);
  bat.add(handle, blade, spine, sticker);
  scene.add(bat);

  // ---------- ball and trail ----------
  const ball = new THREE.Group();
  const leather = cast(new THREE.Mesh(track(new THREE.SphereGeometry(BALL_R, 40, 28)), track(new THREE.MeshPhysicalMaterial({ color: C.white, roughness: 0.4, clearcoat: 0.6 }))));
  const seamGeo = track(new THREE.TorusGeometry(BALL_R * 1.004, BALL_R * 0.05, 6, 64));
  const seamMat = mat(C.red, 0.6);
  for (const tilt of [-0.07, 0.07]) {
    const seam = new THREE.Mesh(seamGeo, seamMat);
    seam.rotation.y = Math.PI / 2 + tilt;
    ball.add(seam);
  }
  ball.add(leather);
  scene.add(ball);

  const TRAIL = 14;
  const trailPos = new Float32Array(TRAIL * 3);
  const trailGeo = track(new THREE.BufferGeometry());
  trailGeo.setAttribute("position", new THREE.BufferAttribute(trailPos, 3));
  const trailMat = track(new THREE.PointsMaterial({ color: C.gold, size: 0.05, transparent: true, opacity: 0, depthWrite: false }));
  scene.add(new THREE.Points(trailGeo, trailMat));
  const history: THREE.Vector3[] = Array.from({ length: TRAIL }, () => new THREE.Vector3());

  const SPARKS = 40;
  const sparkPos = new Float32Array(SPARKS * 3);
  const sparkVel = Array.from({ length: SPARKS }, () => new THREE.Vector3());
  const sparkGeo = track(new THREE.BufferGeometry());
  sparkGeo.setAttribute("position", new THREE.BufferAttribute(sparkPos, 3));
  const sparkMat = track(new THREE.PointsMaterial({ color: C.gold, size: 0.025, transparent: true, opacity: 0, depthWrite: false }));
  scene.add(new THREE.Points(sparkGeo, sparkMat));

  // ---------- per-frame posing ----------
  const v = new Array(12).fill(0);
  const P = {
    pelvis: new THREE.Vector3(),
    chest: new THREE.Vector3(),
    neck: new THREE.Vector3(),
    head: new THREE.Vector3(),
    shL: new THREE.Vector3(),
    shR: new THREE.Vector3(),
    hipL: new THREE.Vector3(),
    hipR: new THREE.Vector3(),
    footL: new THREE.Vector3(),
    footR: new THREE.Vector3(0.0, 0.07, 0.32),
    kneeL: new THREE.Vector3(),
    kneeR: new THREE.Vector3(),
    grip: new THREE.Vector3(),
    gripLow: new THREE.Vector3(),
    elbowL: new THREE.Vector3(),
    elbowR: new THREE.Vector3(),
    dir: new THREE.Vector3(),
  };
  const kneePole = new THREE.Vector3(1, 0.1, 0);
  const elbowPoleL = new THREE.Vector3(0.2, -1, -0.6);
  const elbowPoleR = new THREE.Vector3(0.4, -1, 0.5);
  const basis = new THREE.Matrix4();
  const side = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const torsoQ = new THREE.Quaternion();
  const euler = new THREE.Euler();

  function pose(t: number) {
    sample(t, v);
    P.pelvis.set(v[0], v[1], v[2]);
    P.footL.set(v[3], 0.07, v[5]);
    P.grip.set(v[6], v[7], v[8]);
    const theta = v[9];
    const yaw = v[10];
    const lean = v[11];

    // torso leans forward (towards +x) and turns towards the bowler (-z)
    euler.set(0, yaw, -lean, "YXZ");
    torsoQ.setFromEuler(euler);
    torso.position.copy(P.pelvis);
    torso.quaternion.copy(torsoQ);
    hipsMesh.position.copy(P.pelvis);
    P.chest.set(0, 0.45, 0).applyQuaternion(torsoQ).add(P.pelvis);
    P.shL.set(0, 0.44, -0.19).applyQuaternion(torsoQ).add(P.pelvis);
    P.shR.set(0, 0.44, 0.19).applyQuaternion(torsoQ).add(P.pelvis);
    P.neck.set(0, 0.6, 0).applyQuaternion(torsoQ).add(P.pelvis);
    span(neck, P.chest, P.neck);
    // head stays level-ish and looks down the pitch at the ball
    P.head.set(0.02, 0.72, -0.02).applyQuaternion(torsoQ).add(P.pelvis);
    head.position.copy(P.head);
    head.rotation.set(0, 0.85 - yaw * 0.4, -0.2);

    // legs
    P.hipL.set(0, -0.04, -0.1).applyQuaternion(torsoQ).add(P.pelvis);
    P.hipR.set(0, -0.04, 0.1).applyQuaternion(torsoQ).add(P.pelvis);
    solveIK(P.hipL, P.footL, L.thigh, L.shin, kneePole, P.kneeL);
    solveIK(P.hipR, P.footR, L.thigh, L.shin, kneePole, P.kneeR);
    span(legL.thigh, P.hipL, P.kneeL);
    span(legL.shin, P.kneeL, P.footL);
    span(legR.thigh, P.hipR, P.kneeR);
    span(legR.shin, P.kneeR, P.footR);
    knees[0].position.copy(P.kneeL);
    knees[1].position.copy(P.kneeR);
    shoes[0].position.set(P.footL.x + 0.05, 0.035, P.footL.z);
    shoes[0].rotation.y = -0.35;
    shoes[1].position.set(P.footR.x + 0.05, 0.035, P.footR.z);
    shoes[1].rotation.y = 0.1;

    // bat and hands
    batDir(theta, P.dir);
    side.set(1, 0, 0).addScaledVector(P.dir, -P.dir.x).normalize();
    normal.crossVectors(side, P.dir);
    basis.makeBasis(side, P.dir, normal);
    bat.quaternion.setFromRotationMatrix(basis);
    bat.position.copy(P.grip).addScaledVector(P.dir, -0.02);
    P.gripLow.copy(P.grip).addScaledVector(P.dir, 0.11);
    gloves[0].position.copy(P.grip);
    gloves[1].position.copy(P.gripLow);
    solveIK(P.shL, P.grip, L.upper, L.fore, elbowPoleL, P.elbowL);
    solveIK(P.shR, P.gripLow, L.upper, L.fore, elbowPoleR, P.elbowR);
    span(armL.upper, P.shL, P.elbowL);
    span(armL.fore, P.elbowL, P.grip);
    span(armR.upper, P.shR, P.elbowR);
    span(armR.fore, P.elbowR, P.gripLow);
  }

  // ---------- ball path ----------
  const contactPoint = new THREE.Vector3();
  {
    // where the middle of the blade is at the moment of contact
    sample(CONTACT, v);
    const d = batDir(v[9], new THREE.Vector3());
    contactPoint.set(v[6], v[7], v[8]).addScaledVector(d, 0.58);
    contactPoint.x += 0.06;
  }
  const release = new THREE.Vector3(0.45, 3.4, -9);
  const bounce = new THREE.Vector3(0.42, BALL_R, -2.1);
  const BALL_IN = 1.0;
  const BOUNCE_AT = 1.62;
  const hitVel = new THREE.Vector3(1.6, 2.9, -7.5);
  const flight = new THREE.Vector3();
  let hit = false;

  function strike() {
    hit = true;
    flight.copy(contactPoint);
    for (let i = 0; i < SPARKS; i++) {
      sparkPos.set([contactPoint.x, contactPoint.y, contactPoint.z], i * 3);
      sparkVel[i].set(Math.random() * 1.2, Math.random() * 1.4 - 0.2, (Math.random() - 0.5) * 1.6).multiplyScalar(0.8 + Math.random());
    }
    sparkMat.opacity = 1;
    history.forEach((h) => h.copy(contactPoint));
  }

  function placeBall(t: number, dt: number) {
    if (t < BALL_IN) {
      ball.visible = false;
      return;
    }
    ball.visible = true;
    if (t < BOUNCE_AT) {
      const u = (t - BALL_IN) / (BOUNCE_AT - BALL_IN);
      ball.position.lerpVectors(release, bounce, u);
      // falls from high, steepening into the pitch
      ball.position.y = release.y * (1 - u * u) + bounce.y * u * u;
    } else if (t < CONTACT) {
      const u = (t - BOUNCE_AT) / (CONTACT - BOUNCE_AT);
      ball.position.lerpVectors(bounce, contactPoint, u);
      ball.position.y = bounce.y + (contactPoint.y - bounce.y) * Math.sin((u * Math.PI) / 2);
    } else {
      if (!hit) strike();
      const s = t - CONTACT;
      flight.set(contactPoint.x + hitVel.x * s, contactPoint.y + hitVel.y * s - 4.9 * s * s, contactPoint.z + hitVel.z * s);
      if (flight.y < BALL_R) flight.y = BALL_R;
      ball.position.copy(flight);
      for (let i = TRAIL - 1; i > 0; i--) history[i].copy(history[i - 1]);
      history[0].copy(flight);
      history.forEach((h, i) => trailPos.set([h.x, h.y, h.z], i * 3));
      trailGeo.attributes.position.needsUpdate = true;
      trailMat.opacity = Math.max(0, 0.9 - s * 0.9);
      for (let i = 0; i < SPARKS; i++) {
        sparkVel[i].y -= 2.5 * dt;
        sparkPos[i * 3] += sparkVel[i].x * dt;
        sparkPos[i * 3 + 1] += sparkVel[i].y * dt;
        sparkPos[i * 3 + 2] += sparkVel[i].z * dt;
      }
      sparkGeo.attributes.position.needsUpdate = true;
      sparkMat.opacity = Math.max(0, 1 - s * 1.4);
      if (s > 1.6) ball.visible = false;
    }
    ball.rotation.z -= 25 * dt;
  }

  // ---------- timeline ----------
  let t = 0;
  function update(dt: number) {
    const slow = t > CONTACT - 0.12 && t < CONTACT + 0.3 ? 0.3 : 1;
    const sdt = dt * slow;
    t += sdt;
    if (t >= LOOP) {
      t -= LOOP;
      hit = false;
      trailMat.opacity = 0;
      sparkMat.opacity = 0;
    }
    host.dataset.t = t.toFixed(2);
    pose(t);
    placeBall(t, sdt);
  }

  // ---------- camera ----------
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
    const narrow = camera.aspect < 1.1;
    const angle = 2.2 + Math.sin(clock * 0.2) * 0.12 + pointer.x * 0.3; // from +x towards -z
    const radius = narrow ? 5.2 : 3.8;
    camera.position.set(lookAt.x + Math.sin(angle) * radius, 1.1 + pointer.y * -0.25, lookAt.z + Math.cos(angle) * radius);
    camera.lookAt(lookAt);
  }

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

  pose(0);
  ball.visible = false;
  placeCamera(0);
  renderer.render(scene, camera);
  canvas.style.opacity = "1";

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
