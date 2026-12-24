// The whole film: one stage, one browser tab, every frame a pure function of its number.
import React, { useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { renderSmooth, CARD_LAYER } from "../real/pipeline";
import { SHOTS, shotAt } from "./shots";
import { Set3 } from "./sets/common";
import { showProps } from "./props";
import { Actor, place, QUALITY } from "./actor";
import { ActorState, SetName, Shot } from "./types";
import { FPS } from "./timing";
import { layout, camera, inside, arrowShape, sizeOf, Placed, XY, Chunk } from "./layout";

type Stage = { gl: THREE.WebGLRenderer; sets: Partial<Record<SetName, Set3>>; cam: THREE.PerspectiveCamera };
const MAKE = {} as Record<SetName, (gl: THREE.WebGLRenderer) => Set3>;
// >>> PLACES: add ONE line here per new place (and its name in types.ts SetName)
import { sampleSet } from "./sets/sample"; MAKE.sample = sampleSet;
import { probe } from "./probe";
// <<< PLACES
const makeStage = (canvas: HTMLCanvasElement, w: number, h: number): Stage => {
  const gl = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
  gl.setPixelRatio(1); gl.setSize(w, h, false); gl.toneMapping = THREE.NoToneMapping; gl.outputColorSpace = THREE.SRGBColorSpace;
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap;
  const cam = new THREE.PerspectiveCamera(55, w / h, 0.05, 300); cam.layers.enable(CARD_LAYER);
  return { gl, sets: {}, cam };
};
const actorsFor = (set: Set3, list: ActorState[], camPos: THREE.Vector3) => {
  set.actors.forEach((a) => (a.card.visible = false));
  return list.map((a) => {
    const key = `${a.id}:${a.pose.kind}:${!!a.pose.mirror}`;
    let actor = set.actors.get(key);
    if (!actor) { actor = new Actor(set.real.scene, a.pose.kind, !!a.pose.mirror); set.actors.set(key, actor); }
    actor.paint(a.pose); place(actor.card, a, camPos); actor.card.visible = true;
    return { a, actor };
  });
};
const laid = new Map<string, ReturnType<typeof layout>>();
export const layoutOf = (s: Shot) => { let l = laid.get(s.id + s.cut); if (!l) laid.set(s.id + s.cut, (l = layout(s))); return l; };

const stroke = (w: number): React.CSSProperties => ({ fontFamily: "Pop", WebkitTextStroke: `${w}px #17101c`, paintOrder: "stroke fill", whiteSpace: "nowrap", textAlign: "center", position: "absolute" });
const Caption: React.FC<{ c: Chunk; f: number }> = ({ c, f }) => {
  const age = f - c.from, z = age <= 0 ? 0.92 : age === 1 ? 0.98 : 1;
  return <div style={{ ...stroke(20), top: c.top, width: "100%", fontSize: 100, lineHeight: "116px", color: "#fff", letterSpacing: -1, transform: `scale(${z})`, filter: "drop-shadow(0 6px 10px rgba(10,6,20,.55))" }}>{c.text}</div>;
};
const Callout: React.FC<{ p: Placed; f: number }> = ({ p, f }) => {
  const q = p.steady; if (!q || f < q.from || f >= q.to) return null;
  const age = (f - q.from) / FPS + (p.c.cont ? 1 : 0), arrow = p.c.arrow !== false, tip = q.at[f - q.from];
  const k = arrow ? Math.max(0, Math.min(1, (age - 0.1) / 0.25)) : 1, pop = age + 0.03; // the label first, then the arrow grows out of it (never an arrow without its label)
  const shape = arrow && k > 0 ? arrowShape(q, k) : null, poly = (v: XY[]) => (v.length ? "M" + v.map((o) => `${o.x} ${o.y}`).join(" L") + "Z" : ""), ds = shape ? [poly(shape.tail), poly(shape.head)] : [];
  const scale = pop < 0 ? 0 : pop < 0.09 ? 0.6 + (pop / 0.09) * 0.55 : pop < 0.17 ? 1.15 - ((pop - 0.09) / 0.08) * 0.15 : 1;
  const z = sizeOf(p.c), bx = q.box.x + q.box.w / 2, by = q.box.y + q.box.h / 2;
  // one drawing, moved as one piece: arrow and label can never drift apart or round differently
  return <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }} fill="none" strokeLinecap="round" strokeLinejoin="round">
    <g transform={`translate(${tip.x} ${tip.y})`}>
      {shape && <g style={{ filter: "drop-shadow(0 5px 7px rgba(10,6,20,.6))" }}>
        {ds.map((d, i) => <path key={i} d={d} fill="#17101c" stroke="#17101c" strokeWidth={18} />)}{ds.map((d, i) => <path key={i} d={d} fill="#fff" />)}
      </g>}
      {scale > 0 && <g transform={`translate(${bx} ${by}) rotate(-2) scale(${scale})`} textAnchor="middle" textRendering="geometricPrecision" style={{ fontFamily: "Pop", fontSize: 82 * z }}>
        {p.lines.map((l, i) => <text key={l} x={0} y={-q.box.h / 2 + (94 * i + 75.7) * z} fill="#ffd23c" stroke="#17101c" strokeWidth={16} style={{ paintOrder: "stroke fill" }}>{l}</text>)}
      </g>}
    </g>
  </svg>;
};

