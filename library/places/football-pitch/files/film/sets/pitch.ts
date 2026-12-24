import * as THREE from "three";
import { setRamp, SOFT, sunRig } from "../../../../../toon/kit";
import { WARM } from "../night";
import { Lit } from "../../../../types";
import { Set3 } from "./common";
import { GLOW, clamp01, ease, mix, fogPatch, skyOf, wisps, fogBank } from "./pitch-fog";
import { crowdOf } from "./pitch-crowd";
import { grass, chalk, mud, footprints, goal, cornerFlags, leatherBall } from "./pitch-ground";
import { terrace, fence, leftThings, grandstand, scoreboard, town } from "./pitch-stands";
const DAY_LIT: Lit = { from: -1, key: "#fff0dc", shade: "#a98cc8", rim: "rgba(255,190,92,0.95)" };
const fogLit = (q: number): Lit => ({
  from: -1, key: "#" + mix(DAY_LIT.key, "#fff4e4", q).getHexString(), shade: "#" + mix(DAY_LIT.shade, "#c9b2cf", q).getHexString(),
  rim: `rgba(255,${Math.round(190 + 38 * q)},${Math.round(92 + 92 * q)},${(0.95 - 0.2 * q).toFixed(2)})`,
});
const reach = (f: number, a: number, b: number, c: number) => (f < 0.5 ? a * (b / a) ** (f * 2) : b * (c / b) ** (f * 2 - 1));
export const pitchSet = (): Set3 => {
  setRamp(SOFT);
  const scene = new THREE.Scene(); scene.background = new THREE.Color("#f6c59c"); scene.fog = new THREE.Fog("#f6c59c", 30, 140);
  const root = new THREE.Group(); scene.add(root);
  const redraw: (() => void)[] = [];
  const from: [number, number, number] = [-4.6, 3.3, 3];
  sunRig(root, { from, color: "#ffbc68", k: 1.08, sky: "#b4a6dc", ground: "#c89a80", amb: 0.54, at: [0, 0.5, 4], span: 14 });
  const sun = root.children.find((o) => o instanceof THREE.DirectionalLight) as THREE.DirectionalLight;
  const hemi = root.children.find((o) => o instanceof THREE.HemisphereLight) as THREE.HemisphereLight;
  const sky = skyOf(root);
  grass(root); chalk(root); mud(root);
  const steps = footprints(root), ball = leatherBall(root), flags = cornerFlags(root);
  const net = goal(root, 0, 0); goal(root, 34, Math.PI);
  fence(root);
  const left = leftThings(root);
  const behind = terrace(root, 0, -3.2, 0, 25, 8, 0.7, 0.5, 0.45, 0.65);
  const sideA = terrace(root, 12.5, 16.5, -Math.PI / 2, 39, 8, 0.7, 0.5, 0.45, 0.65);
  const sideB = terrace(root, -12.5, 16.5, Math.PI / 2, 39, 8, 0.7, 0.5, 0.45, 0.65);
  const far = terrace(root, 0, 37, Math.PI, 25, 6, 0.75, 0.7, 0.5, 0.8);
  const crowd = crowdOf();
  crowd.add(behind.g, 25, behind.n, behind.depth, behind.top, 0, 101);
  crowd.add(sideA.g, 39, sideA.n, sideA.depth, sideA.top, -0.5, 102);
  crowd.add(sideB.g, 39, sideB.n, sideB.depth, sideB.top, 0.5, 103);
  crowd.add(far.g, 25, far.n, far.depth, far.top, 0, 104);
  const roofFlags = grandstand(far, 25), board = scoreboard(root, redraw), smoke = town(root);
  const drift = wisps(root), bank = fogBank(root);
  fogPatch(root);
  const base = new THREE.Color(), bright = new THREE.Color(), L = new THREE.Vector3(...from).normalize().multiplyScalar(40);
  let font = false, lastLit = -1;
  const set: Set3 = {
    scene, actors: new Map(),
    look: { ...WARM, fog: ["#f6c59c", 30, 140], bloom: [0.32, 0.87], grade: { ...WARM.grade, vig: 0.42, vigTint: [0.86, 0.74, 0.74] } },
    lit: { ...DAY_LIT },
    shadow: { light: [L.x, L.y, L.z], planes: [{ axis: "y", at: 0.004, k: 0.5, soft: 2, col: "#43287a" }] },
    room: [-12, 12, 0.05, 14, -4, 45],
    soften: (cam, bodies) => drift.soften(cam, bodies),
    apply: (w, T) => {
      if (!font && [...(document.fonts as unknown as Iterable<FontFace>)].some((x) => x.family.replace(/["']/g, "") === "Pop" && x.status === "loaded")) { font = true; redraw.forEach((f) => f()); }
      const f = clamp01(w.fog ?? 0), c = ease(0, 0.65, f);
      mix("#f6c59c", "#f6e3cc", c, base);
      mix("#ffd7a4", "#fff0d6", c, bright);
      const fog = scene.fog as THREE.Fog; fog.color.copy(base); fog.near = reach(f, 30, 9, 2.2); fog.far = reach(f, 140, 46, 7.5); if (w.fogAt) [fog.near, fog.far] = w.fogAt;
      (scene.background as THREE.Color).copy(base);
      GLOW.uGlow.value.copy(bright); GLOW.uGlowK.value = 0.3 + 0.6 * c;
      sun.intensity = (1.08 - 0.74 * f) * Math.PI; mix("#ffbc68", "#ffe4c0", f, sun.color);
      hemi.intensity = (0.54 + 0.34 * f) * Math.PI; mix("#b4a6dc", "#fff0e0", f, hemi.color); mix("#c89a80", "#e2bfa8", f, hemi.groundColor);
      const p = set.shadow.planes[0]; p.k = 0.5 - 0.35 * f; p.soft = 2 + 3 * f;
      const q = Math.round(f * 8) / 8; if (q !== lastLit) { lastLit = q; set.lit = fogLit(q); }
      sky(f, base, T); drift(f, base, T); bank(w.bank, T);
      crowd.apply(w.crowd, T); board(w.score, T); roofFlags(T); smoke(T, f);
      flags(T); steps(w.steps); ball(w.ball); left(w.left); net(w.net !== false);
    },
  };
  return set;
};
