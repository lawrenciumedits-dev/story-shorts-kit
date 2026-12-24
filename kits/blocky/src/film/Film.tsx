// The whole film: one stage, every frame a pure function of its number.
import React, { useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { GTAOPass } from "three/examples/jsm/postprocessing/GTAOPass.js";
import { BokehPass } from "three/examples/jsm/postprocessing/BokehPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { SHOTS } from "./story";
import { FPS, TIMES, shotTime } from "./timing";
import { PLACES } from "./places";
import { Place } from "./places/kit";
import { Person } from "./people";
import { CAST } from "./cast";
import { makeThing } from "./things";
import { Shot, Tag } from "./types";
import { chunks, ems } from "./text";
const W = 1080, H = 1920;
export type FilmProps = { frames?: number[]; rw?: number; q?: number; captions?: boolean; label?: boolean; sound?: string; n?: number; opts?: string[] };
type Look2 = { comp: EffectComposer; r: RenderPass; ao: GTAOPass; blur: BokehPass };
type Stage = { look?: Look2; env?: THREE.Texture; gl: THREE.WebGLRenderer; cam: THREE.PerspectiveCamera; places: Map<string, { p: Place; people: Map<string, Person>; props: Map<string, THREE.Object3D> }> };
const missing = TIMES.filter((s) => !SHOTS.some((x) => x.id === s.id)).map((s) => s.id);
const shotAt = (g: number) => { const s = TIMES.find((x) => g >= x.from && g < x.to) ?? TIMES[TIMES.length - 1], shot = SHOTS.find((x) => x.id === s.id); if (!shot) throw new Error(`story.ts has no shot for: ${missing.join(", ")}`); return { shot, f: g - s.from }; };
const aim = (cam: THREE.PerspectiveCamera, s: Shot, t: number) => { const c = s.cam(t); cam.fov = c.fov; cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ((c.roll * Math.PI) / 180); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); return c; };
type Seen = { id: string; x: number; y: number; r: number; front: boolean; w: THREE.Vector3 };
const project = (cam: THREE.PerspectiveCamera, w: THREE.Vector3, r: number) => { const d = -w.clone().applyMatrix4(cam.matrixWorldInverse).z, v = w.clone().project(cam); return { x: (v.x * 0.5 + 0.5) * W, y: (0.5 - v.y * 0.5) * H, r: (r * H) / 2 / Math.tan((cam.fov * Math.PI) / 360) / Math.max(d, 0.01), d }; };

