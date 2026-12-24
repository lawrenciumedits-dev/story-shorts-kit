// Block people. Our own design: broad square body, solid arms and legs half as wide as the body, round barrel head with a drawn face, chunky hair.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Actor, Pose, Limb } from "./types";
import { makeThing } from "./things";

export type Look = { skin: string; top: string; pants: string; shoes?: string; hair?: string; style?: "short" | "spiky" | "long" | "bun" | "curly" | "none"; hat?: string;
  wear?: "plain" | "hoodie" | "suit" | "apron" | "overalls" | "stripes" | "dress" | "sash"; second?: string; size?: number; face?: "tache" | "glasses" | "beard" };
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
      if (eyes === "shock") { c.fillStyle = "#fff"; c.strokeStyle = ink; c.lineWidth = 11; c.beginPath(); c.ellipse(x, y, 62, 70, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = ink; c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); }
      else if (eyes === "shut" || eyes === "happy") { c.strokeStyle = ink; c.lineWidth = 17; c.beginPath(); c.arc(x, eyes === "happy" ? y + 16 : y - 16, 34, eyes === "happy" ? Math.PI * 1.1 : Math.PI * 0.1, eyes === "happy" ? Math.PI * 1.9 : Math.PI * 0.9); c.stroke(); }
      else {
        const wide = eyes === "wide"; if (eyes === "cry") { c.fillStyle = "#4bb4f5"; c.beginPath(); c.roundRect(x - 20, y + 30, 40, 150, 20); c.fill(); }
        if (wide) { c.fillStyle = "#fff"; c.beginPath(); c.ellipse(x, y, 47, 56, 0, 0, 7); c.fill(); }
        c.fillStyle = ink; c.beginPath(); c.ellipse(x, y, wide ? 24 : 38, wide ? 30 : eyes === "flat" ? 22 : 56, 0, 0, 7); c.fill(); c.fillStyle = "#fff"; if (eyes !== "flat") { c.beginPath(); c.ellipse(x + 11, y - (wide ? 10 : 20), wide ? 8 : 13, wide ? 9 : 15, 0, 0, 7); c.fill(); }
      }
      if (eyes === "angry" || eyes === "sad" || eyes === "wide" || eyes === "cry" || eyes === "shock") { const d = eyes === "angry" ? 22 : eyes === "sad" || eyes === "cry" ? -18 : 0, up = eyes === "wide" || eyes === "shock" ? -26 : 0; c.strokeStyle = L.hair && L.hair !== L.skin ? L.hair : ink; c.lineWidth = 17; c.beginPath(); c.moveTo(x - s * 36, y - 74 + up + d); c.lineTo(x + s * 40, y - 74 + up - d * 0.7); c.stroke(); }
      else { c.strokeStyle = L.hair && L.hair !== L.skin ? L.hair : ink; c.lineWidth = 14; c.beginPath(); c.moveTo(x - 34, y - 86); c.quadraticCurveTo(x, y - 102, x + 34, y - 86); c.stroke(); }
      if (L.face === "glasses") { c.strokeStyle = ink; c.lineWidth = 13; c.strokeRect(x - 62, y - 56, 124, 112); c.beginPath(); c.moveTo(256 - 32, y); c.lineTo(256 + 32, y); c.stroke(); }
    }
    if (L.face === "beard") { c.fillStyle = L.hair!; c.beginPath(); c.moveTo(-60, 300); c.lineTo(112, 322); c.lineTo(400, 322); c.lineTo(572, 300); c.lineTo(572, 512); c.lineTo(-60, 512); c.fill(); }
    const y = 378, big = Math.max(o, mouth === "open" ? 0.75 : 0);
    if (big > 0.05) { c.fillStyle = "#5a1a26"; c.beginPath(); c.ellipse(256, y + 6, 36 + big * 22, 10 + big * 40, 0, 0, 7); c.fill(); if (big > 0.4) { c.fillStyle = "#ef7f86"; c.beginPath(); c.ellipse(256, y + 8 + big * 28, 26 + big * 8, 13, 0, 0, 7); c.fill(); } }
    else if (mouth === "teeth") { c.fillStyle = "#fff"; c.strokeStyle = ink; c.lineWidth = 10; c.beginPath(); c.roundRect(186, y - 24, 140, 50, 14); c.fill(); c.stroke(); c.beginPath(); for (const q of [221, 256, 291]) { c.moveTo(q, y - 22); c.lineTo(q, y + 24); } c.moveTo(188, y); c.lineTo(324, y); c.lineWidth = 6; c.stroke(); }
    else { c.strokeStyle = ink; c.lineWidth = 17; c.beginPath(); if (mouth === "smile") c.arc(256, y - 42, 62, Math.PI * 0.2, Math.PI * 0.8); else if (mouth === "sad") c.arc(256, y + 56, 58, Math.PI * 1.22, Math.PI * 1.78); else { c.moveTo(212, y); c.lineTo(300, y); } c.stroke(); }
    if (L.face === "tache") { c.fillStyle = L.hair!; c.beginPath(); c.moveTo(256, 318); c.quadraticCurveTo(350, 300, 372, 356); c.quadraticCurveTo(300, 366, 256, 346); c.quadraticCurveTo(212, 366, 140, 356); c.quadraticCurveTo(162, 300, 256, 318); c.fill(); }
  }, 1024, 512);
  m = new THREE.MeshStandardMaterial({ map, roughness: 0.72 }); faces.set(k, m); return m;
};
/** cloth drawn in code: "knit" ribs for tops, "weave" twill for trousers */
const weave = (c: CanvasRenderingContext2D, kind: "knit" | "weave") => {
  if (kind === "knit") for (let x = 0; x < 512; x += 30) { c.fillStyle = "rgba(0,0,0,.13)"; c.fillRect(x, 0, 9, 512); c.fillStyle = "rgba(255,255,255,.09)"; c.fillRect(x + 11, 0, 7, 512); for (let y = (x % 60) / 3; y < 512; y += 26) { c.fillStyle = "rgba(0,0,0,.09)"; c.fillRect(x + 12, y, 16, 6); } }
  else for (let y = -512; y < 512; y += 17) { c.strokeStyle = y % 34 ? "rgba(0,0,0,.11)" : "rgba(255,255,255,.07)"; c.lineWidth = 6; c.beginPath(); c.moveTo(0, y); c.lineTo(512, y + 512); c.stroke(); }
};
const cloths = new Map<string, THREE.MeshStandardMaterial>();
const cloth = (color: string, kind: "knit" | "weave") => {
  const k = color + kind; let m = cloths.get(k); if (!m) cloths.set(k, (m = new THREE.MeshStandardMaterial({ roughness: 0.85, map: canvasTex((c) => { c.fillStyle = color; c.fillRect(0, 0, 512, 512); weave(c, kind); c.fillStyle = "rgba(0,0,0,.18)"; c.fillRect(0, 488, 512, 24); }) })));
  return m;
};
const chestMat = (L: Look) => {
  const s = L.second ?? "#ffffff";
  return new THREE.MeshStandardMaterial({ roughness: 0.75, map: canvasTex((c) => {
    c.fillStyle = L.top; c.fillRect(0, 0, 512, 512); weave(c, "knit"); c.fillStyle = "rgba(0,0,0,.18)"; c.fillRect(0, 478, 512, 34);
    if (!L.wear || L.wear === "plain" || L.wear === "dress") {
      c.fillStyle = "rgba(255,255,255,.16)"; c.fillRect(232, 40, 48, 438); c.fillStyle = "rgba(0,0,0,.5)"; for (const y of [120, 215, 310, 405]) { c.beginPath(); c.arc(256, y, 14, 0, 7); c.fill(); }
      c.strokeStyle = "rgba(0,0,0,.34)"; c.lineWidth = 11; for (const x of [56, 320]) { c.strokeRect(x, 318, 136, 116); c.fillStyle = "rgba(0,0,0,.16)"; c.fillRect(x, 318, 136, 24); }
    }
    c.fillStyle = s; c.strokeStyle = "rgba(0,0,0,.28)"; c.lineWidth = 9;
    if (L.wear === "stripes") for (let i = 0; i < 3; i++) c.fillRect(0, 70 + i * 160, 512, 74);
    if (L.wear === "hoodie") { c.strokeStyle = "rgba(0,0,0,.25)"; c.beginPath(); c.moveTo(120, 512); c.lineTo(150, 330); c.lineTo(362, 330); c.lineTo(392, 512); c.stroke(); c.strokeStyle = s; c.lineWidth = 15; c.beginPath(); c.moveTo(208, 0); c.lineTo(204, 150); c.moveTo(304, 0); c.lineTo(308, 178); c.stroke(); }
    if (L.wear === "suit" || L.wear === "sash") { c.fillStyle = "#fff"; c.beginPath(); c.moveTo(160, 0); c.lineTo(256, 270); c.lineTo(352, 0); c.fill(); c.fillStyle = s; c.beginPath(); c.moveTo(232, 0); c.lineTo(280, 0); c.lineTo(290, 190); c.lineTo(256, 236); c.lineTo(222, 190); c.fill(); c.fillStyle = "rgba(0,0,0,.45)"; for (const y of [330, 430]) { c.beginPath(); c.arc(256, y, 13, 0, 7); c.fill(); } }
    if (L.wear === "sash") { c.fillStyle = "#ffd23c"; c.beginPath(); c.moveTo(0, 0); c.lineTo(120, 0); c.lineTo(512, 400); c.lineTo(512, 512); c.lineTo(476, 512); c.lineTo(0, 110); c.fill(); }
    if (L.wear === "apron") { c.beginPath(); c.moveTo(150, 60); c.lineTo(362, 60); c.lineTo(400, 220); c.lineTo(440, 512); c.lineTo(72, 512); c.lineTo(112, 220); c.fill(); c.strokeRect(176, 300, 160, 120); }
    if (L.wear === "overalls") { c.fillRect(100, 190, 312, 322); c.fillRect(110, 0, 62, 210); c.fillRect(340, 0, 62, 210); c.fillStyle = "#ffd23c"; for (const x of [141, 371]) { c.beginPath(); c.arc(x, 214, 20, 0, 7); c.fill(); } }
  }) });
};
/** a round barrel with soft edges; the picture wraps once around it, its middle facing +z */
const barrel = (r: number, h: number, soft: number) => {
  const pts = [new THREE.Vector2(0.001, -h / 2)]; for (let i = 0; i <= 8; i++) { const a = -Math.PI / 2 + (i / 8) * (Math.PI / 2); pts.push(new THREE.Vector2(r - soft + Math.cos(a) * soft, -h / 2 + soft + Math.sin(a) * soft)); }
  for (let i = 0; i <= 8; i++) { const a = (i / 8) * (Math.PI / 2); pts.push(new THREE.Vector2(r - soft + Math.cos(a) * soft, h / 2 - soft + Math.sin(a) * soft)); } pts.push(new THREE.Vector2(0.001, h / 2));
  const g = new THREE.LatheGeometry(pts, 48, -Math.PI, Math.PI * 2), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setY(i, p.getY(i) / h + 0.5); return g;
};
// sizes in metres for size 1 (about 1.75 m tall)
export const B = { thigh: 0.35, shin: 0.27, shoe: 0.1, torso: 0.68, tw: 0.74, td: 0.37, neck: 0.03, head: 0.55, hr: 0.29, hs: 0.9, arm: 0.24, fore: 0.24, sh: 0.55 };
const limb = (parent: THREE.Object3D, w: number, a: number, b: number, up: string, low: string, end: THREE.Object3D, top = 0.02) => {
  const p = new THREE.Group(), q = new THREE.Group(); p.add(box(w, a + top + 0.02, w, up, 0, (top - 0.02 - a) / 2, 0, 0.005)); q.position.y = -a; q.add(box(w * 0.997, b + 0.05, w * 0.997, low, 0, -b / 2 + 0.02, 0, 0.004)); end.position.y += -b; q.add(end); p.add(q); parent.add(p); return { p, q, end };
};
export class Person {
  root = new THREE.Group(); private hip = new THREE.Group(); private body = new THREE.Group(); private head = new THREE.Group(); private headBox: THREE.Mesh; private aL; private aR; private lL; private lR; private things = new Map<string, THREE.Object3D>(); private hats = new Map<string, THREE.Object3D>();
  constructor(public L: Look) {
    const sk = L.skin, shoe = () => { const g = new THREE.Group(); g.add(box(0.365, B.shoe, 0.39, L.shoes ?? "#2c2733", 0, -B.shoe / 2 + 0.01, 0.015, 0.012)); return g; }, hand = () => { const g = new THREE.Group(); g.add(box(0.345, 0.14, 0.345, sk, 0, -0.04, 0, 0.012)); return g; };
    this.root.add(this.hip); this.hip.add(this.body);
    this.lL = limb(this.hip, 0.362, B.thigh, B.shin, L.pants, L.wear === "dress" ? sk : L.pants, shoe()); this.lR = limb(this.hip, 0.362, B.thigh, B.shin, L.pants, L.wear === "dress" ? sk : L.pants, shoe());
    this.lL.p.position.x = 0.187; this.lR.p.position.x = -0.187;
    const t = new THREE.Mesh(block(B.tw, B.torso, B.td, 0.035), [paint(L.top), paint(L.top), paint(L.top), paint(L.top), chestMat(L), paint(L.top)]); t.position.y = B.torso / 2 + 0.02; t.castShadow = t.receiveShadow = true; this.body.add(t, box(B.tw - 0.02, 0.14, B.td - 0.02, L.pants, 0, 0.0, 0, 0.03));
    if (L.wear === "dress") this.body.add(box(0.84, 0.3, 0.48, L.top, 0, 0.0, 0, 0.09)); if (L.wear === "hoodie") this.body.add(box(0.5, 0.17, 0.2, L.top, 0, B.torso - 0.03, -0.22, 0.08));
    const sleeve = L.wear === "apron" || L.wear === "suit" || L.wear === "sash" || L.wear === "hoodie" ? L.top : sk;
    this.aL = limb(this.body, 0.35, B.arm, B.fore, L.top, sleeve, hand(), 0.17); this.aR = limb(this.body, 0.35, B.arm, B.fore, L.top, sleeve, hand(), 0.17);
    if (L.wear === "stripes") for (const a of [this.aL, this.aR]) a.p.add(box(0.362, 0.08, 0.362, L.second ?? "#ffffff", 0, 0.05, 0, 0.012), box(0.362, 0.08, 0.362, L.second ?? "#ffffff", 0, -0.14, 0, 0.012));
    if (!L.wear || L.wear === "plain") for (const x of [-1, 1]) { const c = box(0.19, 0.06, 0.03, L.second ?? "#fff6e6", x * 0.085, B.torso - 0.035, B.td / 2 + 0.008, 0.01); c.rotation.z = x * 0.45; this.body.add(c); }
    this.aL.p.position.set(B.sh, B.torso - 0.15, 0); this.aR.p.position.set(-B.sh, B.torso - 0.15, 0);
    const hex = (c: string) => new THREE.Color(c).getHex(), tops = hex(L.top), legs = hex(L.pants);
    this.root.traverse((o) => { const mesh = o as THREE.Mesh, list = mesh.isMesh ? (Array.isArray(mesh.material) ? mesh.material : [mesh.material]) : []; if (!list.length) return;
      const next = list.map((m) => { const x = m as THREE.MeshStandardMaterial; if (x.map || !x.color) return x; return x.color.getHex() === tops ? cloth(L.top, "knit") : x.color.getHex() === legs ? cloth(L.pants, "weave") : x; });
      mesh.material = Array.isArray(mesh.material) ? next : next[0]; });
    // belt and buckle
    if (!L.wear || L.wear === "plain" || L.wear === "suit" || L.wear === "sash" || L.wear === "stripes") this.body.add(box(B.tw + 0.012, 0.075, B.td + 0.012, "#3a2a20", 0, 0.065, 0, 0.012), box(0.11, 0.085, 0.02, "#d9b24a", 0, 0.065, B.td / 2 + 0.012, 0.006));
    this.head.position.y = B.torso + B.neck; this.head.scale.setScalar(B.hs); this.body.add(this.head); const plain = paint(sk);
    this.headBox = new THREE.Mesh(barrel(B.hr, B.head, 0.11), faceMat(L, "open", "smile", 0)); this.headBox.position.y = B.head / 2; this.headBox.castShadow = this.headBox.receiveShadow = true; this.head.add(this.headBox, box(0.2, 0.08, 0.2, sk, 0, -0.02, 0, 0.02)); this.hair();
  }
  private hair() {
    const L = this.L, h = L.hair ?? "#3b2a22", y = B.head, w = B.hr * 2 + 0.06, g = new THREE.Group(); if (!L.style || L.style === "none") return;
    const tuft = (bw: number, bh: number, bd: number, x: number, yy: number, z: number, rx = 0, ry = 0, rz = 0, round = 0.42) => { const m = box(bw, bh, bd, h, x, yy, z, Math.min(bw, bh, bd) * round); m.rotation.set(rx, ry, rz); g.add(m); };
    tuft(w, 0.24, w - 0.02, 0, y + 0.01, -0.02); tuft(w - 0.02, 0.4, 0.16, 0, y - 0.2, -0.25); // crown and back
    for (const s of [-1, 1]) tuft(0.11, L.style === "long" ? 0.66 : 0.3, 0.34, s * 0.29, y - (L.style === "long" ? 0.33 : 0.13), -0.09, 0, 0, s * 0.07);
    if (L.style === "long") { tuft(w, 0.76, 0.18, 0, y - 0.38, -0.27); tuft(0.34, 0.13, 0.13, -0.13, y - 0.02, 0.26, 0, 0, 0.3); tuft(0.34, 0.13, 0.13, 0.15, y - 0.01, 0.25, 0, 0, -0.28); }
    if (L.style === "short") for (let i = 0; i < 4; i++) tuft(0.22, 0.13, 0.2, -0.21 + i * 0.14, y + 0.05 + (i % 2) * 0.03, 0.19 - i * 0.012, 0.35, 0, -0.32);
    if (L.style === "spiky") for (let i = 0; i < 4; i++) { tuft(0.19, 0.12, 0.34, -0.22 + i * 0.145, y + 0.12 + (i % 2) * 0.035, 0.12, -0.42, -0.25, (1.5 - i) * 0.16, 0.16); tuft(0.19, 0.13, 0.28, -0.2 + i * 0.14, y + 0.14, -0.13, 0.25, 0.15 * (i - 1.5), (1.5 - i) * 0.12, 0.16); }
    if (L.style === "bun") { tuft(0.3, 0.28, 0.3, 0, y + 0.19, -0.11); tuft(0.42, 0.11, 0.13, 0.06, y - 0.01, 0.25, 0, 0, -0.2); }
    if (L.style === "curly") for (let i = 0; i < 12; i++) tuft(0.24, 0.23, 0.23, -0.23 + (i % 3) * 0.23, y + 0.06 + (i % 2) * 0.045, -0.23 + Math.floor(i / 3) * 0.16, 0.2 * i, 0.3 * i, 0);
    this.head.add(g);
  }
  private wearing(name?: string) { const id = name === "none" ? undefined : name; for (const [k, o] of this.hats) o.visible = k === id; if (id && !this.hats.has(id)) { const o = makeThing(id); o.position.y = B.head + 0.03; this.head.add(o); this.hats.set(id, o); } }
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
