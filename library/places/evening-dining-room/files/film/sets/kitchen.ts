import * as THREE from "three";
import { World } from "../../../../types";
import { buildKitchen } from "../../real/kitchen";
import { NUM_SCALE, NUM_Y } from "../../../../layout";
import { Set3, group, lightsOf } from "./common";
import { balloons, foilEnv } from "./kitchen-balloons";
import { walls, party, bulbs, christmas } from "./kitchen-decor";
import { chair, phone, tvCamera, smoke } from "./kitchen-props";
const clamp = (x: number) => Math.max(0, Math.min(1, x));
export const kitchenSet = (gl: THREE.WebGLRenderer): Set3 => {
  const real = buildKitchen(gl), scene = real.scene, TOP = 0.69;
  const lights = lightsOf(scene), get = (n: string) => scene.getObjectByName(n)!;
  const cake = get("cake"), things = get("things"), halo = get("cakehalo") as THREE.Sprite;
  const flames: { o: THREE.Object3D; p: THREE.Vector3; rz: number; at: number }[] = [];
  scene.traverse((o) => { if (o.name === "fl") flames.push({ o, p: o.position.clone(), rz: o.rotation.z, at: 0 }); });
  flames.forEach((f, i) => (f.at = 0.5 + 0.3 * clamp((f.p.x + 0.2) / 0.4) + (i % 3) * 0.012));
  const wisps = flames.filter((_, i) => i % 4 === 1);
  const fumes = smoke(cake, wisps.map((f) => f.p));
  walls(scene);
  const decor = party(scene), lamps = bulbs(scene), xmas = christmas(scene);
  const hearth = new THREE.PointLight("#ff9a50", 0, 5, 2); hearth.position.set(-0.2, 1.6, 3.6); scene.add(hearth);
  const sets = new Map<string, THREE.Group>(), foil = foilEnv(gl);
  const fills = ([[0, 2.2, 0.75, 1.1], [-0.4, 1.5, 1.9, 1.3], [1.5, 0.9, 1.5, 0.5]] as const).map(([x, y, z, k]) => { const l = new THREE.PointLight("#ffb46e", 0, 5, 2); l.position.set(x, y, z); scene.add(l); return { l, k }; });
  const tv = group(scene), cams = [tvCamera(tv, 0), tvCamera(tv, 2.4)];
  const ph = phone(scene), seat = chair(scene);
  const pool = new THREE.SpotLight("#ffb46a", 0, 4, 0.42, 0.95, 2); scene.add(pool, pool.target);
  const ringLamp = new THREE.PointLight("#ffa860", 0, 1.6, 2); scene.add(ringLamp);
  const apply = (w: World, t: number) => {
    const dim = w.dim ?? 0, blow = w.flames?.blow ?? 0, lens = w.flames?.lens ?? 0;
    const gone = flames.reduce((a, f) => a + clamp((blow - f.at) / 0.1), 0) / flames.length;
    const flick = 1 + (1 - gone) * (0.035 * Math.sin(t * 11.3) + 0.025 * Math.sin(t * 23.9 + 1.7) + 0.015 * Math.sin(t * 6.1 + 0.4));
    for (const { o, i } of lights) {
      const n = o.name, party = n === "candles" || n === "low";
      o.intensity = party ? i * (dim ? 0.04 : (1 - 0.72 * gone) * flick) : n === "moon" ? i * (dim ? 0.6 : 1) : i * (dim ? 0.62 : 1);
    }
    real.exposure = dim ? 0.98 : 1.04;
    fills.forEach(({ l, k }) => (l.intensity = dim ? 0 : k * (1 - 0.3 * gone))); scene.environmentIntensity = dim ? 0.2 : 0.45;
    hearth.intensity = dim ? 4 : 0;
    const birthday = w.things !== false;
    cake.visible = w.cake !== false; things.visible = birthday;
    halo.visible = w.cake !== false && gone < 1; halo.material.opacity = (1 - gone) * flick;
    flames.forEach(({ o, p, rz, at }, i) => {
      const bend = Math.sin((Math.min(1, blow * 1.7) * Math.PI) / 2), s = 1 - clamp((blow - at) / 0.1);
      const jit = 0.07 * Math.sin(t * 13 + i * 2.1) * (1 + bend);
      o.visible = s > 0;
      o.rotation.set(lens ? 1.3 * bend : 0, 0, rz + jit * 0.6 + (lens ? 0 : 1.05 * bend));
      o.position.set(p.x - (lens ? 0 : 0.008 * bend), p.y - 0.004 * bend, p.z + (lens ? 0.012 * bend : 0));
      o.scale.set(s * (1 - 0.3 * bend), s * (1 + 0.25 * bend) * (1 + 0.11 * Math.sin(t * 17 + i * 1.3)), s);
    });
    const age = w.flames?.smoke ?? Math.max(0, (blow - 0.8) * 2);
    fumes(age, t, (i) => blow >= wisps[i].at + 0.1 || w.flames?.smoke !== undefined);
    sets.forEach((g) => (g.visible = false));
    if (w.num) {
      let g = sets.get(w.num); if (!g) { g = balloons(w.num, foil); scene.add(g); sets.set(w.num, g); }
      g.visible = true; g.position.set(0.1, NUM_Y + 0.014 * Math.sin(t * 2.3), -0.8); g.scale.setScalar(Math.max(0.001, NUM_SCALE * (w.numPop ?? 1)));
      g.children.forEach((d, i) => (d.rotation.z = (i % 2 ? -1 : 1) * 0.045 + 0.018 * Math.sin(t * 1.7 + i * 2.2)));
    }
    decor.all.visible = !dim && birthday; decor.apply(t);
    lamps.all.visible = !!w.lights; lamps.apply(t);
    xmas.all.visible = !!w.xmas; xmas.apply(t);
    tv.visible = !!w.tv;
    cams.forEach((c, i) => { const q = w.tv?.[i]; c.g.visible = !!q; if (q) c.set(q[0], q[1], q[2], q[3], i ? 0.5 : -0.5, t); });
    ph.g.visible = !!w.phone;
    const at = w.phoneAt ?? [0.12, TOP, 0.3];
    ph.set(at, w.ring ?? 0, w.handset !== false, t);
    const night = dim && w.phone ? 1 : 0;
    pool.intensity = night * 3.4; pool.position.set(at[0] - 0.3, at[1] + 1.15, at[2] + 0.35); pool.target.position.set(at[0], at[1], at[2]); pool.target.updateMatrixWorld();
    ringLamp.intensity = night * 0.09 * (1 + 0.5 * (w.ring ?? 0)); ringLamp.position.set(at[0] - 0.2, at[1] + 0.42, at[2] + 0.28);
    seat.root.visible = w.chair !== undefined; seat.set(w.chair ?? 0);
    gl.shadowMap.needsUpdate = true;
  };
  return { real, apply, actors: new Map(), shade: () => {} };
};