/** frames: film frames to show (stills); left out = the whole film. rw = drawn width in pixels, n = samples (4 = final) */
export type FilmProps = { frames?: number[]; rw?: number; n?: number; captions?: boolean; label?: boolean; sound?: string; q?: number; cut?: string; cuts?: string[]; probe?: boolean };
export const Film: React.FC<FilmProps> = ({ frames, rw = 1080, n = 4, captions = true, label = false, sound, q = 1, cut: cut0 = "A", cuts, probe: look }) => {
  const now = useCurrentFrame(), gf = frames ? frames[now] : now, rh = Math.round((rw * 16) / 9);
  QUALITY.k = q; const cut = cuts?.[now] ?? cut0;
  const { shot, f } = shotAt(gf, cut), t = f / FPS;
  const ref = useRef<HTMLCanvasElement>(null), stage = useRef<Stage | null>(null), told = useRef(new Set<string>());
  const [wait] = useState(() => delayRender("font")), [font, setFont] = useState(false);
  useLayoutEffect(() => { new FontFace("Pop", `url(${staticFile("Poppins-Black.ttf")})`).load().then((x) => { document.fonts.add(x); setFont(true); }); }, []);
  const lay = useMemo(() => layoutOf(shot), [shot]);
  useLayoutEffect(() => {
    if (!font) return; // nothing is painted before the font is there: signs drawn on canvas keep their first picture
    const hold = delayRender(`${shot.id} ${f}`, { timeoutInMilliseconds: 170000 }); continueRender(wait);
    const at = shot.setAt?.(f / FPS) ?? shot.set;
    if (!MAKE[at]) throw new Error(`no place "${at}": add its line under PLACES in Film.tsx`);
    const st = (stage.current ??= makeStage(ref.current!, rw, rh)), fresh = !st.sets[at];
    const set = (st.sets[at] ??= MAKE[at](st.gl));
    const { c } = camera(shot, t, st.cam), state = shot.state(t);
    set.apply(state.world, gf / FPS);
    (globalThis as unknown as { __shot?: string }).__shot = shot.id;
    const list = actorsFor(set, state.actors, st.cam.position);
    set.shade(list); showProps(set.real.scene, state.props ?? [], st.cam.position, q);
    const dist = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]);
    const [sn, sf] = shot.sharp ?? [1.1, 1.2];
    set.real.focus = { near: Math.max(0.05, dist - sn), far: dist + sf, back: shot.blur ?? (state.actors.length ? 3 : 1) };
    for (const { actor } of list) (actor.card.material as THREE.MeshBasicMaterial).color.setRGB(1, 1, 1).multiply(new THREE.Color(state.world.night || state.world.dim ? "#ccd4f6" : "#ffffff"));
    if (look) { set.real.scene.updateMatrixWorld(true); console.log("PRB|" + JSON.stringify({ id: shot.id, f, ...probe(st.gl, set.real.scene, st.cam, new Map(list.map(({ a, actor }) => [actor.card as THREE.Object3D, a.id])), f % 6 === 0) })); continueRender(hold); return; }
    if (fresh) renderSmooth(st.gl, set.real, st.cam, rw, rh, 1); // the first draw of a set compiles its shaders
    renderSmooth(st.gl, set.real, st.cam, rw, rh, n);
    const px = new Uint8Array(4); st.gl.getContext().readPixels(0, 0, 1, 1, 6408, 5121, px);
    console.log("CAM|" + JSON.stringify({ g: gf, id: shot.id, f, pos: c.pos.map((v) => +v.toFixed(5)), look: c.look.map((v) => +v.toFixed(5)), fov: +c.fov.toFixed(4), roll: +c.roll.toFixed(4), inside: inside(shot, f, lay.all[f].heads3) }));
    if (!told.current.has(shot.id)) { told.current.add(shot.id); console.log("CHK|" + JSON.stringify({ id: shot.id + "-" + shot.cut, ...lay.checks })); }
    const settled = () => requestAnimationFrame(() => requestAnimationFrame(() => continueRender(hold)));
    if (fresh) setTimeout(settled, 700); else settled();
  }, [gf, shot, f, t, lay, rw, rh, n, font]);
  const cap = lay.caps.find((c) => f >= c.from && f < c.to), st = shot.state(t);
  return <AbsoluteFill style={{ background: "#000" }}>
    <canvas ref={ref} width={rw} height={rh} style={{ width: "100%", height: "100%", }} />
    {st.flash ? <AbsoluteFill style={{ background: "#fff3d6", opacity: st.flash }} /> : null}
    {font && captions && lay.placed.map((p, j) => <Callout key={j} p={p} f={f} />)}
    {font && captions && cap && <Caption c={cap} f={f} />}
    {label && <div style={{ position: "absolute", left: 0, bottom: 0, background: "#000c", color: "#fff", font: "700 52px Arial", padding: "6px 16px" }}>{shot.id}{shot.cut} {t.toFixed(2)}s f{gf}</div>}
    {sound && <Audio src={staticFile(sound)} />}
  </AbsoluteFill>;
};
export const ALL = SHOTS;
