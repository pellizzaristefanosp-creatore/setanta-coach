import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/**
 * Scena 3D della lezione: il Prof e Ste in palestra che parlano (stessi pupazzi dei video 3D).
 * Si disegna nel telefono, nessun video da scaricare. `update` riceve chi parla e quanto è aperta la bocca.
 */
export type TalkState = { t: number; who: "M" | "L"; talking: boolean; mouth: number; sinceLine: number; playing: boolean };

const M = (color: string, o: THREE.MeshPhysicalMaterialParameters = {}) =>
  new THREE.MeshPhysicalMaterial({ color, roughness: 0.5, clearcoat: 0.5, clearcoatRoughness: 0.35, ...o });

function cap(r: number, l: number, mat: THREE.Material) {
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 6, 16), mat);
  m.castShadow = true;
  m.position.y = -l / 2;
  return m;
}
function ball(r: number, mat: THREE.Material) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), mat);
  m.castShadow = true;
  return m;
}

type Pose = { A: number; B: number; L: number; arm: number; e: number; armR: number; eR: number; armZ: number; head: number; turn: number; talk: number; blink: number; brow: number };

function character(o: { skin?: string; shirt: string; shorts: string; socks: string; hair: string; curly?: boolean; beard?: boolean; number?: string }) {
  const S = { thigh: 0.42, shin: 0.42, ankle: 0.09, uarm: 0.3, farm: 0.28 };
  const mSkin = M(o.skin ?? "#f0c3a0", { roughness: 0.55, clearcoat: 0.25, sheen: 0.6, sheenColor: new THREE.Color("#ffb38a") });
  const mShirt = M(o.shirt, { roughness: 0.7, clearcoat: 0.1, sheen: 1, sheenRoughness: 0.5 });
  const mShorts = M(o.shorts, { roughness: 0.7, clearcoat: 0.1 });
  const mSock = M(o.socks, { roughness: 0.8, clearcoat: 0 });
  const mShoe = M("#14161b", { roughness: 0.4 });
  const mHair = M(o.hair, { roughness: 0.75, clearcoat: 0.15 });
  const root = new THREE.Group(), hips = new THREE.Group();
  root.add(hips);
  const pelvis = ball(0.155, mShorts);
  pelvis.scale.set(1.12, 0.8, 0.9);
  hips.add(pelvis);
  const torso = new THREE.Group();
  hips.add(torso);
  const belly = cap(0.15, 0.2, mShirt);
  belly.position.y = 0.18;
  belly.scale.set(1.08, 1, 0.82);
  torso.add(belly);
  const chest = ball(0.19, mShirt);
  chest.position.y = 0.36;
  chest.scale.set(1.14, 0.92, 0.8);
  torso.add(chest);
  if (o.number) {
    const cv = document.createElement("canvas");
    cv.width = cv.height = 128;
    const g = cv.getContext("2d");
    if (g) {
      g.fillStyle = "#fff";
      g.font = "900 100px sans-serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(o.number, 64, 70);
    }
    const d = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.16), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true }));
    d.position.set(0, 0.36, 0.156);
    torso.add(d);
  }
  const neck = cap(0.055, 0.06, mSkin);
  neck.position.y = 0.57;
  torso.add(neck);
  const head = new THREE.Group();
  head.position.y = 0.62;
  torso.add(head);
  const skull = ball(0.15, mSkin);
  skull.position.y = 0.12;
  skull.scale.set(0.95, 1.05, 0.98);
  head.add(skull);
  const hairM = ball(0.156, mHair);
  hairM.position.set(0, 0.155, -0.018);
  hairM.scale.set(0.98, 0.9, 1);
  head.add(hairM);
  if (o.curly)
    for (let i = 0; i < 9; i++) {
      const c = ball(0.055, mHair);
      const a = (i / 9) * Math.PI * 2;
      c.position.set(Math.cos(a) * 0.1, 0.235 + Math.sin(i * 2.1) * 0.012, -0.01 + Math.sin(a) * 0.1);
      head.add(c);
    }
  const lids: THREE.Mesh[] = [], brows: THREE.Mesh[] = [];
  for (const x of [-0.052, 0.052]) {
    const w = ball(0.03, M("#ffffff", { roughness: 0.2 }));
    w.position.set(x, 0.135, 0.128);
    w.scale.set(1, 1.15, 0.6);
    const p = ball(0.016, M("#1b1410", { roughness: 0.15 }));
    p.position.set(x, 0.133, 0.146);
    const h = ball(0.005, new THREE.MeshBasicMaterial({ color: "#fff" }));
    h.position.set(x + 0.006, 0.14, 0.158);
    head.add(w, p, h);
    lids.push(w, p, h);
    const br = cap(0.009, 0.045, mHair);
    br.rotation.z = Math.PI / 2 + (x < 0 ? -0.15 : 0.15);
    br.position.set(x + 0.022, 0.182, 0.135);
    head.add(br);
    brows.push(br);
  }
  const mouth = ball(0.03, M("#7a2f26", { roughness: 0.4 }));
  mouth.position.set(0, 0.062, 0.137);
  mouth.scale.set(1.2, 0.25, 0.4);
  head.add(mouth);
  const nose = ball(0.02, mSkin);
  nose.position.set(0, 0.1, 0.15);
  head.add(nose);
  if (o.beard) {
    const b = ball(0.112, M("#e9e6df", { roughness: 0.85, clearcoat: 0 }));
    b.position.set(0, 0.055, 0.045);
    b.scale.set(1.08, 0.72, 1.02);
    head.add(b);
    mouth.position.z = 0.158;
  }
  const arms: Record<"L" | "R", { sh: THREE.Group; el: THREE.Group }> = {} as never;
  const legs: Record<"L" | "R", { hp: THREE.Group; kn: THREE.Group; ft: THREE.Group }> = {} as never;
  for (const [side, x] of [["L", -1], ["R", 1]] as const) {
    const sh = new THREE.Group();
    sh.position.set(x * 0.235, 0.47, 0);
    torso.add(sh);
    sh.add(ball(0.075, mShirt));
    const ua = cap(0.055, S.uarm - 0.06, mShirt);
    ua.position.y = -(S.uarm - 0.06) / 2 - 0.02;
    sh.add(ua);
    const el = new THREE.Group();
    el.position.y = -S.uarm;
    sh.add(el);
    el.add(cap(0.047, S.farm - 0.05, mSkin));
    const hand = ball(0.055, mSkin);
    hand.position.y = -S.farm;
    hand.scale.set(0.9, 1.1, 0.8);
    el.add(hand);
    arms[side] = { sh, el };
    const hp = new THREE.Group();
    hp.position.set(x * 0.1, -0.03, 0);
    hips.add(hp);
    const th = cap(0.085, S.thigh - 0.1, mShorts);
    th.position.y = -(S.thigh - 0.1) / 2 - 0.02;
    hp.add(th);
    const kn = new THREE.Group();
    kn.position.y = -S.thigh;
    hp.add(kn);
    kn.add(ball(0.066, mSkin));
    const shn = cap(0.058, S.shin - 0.1, mSock);
    shn.position.y = -(S.shin - 0.1) / 2 - 0.04;
    kn.add(shn);
    const ft = new THREE.Group();
    ft.position.y = -S.shin;
    kn.add(ft);
    const shoe = ball(0.085, mShoe);
    shoe.scale.set(0.82, 0.55, 1.75);
    shoe.position.set(0, -0.05, 0.07);
    ft.add(shoe);
    legs[side] = { hp, kn, ft };
  }
  const pose: Pose = { A: 0.04, B: 0.03, L: 0, arm: 0.05, e: 0.15, armR: 0.05, eR: 0.15, armZ: 0.1, head: 0, turn: 0, talk: 0, blink: 0, brow: 0 };
  const lidY = lids.map((m) => m.scale.y);
  function apply() {
    const p = pose;
    const kneeZ = S.shin * Math.sin(p.B), kneeY = S.ankle + 0.045 + S.shin * Math.cos(p.B);
    hips.position.set(0, kneeY + S.thigh * Math.cos(p.A) + 0.03, kneeZ - S.thigh * Math.sin(p.A));
    for (const s of ["L", "R"] as const) {
      const l = legs[s], sg = s === "L" ? -1 : 1;
      l.hp.rotation.set(-p.A, 0, sg * 0.08);
      l.kn.rotation.x = p.A + p.B;
      l.ft.rotation.set(-p.B, 0, -sg * 0.08);
    }
    torso.rotation.x = p.L;
    head.rotation.set(-p.L * 0.55 + p.head, p.turn, 0);
    arms.L.sh.rotation.set(p.arm - p.L, 0, -p.armZ);
    arms.L.el.rotation.x = -p.e;
    arms.R.sh.rotation.set(p.armR - p.L, 0, p.armZ);
    arms.R.el.rotation.x = -p.eR;
    mouth.scale.y = 0.25 + p.talk * 0.85;
    lids.forEach((m, i) => (m.scale.y = (lidY[i] ?? 1) * (1 - p.blink * 0.9)));
    brows.forEach((b) => (b.position.y = 0.182 + p.brow * 0.02));
  }
  return { root, pose, apply };
}