const TagView: React.FC<{ tag: Tag; at: { x: number; y: number; r: number } | null; t: number }> = ({ tag, at, t }) => {
  if (!at || t < tag.t0 || t >= (tag.t1 ?? 1e9) || at.x < 40 || at.x > 1040) return null; const age = t - tag.t0 + 0.03, k = age < 0.1 ? 0.6 + age * 5.2 : age < 0.18 ? 1.12 - (age - 0.1) * 1.5 : 1, fs = Math.min(84, 800 / ems(tag.text)), w = ems(tag.text) * fs + 40;
  const tip = Math.max(400, at.y - at.r - 26), x = Math.max(70 + w / 2, Math.min(1010 - w / 2, at.x)), base = tip - 74, st = { stroke: "#17101c", strokeWidth: 17, paintOrder: "stroke fill", strokeLinejoin: "round" } as const;
  return <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}><g transform={`translate(${at.x} ${tip}) scale(${k})`} style={{ filter: "drop-shadow(0 5px 7px rgba(10,6,20,.5))" }}><path d={`M-13 -74 L-13 -36 L-34 -36 L0 0 L34 -36 L13 -36 L13 -74 Z`} fill="#fff" {...st} /></g><g transform={`translate(${x} ${base - 22}) scale(${k})`}><text textAnchor="middle" style={{ fontFamily: "Pop", fontSize: fs, paintOrder: "stroke fill" }} fill="#ffd23c" {...st}>{tag.text}</text></g></svg>;
};
export const Film: React.FC<FilmProps> = ({ frames, rw = 1080, q = 1.5, captions = true, label = false, sound }) => {
  const now = useCurrentFrame(), g = frames ? frames[now] : now, { shot, f } = shotAt(g), t = f / FPS, ref = useRef<HTMLCanvasElement>(null), stage = useRef<Stage | null>(null), told = useRef(new Set<string>());
  const [wait] = useState(() => delayRender("font")), [font, setFont] = useState(false), [tags, setTags] = useState<({ x: number; y: number; r: number } | null)[]>([]), caps = useMemo(() => chunks(shot.id), [shot]), cap = caps.find((c) => f >= c.from && f < c.to);
  useLayoutEffect(() => { new FontFace("Pop", `url(${staticFile("Poppins-Black.ttf")})`).load().then((x) => { document.fonts.add(x); setFont(true); }); }, [wait]);
  useLayoutEffect(() => {
    if (!font) return; const hold = delayRender(`${shot.id} ${f}`, { timeoutInMilliseconds: 170000 }); continueRender(wait);
    if (!stage.current) { const gl = new THREE.WebGLRenderer({ canvas: ref.current!, antialias: true, preserveDrawingBuffer: true, powerPreference: "high-performance" }); gl.setPixelRatio(q); gl.setSize(rw, (rw * 16) / 9, false); gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; stage.current = { gl, cam: new THREE.PerspectiveCamera(55, 9 / 16, 0.15, 400), places: new Map() }; }
    const st = stage.current, key = shot.place + shot.time; let pl = st.places.get(key); if (!pl) { const make = PLACES[shot.place]; if (!make) throw new Error(`no place called "${shot.place}"`); pl = { p: make(shot.time), people: new Map(), props: new Map() }; st.places.set(key, pl); }
    const { p, people, props } = pl, now3 = shot.state(t), c = aim(st.cam, shot, t); people.forEach((x) => (x.root.visible = false)); props.forEach((x) => (x.visible = false));
    const seen: Seen[] = now3.actors.map((a) => { let q1 = people.get(a.id + a.kind); if (!q1) { const look = CAST[a.kind]; if (!look) throw new Error(`no character called "${a.kind}" in cast.ts`); q1 = new Person(look); p.scene.add(q1.root); people.set(a.id + a.kind, q1); } q1.set(a, p.ground(a.x, a.z)); const w = q1.headAt(), s = project(st.cam, w, q1.r); return { id: a.id, x: s.x, y: s.y, r: s.r, w, front: s.d > 0 && q1.front().dot(st.cam.position.clone().sub(w).normalize()) > 0.25 }; });
    for (const o of now3.props ?? []) { const k = o.id + o.kind; let m = props.get(k); if (!m) { m = makeThing(o.kind); p.scene.add(m); props.set(k, m); } m.visible = true; m.position.set(o.x, (o.y ?? 0) + p.ground(o.x, o.z), o.z); m.rotation.set(((o.pitch ?? 0) * Math.PI) / 180, ((o.face ?? 0) * Math.PI) / 180, ((o.roll ?? 0) * Math.PI) / 180, "YXZ"); m.scale.setScalar(o.s ?? 1); }
    p.tick?.(g / FPS);
    // the sun's shadow box stands still for the whole shot, so shadows do not crawl
    const T = (shotTime(shot.id).to - shotTime(shot.id).from) / FPS, m1 = shot.cam(T * 0.75), d = new THREE.Vector3(...(p.sun.userData.dir as [number, number, number])).normalize(), dist = Math.hypot(m1.pos[0] - m1.look[0], m1.pos[1] - m1.look[1], m1.pos[2] - m1.look[2]), half = Math.max(9, Math.min(26, dist * 1.5)), sc = p.sun.shadow.camera; p.sun.target.position.set(m1.look[0], 0, m1.look[2]); p.sun.position.copy(p.sun.target.position).addScaledVector(d, 60); sc.left = sc.bottom = -half; sc.right = sc.top = half; sc.near = 5; sc.far = 130; sc.updateProjectionMatrix();
    if (!st.look) {
      const w = rw * q, h = (rw * q * 16) / 9, comp = new EffectComposer(st.gl, new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4 })); comp.setPixelRatio(1); comp.setSize(w, h);
      const r = new RenderPass(p.scene, st.cam), ao = new GTAOPass(p.scene, st.cam, w, h); ao.updateGtaoMaterial({ radius: 0.45, distanceExponent: 1.4, thickness: 1.2, scale: 1.35, samples: 24 }); ao.blendIntensity = 1;
      const blur = new BokehPass(p.scene, st.cam, { focus: 3, aperture: 0.0009, maxblur: 0.0045 }); for (const x of [r, ao, blur, new OutputPass()]) comp.addPass(x); st.look = { comp, r, ao, blur }; st.gl.toneMapping = THREE.ACESFilmicToneMapping; st.gl.toneMappingExposure = 0.98;
      const sky = new THREE.Scene(); sky.add(new THREE.Mesh(new THREE.SphereGeometry(50, 24, 12), new THREE.MeshBasicMaterial({ color: "#a9cdf0", side: THREE.BackSide })), new THREE.Mesh(new THREE.CircleGeometry(48, 24).rotateX(-Math.PI / 2).translate(0, -3, 0), new THREE.MeshBasicMaterial({ color: "#8c7d66" }))); const sunny = new THREE.Mesh(new THREE.SphereGeometry(7, 12, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 7.6, 5.6) })); sunny.position.set(24, 26, 20); sky.add(sunny); st.env = new THREE.PMREMGenerator(st.gl).fromScene(sky, 0.03).texture;
    }
    p.scene.environment = st.env!; p.scene.environmentIntensity = p.env; const LK = st.look; LK.r.scene = LK.ao.scene = LK.blur.scene = p.scene; (LK.blur.uniforms as Record<string, { value: number }>).focus.value = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]); LK.comp.render(); if (st.gl.getContext().isContextLost()) throw new Error("the graphics card ran out of memory (picture lost)");
    setTags(shot.tags.map((x) => { if (typeof x.at !== "string") return project(st.cam, new THREE.Vector3(...x.at), 0.2); const s = seen.find((v) => v.id === x.at), a = now3.actors.find((v) => v.id === x.at); if (!s || !a) return null; const hat = a.hat ?? CAST[a.kind].hat, tall = hat && hat !== "none" ? (hat === "tophat" ? 0.5 : 0.42) : 0.12, calm = project(st.cam, new THREE.Vector3(s.w.x, s.w.y, s.w.z), 0.33 + tall); return calm; }));
    // the checks: printed once per shot and kind of fault, read by the frames, film and check steps
    const tell = (what: string) => { const k = shot.id + what + (frames && rw < 300 ? g : ""); if (!told.current.has(k)) { told.current.add(k); console.log("CHK|" + JSON.stringify({ id: shot.id, at: +t.toFixed(2), fault: what })); } };
    for (const s of seen) if (s.front && s.r > 90 && s.x > -s.r && s.x < W + s.r && s.y > -s.r && s.y < H + s.r) { if (s.x - s.r * 0.8 < 0 || s.x + s.r * 0.8 > W) tell(`${s.id}: face cut by the edge of the picture`); if (s.y - s.r < 170) tell(`${s.id}: head too high, under the app buttons`); if (cap && s.y + s.r * 0.75 > 1330 && s.y - s.r * 0.75 < 1470 && Math.abs(s.x - 540) < s.r + ems(cap.text) * 50) tell(`${s.id}: caption covers the face`); }
    for (let i = 0; i < now3.actors.length; i++) for (let j = 0; j < i; j++) { const a = now3.actors[i], b = now3.actors[j]; if (Math.hypot(a.x - b.x, a.z - b.z) < 0.42 && Math.abs((a.y ?? 0) - (b.y ?? 0)) < 0.5 && (a.pose.hip === undefined || b.pose.hip === undefined)) tell(`${a.id} and ${b.id} stand inside each other`); }
    const eye = new THREE.Vector3(...c.pos); if (p.solid.some((b) => b.containsPoint(eye))) tell("camera is inside a wall or house"); for (const s of seen) if (s.w.distanceTo(eye) < 0.55) tell(`camera is inside ${s.id}`); if (!seen.length && !(now3.props ?? []).length) tell("nobody and nothing in this shot");
    console.log("CAM|" + JSON.stringify({ g, id: shot.id, f, pos: c.pos.map((v) => +v.toFixed(5)), look: c.look.map((v) => +v.toFixed(5)), fov: c.fov, roll: c.roll }));
    requestAnimationFrame(() => requestAnimationFrame(() => continueRender(hold)));
  }, [g, shot, f, t, rw, q, font, wait]);
  const age = cap ? f - cap.from : 9, size = cap ? Math.min(104, 900 / ems(cap.text)) : 0;
  return <AbsoluteFill style={{ background: "#000" }}><canvas ref={ref} style={{ width: "100%", height: "100%", filter: "saturate(1.12) contrast(1.05)" }} />
    {font && captions && shot.tags.map((x, i) => <TagView key={i} tag={x} at={tags[i] ?? null} t={t} />)}
    {font && captions && cap && <div style={{ position: "absolute", top: 1342, width: "100%", textAlign: "center", whiteSpace: "nowrap", fontFamily: "Pop", fontSize: size, lineHeight: "116px", letterSpacing: -1, color: "#fff", WebkitTextStroke: "20px #17101c", paintOrder: "stroke fill", transform: `scale(${age <= 0 ? 0.92 : age === 1 ? 0.98 : 1})`, filter: "drop-shadow(0 6px 10px rgba(10,6,20,.5))" }}>{cap.text}</div>}
    {label && <div style={{ position: "absolute", left: 0, bottom: 0, background: "#000c", color: "#fff", font: "700 52px Arial", padding: "6px 16px" }}>{shot.id} {t.toFixed(2)}s</div>}
    {sound && <Audio src={staticFile(sound)} />}</AbsoluteFill>;
};
