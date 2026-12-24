// Block people. Our own design: broad square body, solid arms and legs half as wide as the body, round barrel head with a drawn face, chunky hair.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Actor, Pose, Limb } from "./types";
import { makeThing } from "./things";
import { tint } from "./tex";
import { bare, dressed, jeans, sleeve, torso, trousers, Outfit } from "./clothes";
import { sculpt, whiskers, HairStyle } from "./hair";

export type Look = { skin: string; top: string; pants: string; shoes?: string; hair?: string; style?: HairStyle | "none"; hat?: string; face?: "tache" | "glasses" | "beard"; size?: number;
  /** what he wears; second = its second colour (plaid lines, stripes, tie, apron, bib) */ outfit?: Outfit; second?: string; legs?: "jeans" | "trousers" | "skirt" };
const rad = Math.PI / 180, geos = new Map<string, THREE.BufferGeometry>(), mats = new Map<string, THREE.Material>();
export const block = (w: number, h: number, d: number, r = 0.04) => { const k = [w, h, d, r].join(); let g = geos.get(k); if (!g) geos.set(k, (g = r ? new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new THREE.BoxGeometry(w, h, d))); return g; };
export const paint = (c: string, glow = 0) => { const k = c + glow; let m = mats.get(k); if (!m) mats.set(k, (m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.72, metalness: 0, emissive: glow ? c : "#000", emissiveIntensity: glow }))); return m; };
export const box = (w: number, h: number, d: number, c: string, x = 0, y = 0, z = 0, r = 0.04, glow = 0) => { const m = new THREE.Mesh(block(w, h, d, r), paint(c, glow)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; };

const canvasTex = (draw: (c: CanvasRenderingContext2D) => void, n = 512, h = n) => { const e = document.createElement("canvas"); e.width = n; e.height = h; draw(e.getContext("2d")!); const t = new THREE.CanvasTexture(e); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const faces = new Map<string, THREE.Material>();
const faceMat = (L: Look, eyes: string, mouth: string, open: number) => {
  const o = Math.round(open * 5) / 5, k = [L.skin, L.hair, L.face, eyes, mouth, o].join("|"); let m = faces.get(k); if (m) return m;
  const map = canvasTex((c) => {
    c.fillStyle = L.skin; c.fillRect(0, 0, 1024, 512); c.lineCap = c.lineJoin = "round"; const ink = "#1d1822"; c.translate(512, 0); c.scale(0.74, 1); c.translate(-256, 0);
    for (const s of [-1, 1]) {
      const x = 256 + s * 100, y = 240;
      if (eyes === "shock" || eyes === "wide") { const k = eyes === "shock" ? 1 : 0.8; c.fillStyle = "#fff"; c.strokeStyle = ink; c.lineWidth = 22 * k; c.beginPath(); c.ellipse(x, y, 66 * k, 74 * k, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = ink; c.beginPath(); c.ellipse(x, y, 25 * k, 31 * k, 0, 0, 7); c.fill(); }
      else if (eyes === "shut" || eyes === "happy") { c.strokeStyle = ink; c.lineWidth = 20; c.beginPath(); c.arc(x, eyes === "happy" ? y + 18 : y - 16, 36, eyes === "happy" ? Math.PI * 1.1 : Math.PI * 0.1, eyes === "happy" ? Math.PI * 1.9 : Math.PI * 0.9); c.stroke(); }
      else { if (eyes === "cry") { const g = c.createLinearGradient(0, y, 0, y + 200); g.addColorStop(0, "#8fdcff"); g.addColorStop(1, "#3aa3ee"); c.fillStyle = g; c.beginPath(); c.roundRect(x - 23, y + 20, 46, 190, 22); c.fill(); }
        c.fillStyle = ink; c.beginPath(); c.ellipse(x, y, 29, eyes === "flat" ? 15 : 49, 0, 0, 7); c.fill(); if (eyes !== "flat") { c.fillStyle = "#fff"; c.beginPath(); c.ellipse(x + 8, y - 20, 8, 11, 0, 0, 7); c.fill(); } }
      if (eyes === "angry" || eyes === "sad" || eyes === "cry") { const d = eyes === "angry" ? 26 : -20; c.strokeStyle = ink; c.lineWidth = 22; c.beginPath(); c.moveTo(x - s * 46, y - 72 + d); c.lineTo(x + s * 44, y - 72 - d * 0.7); c.stroke(); }
      if (L.face === "glasses") { c.strokeStyle = ink; c.lineWidth = 13; c.strokeRect(x - 62, y - 56, 124, 112); c.beginPath(); c.moveTo(256 - 32, y); c.lineTo(256 + 32, y); c.stroke(); }
    }
    const y = 378, big = Math.max(o, mouth === "open" ? 0.75 : 0);
    if (big > 0.05 || mouth === "teeth") { const grin = mouth === "teeth" || mouth === "smile", hh = mouth === "teeth" ? 74 : 26 + big * 74, ww = grin ? 82 : 46 + big * 14, top = y - 34; const lips = new Path2D(); if (grin) { lips.moveTo(256 - ww, top); lips.quadraticCurveTo(256, top + 16, 256 + ww, top); lips.bezierCurveTo(256 + ww, top + hh * 1.25, 256 - ww, top + hh * 1.25, 256 - ww, top); } else lips.ellipse(256, y + 4, ww, hh * 0.62, 0, 0, 7); c.save(); c.fillStyle = "#4a1018"; c.fill(lips); c.clip(lips); c.fillStyle = "#e2565f"; c.beginPath(); c.ellipse(256, (grin ? top + hh : y + hh * 0.62), ww * 0.62, hh * 0.34, 0, 0, 7); c.fill(); if (grin) { c.fillStyle = "#fff"; c.fillRect(256 - ww, top - 10, ww * 2, 32); } c.restore(); c.strokeStyle = ink; c.lineWidth = 13; c.stroke(lips); }
    else { c.strokeStyle = ink; c.lineWidth = 19; c.beginPath(); if (mouth === "smile") c.arc(256, y - 58, 80, Math.PI * 0.17, Math.PI * 0.83); else if (mouth === "sad") c.arc(256, y + 66, 72, Math.PI * 1.2, Math.PI * 1.8); else { c.moveTo(204, y); c.lineTo(308, y); } c.stroke(); }
  }, 1024, 512);
  m = new THREE.MeshStandardMaterial({ map, roughness: 0.72 }); faces.set(k, m); return m;
};
/** a round barrel with soft edges; the picture wraps once around it, its middle facing +z */
const barrel = (r: number, h: number, soft: number) => {
  const pts = [new THREE.Vector2(0.001, -h / 2)]; for (let i = 0; i <= 8; i++) { const a = -Math.PI / 2 + (i / 8) * (Math.PI / 2); pts.push(new THREE.Vector2(r - soft + Math.cos(a) * soft, -h / 2 + soft + Math.sin(a) * soft)); }
  for (let i = 0; i <= 8; i++) { const a = (i / 8) * (Math.PI / 2); pts.push(new THREE.Vector2(r - soft + Math.cos(a) * soft, h / 2 - soft + Math.sin(a) * soft)); } pts.push(new THREE.Vector2(0.001, h / 2));
  const g = new THREE.LatheGeometry(pts, 48, -Math.PI, Math.PI * 2), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setY(i, p.getY(i) / h + 0.5); return g;
};
// sizes in metres for size 1 (about 1.75 m tall)
export const B = { thigh: 0.35, shin: 0.27, shoe: 0.1, torso: 0.68, tw: 0.74, td: 0.37, neck: 0.03, head: 0.55, hr: 0.29, hs: 0.9, arm: 0.24, fore: 0.24, sh: 0.55 };
export class Person {
  root = new THREE.Group(); private hip = new THREE.Group(); private body = new THREE.Group(); private head = new THREE.Group(); private headBox: THREE.Mesh; private aL; private aR; private lL; private lR; private things = new Map<string, THREE.Object3D>(); private hats = new Map<string, THREE.Object3D>();
  constructor(public L: Look) {
    const sk = L.skin, shoe = () => { const g = new THREE.Group(); g.add(box(0.372, B.shoe - 0.035, 0.4, L.shoes ?? "#2c2733", 0, -B.shoe / 2 + 0.03, 0.015, 0.02), box(0.384, 0.04, 0.416, "#f4f0e6", 0, -B.shoe + 0.03, 0.017, 0.012)); return g; }, hand = () => { const g = new THREE.Group(); g.add(box(0.345, 0.14, 0.345, sk, 0, -0.04, 0, 0.012)); return g; };
    this.root.add(this.hip); this.hip.add(this.body);
    const o: Outfit = L.outfit ?? "tee", two = L.second ?? "#1d2230", short = ["tee", "print", "stripes", "dress"].includes(o), sd = parseInt(L.top.slice(1, 4), 16) % 97, kind = L.legs ?? (o === "suit" || o === "sash" ? "trousers" : o === "dress" ? "skirt" : "jeans"), JM = kind === "skirt" ? bare(sk, "#f4f0e6") : kind === "trousers" ? trousers(L.pants, sd) : jeans(L.pants, sd), SM = sleeve(o, L.top, two, sk, short);
    const part = (parent: THREE.Object3D, m: THREE.Material, w: number, a1: number, b1: number, top: number, end: THREE.Object3D) => { const p = new THREE.Group(), q = new THREE.Group(), all = top + a1 + b1 + 0.005, v = (y: number) => (y + a1 + b1 + 0.005) / all; p.add(dressed(m, w, a1 + top + 0.02, w, v(-a1 - 0.02), 1, (top - 0.02 - a1) / 2)); q.position.y = -a1; q.add(dressed(m, w * 0.996, b1 + 0.05, w * 0.996, 0, v(-a1 + 0.045), -b1 / 2 + 0.02, 0.018)); end.position.y += -b1; q.add(end); p.add(q); parent.add(p); return { p, q, end }; };
    this.lL = part(this.hip, JM, 0.364, B.thigh, B.shin, 0.02, shoe()); this.lR = part(this.hip, JM, 0.364, B.thigh, B.shin, 0.02, shoe());
    this.lL.p.position.x = 0.185; this.lR.p.position.x = -0.185;
    this.body.add(dressed(torso(o, L.top, two), B.tw, B.torso, B.td, 0, 1, B.torso / 2 + 0.02, 0.03), dressed(JM, B.tw - 0.02, 0.12, B.td - 0.015, 0.93, 1, 0.0, 0.02));
    if (kind === "skirt") { const g = new THREE.CylinderGeometry(0.4, 0.56, 0.38, 64, 1, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getX(i), p.getZ(i)), k = p.getY(i) < 0 ? 1 + 0.045 * Math.sin(a * 16) : 1; p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k * (p.getY(i) < 0 ? 0.72 : 0.56)); } g.computeVertexNormals(); const q = new THREE.Mesh(g, tint("fabric", o === "dress" ? L.top : L.pants)); (q.material as THREE.Material).side = THREE.DoubleSide; q.position.y = -0.07; q.castShadow = q.receiveShadow = true; this.body.add(q); }
    if (o !== "dress" && o !== "hoodie" && o !== "overalls" && o !== "apron") this.body.add(box(B.tw + 0.004, 0.05, B.td + 0.004, "#2a1c14", 0, 0.035, 0, 0.01), box(0.1, 0.062, 0.02, "#d9b24a", 0, 0.035, B.td / 2 + 0.008, 0.006));
    if (o === "hoodie") { const hood = new THREE.Mesh(new THREE.TorusGeometry(0.235, 0.085, 14, 36), tint("fabric", L.top)); hood.rotation.x = Math.PI / 2 - 0.22; hood.scale.set(1.12, 0.86, 1.05); hood.position.set(0, B.torso + 0.035, -0.04); hood.castShadow = hood.receiveShadow = true; this.body.add(hood); }
    if (o === "plaid") for (const x of [-1, 1]) { const q = dressed(SM, 0.2, 0.07, 0.3, 0.3, 0.4, B.torso + 0.03, 0.02); q.position.x = x * 0.19; q.rotation.z = -x * 0.35; this.body.add(q); }
    this.aL = part(this.body, SM, 0.35, B.arm, B.fore, 0.17, hand()); this.aR = part(this.body, SM, 0.35, B.arm, B.fore, 0.17, hand());
    this.aL.p.position.set(B.sh, B.torso - 0.15, 0); this.aR.p.position.set(-B.sh, B.torso - 0.15, 0);
    this.head.position.y = B.torso + B.neck; this.head.scale.setScalar(B.hs); this.body.add(this.head); const plain = paint(sk);
    this.headBox = new THREE.Mesh(barrel(B.hr, B.head, 0.11), faceMat(L, "open", "smile", 0)); this.headBox.position.y = B.head / 2; this.headBox.castShadow = this.headBox.receiveShadow = true; this.head.add(this.headBox, box(0.2, 0.08, 0.2, sk, 0, -0.02, 0, 0.02)); this.hair();
  }
  private hairs: THREE.Object3D[] = [];
  private hair() {
    const L = this.L, h = L.hair ?? "#3b2a22"; if (L.face === "tache" || L.face === "beard") this.head.add(whiskers(L.face, h, B.hr, B.head)); if (!L.style || L.style === "none") return;
    this.hairs = [false, true].map((hat) => sculpt(L.style as HairStyle, h, B.hr, B.head, hat)); this.head.add(...this.hairs);
  }
  private wearing(name?: string) { const id = name === "none" ? undefined : name; for (const [k, o] of this.hats) o.visible = k === id; const under = !!id && !id.startsWith("crown"); if (this.hairs.length) { this.hairs[0].visible = !under; this.hairs[1].visible = under; } if (id && !this.hats.has(id)) { const o = makeThing(id); o.position.y = B.head - 0.02; this.head.add(o); this.hats.set(id, o); } }
  private holding(a: Actor) { const want = new Map([["R" + a.hold, a.hold], ["L" + a.holdL, a.holdL]]); for (const [k, o] of this.things) o.visible = want.has(k); for (const [k, id] of want) if (id && !this.things.has(k)) { const o = makeThing(id); const h = k[0] === "R" ? this.aR : this.aL; const g = new THREE.Group(); g.add(o); g.position.set(0, -0.08, 0.02); g.rotation.x = Math.PI / 2; g.userData.upright = o.userData.upright; h.end.add(g); this.things.set(k, g); } }
  set(a: Actor, ground: number) {
    const p: Pose = a.pose, r3 = (l: { p: THREE.Group; q: THREE.Group }, v: Limb, s: number, knee: boolean) => { l.p.rotation.set(-v[0] * rad, 0, s * v[1] * rad, "XYZ"); l.q.rotation.x = (knee ? 1 : -1) * v[2] * rad; };
    const L: Limb = p.legL ?? [0, 0, 0], R: Limb = p.legR ?? [0, 0, 0]; r3(this.lL, L, 1, true); r3(this.lR, R, -1, true);
    const up = (v: Limb, h?: string): Limb => (h?.startsWith("sign") && v[0] < 40 ? [55, 4, 50] : v); // a sign is held up in front, never beside the leg
    r3(this.aL, up(p.armL ?? [0, 6, 6], a.holdL), 1, false); r3(this.aR, up(p.armR ?? [0, 6, 6], a.hold), -1, false);
    // feet: the lowest foot always stands on the ground, and soles stay flat
    const drop = (v: Limb) => (B.thigh * Math.cos(v[0] * rad) + B.shin * Math.cos((v[0] - v[2]) * rad)) * Math.cos(v[1] * rad) + B.shoe - 0.01; this.hip.position.y = p.hip ?? Math.max(drop(L), drop(R));
    if (p.hip === undefined) { this.lL.end.rotation.x = (L[0] - L[2]) * rad * 0.85; this.lR.end.rotation.x = (R[0] - R[2]) * rad * 0.85; } else this.lL.end.rotation.x = this.lR.end.rotation.x = 0;
    this.body.rotation.set((p.lean ?? 0) * rad, (p.twist ?? 0) * rad, (p.side ?? 0) * rad); this.head.rotation.set((p.nod ?? 0) * rad, (p.look ?? 0) * rad, (p.tilt ?? 0) * rad);
    this.headBox.material = faceMat(this.L, p.eyes ?? "open", p.mouth ?? "smile", p.talk ?? 0); this.wearing(a.hat ?? this.L.hat); this.holding(a);
    const s = (a.s ?? 1) * (this.L.size ?? 1); this.root.scale.setScalar(s); this.root.position.set(a.x, (a.y ?? 0) + ground, a.z); this.root.rotation.set((a.pitch ?? 0) * rad, (a.face ?? 0) * rad, 0, "YXZ"); this.root.visible = true; this.root.updateMatrixWorld(true);
    const base = this.root.getWorldQuaternion(new THREE.Quaternion());
    for (const o of this.things.values()) if (o.userData.upright) { o.parent!.getWorldQuaternion(o.quaternion).invert().multiply(base); o.updateMatrixWorld(true); }
  }
  headAt(v = new THREE.Vector3()) { return this.headBox.getWorldPosition(v); }
  get r() { return (B.head / 2) * B.hs * this.root.scale.x * 1.15; }
  /** which way the face looks */
  front(v = new THREE.Vector3()) { return this.headBox.getWorldDirection(v); }
}