export function createTalkScene(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#070b14");
  scene.fog = new THREE.Fog("#070b14", 6, 14);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 40);

  scene.add(new THREE.HemisphereLight("#8fb4ff", "#1a130c", 0.45));
  const key = new THREE.SpotLight("#ffe2b8", 55, 20, 0.6, 0.6, 1.6);
  key.position.set(2.6, 5, 4.2);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.bias = -0.0004;
  key.target.position.set(0, 0.9, 0);
  scene.add(key, key.target);
  const rim = new THREE.SpotLight("#58f0a0", 60, 20, 0.7, 0.7, 1.5);
  rim.position.set(-3.4, 3.4, -3.2);
  rim.target.position.set(0, 1, 0);
  scene.add(rim, rim.target);
  const fill = new THREE.PointLight("#5d8cff", 6, 12, 1.6);
  fill.position.set(-2.4, 1.6, 3.2);
  scene.add(fill);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshPhysicalMaterial({ color: "#0c1018", roughness: 0.55, metalness: 0.1, clearcoat: 0.25 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  const plat = new THREE.Mesh(new RoundedBoxGeometry(3.4, 0.06, 2.4, 3, 0.02), M("#c9a36a", { roughness: 0.6, clearcoat: 0.2 }));
  plat.position.set(0.3, 0.03, -1.2);
  plat.receiveShadow = true;
  scene.add(plat);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(30, 10), new THREE.MeshStandardMaterial({ color: "#0d1422", roughness: 0.95 }));
  wall.position.set(0, 5, -4.2);
  scene.add(wall);
  const steel = M("#1b212c", { metalness: 0.7, roughness: 0.35 });
  for (const x of [-1.5, 1.5])
    for (const z of [-3.2, -2.3]) {
      const p = new THREE.Mesh(new RoundedBoxGeometry(0.09, 2.6, 0.09, 2, 0.01), steel);
      p.position.set(x, 1.3, z);
      scene.add(p);
    }
  for (const z of [-3.2, -2.3]) {
    const b = new THREE.Mesh(new RoundedBoxGeometry(3.1, 0.09, 0.09, 2, 0.01), steel);
    b.position.set(0, 2.6, z);
    scene.add(b);
  }
  for (const y of [4.6, 0.5]) {
    const n = new THREE.Mesh(new RoundedBoxGeometry(4.6, 0.05, 0.05, 2, 0.02), new THREE.MeshStandardMaterial({ color: "#58f0a0", emissive: "#58f0a0", emissiveIntensity: 1.6 }));
    n.position.set(0, y, -4.1);
    scene.add(n);
  }
  // bilanciere a terra sulla pedana, dietro di loro
  const bar = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 2.1, 16), M("#c9ced6", { metalness: 1, roughness: 0.22 }));
  shaft.rotation.z = Math.PI / 2;
  bar.add(shaft);
  for (const x of [-0.78, 0.78]) {
    const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.225, 0.225, 0.07, 40), M("#22b864", { roughness: 0.45, clearcoat: 0.7 }));
    pl.rotation.z = Math.PI / 2;
    pl.position.x = x;
    pl.castShadow = true;
    bar.add(pl);
  }
  bar.position.set(0.3, 0.285, -1.6);
  scene.add(bar);
  // polvere di magnesio
  const N = 160, pos = new Float32Array(N * 3);
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < N; i++) {
    pos[i * 3] = (rnd() - 0.5) * 7;
    pos[i * 3 + 1] = rnd() * 3.4;
    pos[i * 3 + 2] = (rnd() - 0.5) * 6;
  }
  const dustG = new THREE.BufferGeometry();
  dustG.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(dustG, new THREE.PointsMaterial({ color: "#cfe9ff", size: 0.02, transparent: true, opacity: 0.6, depthWrite: false }));
  scene.add(dust);

  const prof = character({ shirt: "#2a3550", shorts: "#11151d", socks: "#11151d", hair: "#cfd2d6", beard: true, skin: "#eebf9d" });
  prof.root.position.set(-0.62, 0, 0);
  prof.root.rotation.y = 0.55;
  prof.root.scale.setScalar(1.04);
  const ste = character({ shirt: "#1f9d55", shorts: "#f3efe3", socks: "#1f9d55", hair: "#6b3f22", curly: true, number: "5" });
  ste.root.position.set(0.62, 0, 0.05);
  ste.root.rotation.y = -0.55;
  scene.add(prof.root, ste.root);

  function resize() {
    const w = canvas.clientWidth || 360, h = canvas.clientHeight || 300;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h < 0.9 ? 40 : 30;
    camera.updateProjectionMatrix();
  }
  resize();

  // Gesti: chi parla muove le mani, chi ascolta annuisce ogni tanto. Movimenti piccoli e lenti.
  function act(c: ReturnType<typeof character>, speaking: boolean, mouth: number, t: number, since: number, phase: number, toward: number) {
    const p = c.pose;
    const g = speaking ? Math.min(1, since * 2) : 0;
    p.talk = speaking ? mouth : 0;
    p.armR = 0.05 - g * (0.55 + 0.25 * Math.sin(t * 2.1 + phase));
    p.eR = 0.15 + g * (1.1 + 0.25 * Math.sin(t * 2.7 + phase));
    p.arm = 0.05 - g * 0.25 * (0.5 + 0.5 * Math.sin(t * 1.6 + phase + 1));
    p.e = 0.15 + g * 0.6;
    p.armZ = 0.1 + g * 0.12;
    p.L = 0.02 + (speaking ? 0.04 * Math.sin(t * 1.3 + phase) : 0);
    p.head = speaking ? 0.04 * Math.sin(t * 3.1 + phase) : Math.max(0, Math.sin(t * 2.2 + phase)) ** 8 * 0.12;
    p.turn = toward * 0.25 + 0.05 * Math.sin(t * 0.5 + phase);
    p.brow = speaking ? 0.5 + 0.5 * Math.sin(t * 1.7 + phase) : 0;
    const bl = (t + phase * 1.3) % 3.7;
    p.blink = bl < 0.12 ? Math.sin((bl / 0.12) * Math.PI) : 0;
    p.A = 0.04 + 0.02 * Math.sin(t * 0.8 + phase);
    p.B = 0.03 + 0.02 * Math.sin(t * 0.8 + phase);
    c.apply();
  }

  let cam = 0; // 0 = inquadratura larga, -1 sul Prof, +1 su Ste
  function update(s: TalkState) {
    act(prof, s.talking && s.who === "M", s.mouth, s.t, s.sinceLine, 0, 1);
    act(ste, s.talking && s.who === "L", s.mouth, s.t, s.sinceLine, 2.1, -1);
    const target = !s.playing ? 0 : s.who === "M" ? -0.45 : 0.45;
    cam += (target - cam) * 0.02;
    const narrow = camera.aspect < 0.9;
    camera.position.set(cam * 0.9 + Math.sin(s.t * 0.15) * 0.15, 1.45, narrow ? 6.2 : 5.3);
    camera.lookAt(cam * 0.55, 1.05, 0);
    dust.rotation.y = s.t * 0.03;
    renderer.render(scene, camera);
  }

  function dispose() {
    renderer.dispose();
    scene.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      const mat = m.material as THREE.Material | THREE.Material[] | undefined;
      if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
      else mat?.dispose();
    });
  }
  return { update, resize, dispose };
}
