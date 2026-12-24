// The whole film: one stage, one browser tab, every frame a pure function of its number.
import React, { useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { NightPipe } from "./night";
import { SHOTS, shotAt, Opt } from "./shots";
import { Set3 } from "./sets/common";
import { Actor, place, QUALITY } from "./actor";
import { ActorState, SetName, Shot } from "./types";
import { FPS } from "./timing";
import { layout, camera, inside, arrowShape, sizeOf, Placed, Chunk, XY } from "./layout";

type Stage = { gl: THREE.WebGLRenderer; sets: Partial<Record<SetName, { set: Set3; pipe: NightPipe }>>; cam: THREE.PerspectiveCamera };
const MAKE = {} as Record<SetName, () => Set3>;
// ======== ADD A PLACE: one line here (and one line in types.ts) ========
import { sampleSet } from "./sets/sample"; MAKE.sample = sampleSet;
import { probe } from "./depth-probe";
import { settle } from "./settle";
// =======================================================================
const makeStage = (canvas: HTMLCanvasElement, w: number, h: number): Stage => {
  const gl = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
  gl.setPixelRatio(1); gl.setSize(w, h, false); gl.outputColorSpace = THREE.SRGBColorSpace;
  return { gl, sets: {}, cam: new THREE.PerspectiveCamera(55, w / h, 0.2, 900) };
};
const actorsFor = (set: Set3, list: ActorState[], camPos: THREE.Vector3) => {
  set.actors.forEach((a) => a.show(false));
  for (const a of list) {
    const key = `${a.id}:${a.pose.kind}:${!!a.pose.mirror}`;
    let actor = set.actors.get(key);
    if (!actor) { actor = new Actor(set.scene, a.pose.kind, !!a.pose.mirror, a.lo); set.actors.set(key, actor); }
    actor.paint(a.pose, a.lit ?? set.lit, a.veil); place(actor.card, a, camPos); actor.show(true); actor.card.renderOrder = 2 + (a.order ?? 0) * 0.01;
    (actor.card.material as THREE.MeshBasicMaterial).color.setScalar(a.bright ?? 1);
    actor.cast(set.shadow, a.shadow ?? 1);
  }
};
const laid = new Map<Shot, ReturnType<typeof layout>>();
export const layoutOf = (s: Shot) => { let l = laid.get(s); if (!l) laid.set(s, (l = layout(s))); return l; };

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
      {arrow && <g style={{ filter: "drop-shadow(0 5px 7px rgba(10,6,20,.6))" }}>
        {ds.map((d, i) => <path key={i} d={d} fill="#17101c" stroke="#17101c" strokeWidth={18} />)}{ds.map((d, i) => <path key={i} d={d} fill="#fff" />)}
      </g>}
      {scale > 0 && <g transform={`translate(${bx} ${by}) rotate(-2) scale(${scale})`} textAnchor="middle" textRendering="geometricPrecision" style={{ fontFamily: "Pop", fontSize: 82 * z }}>
        {p.lines.map((l, i) => <text key={l} x={0} y={-q.box.h / 2 + (94 * i + 75.7) * z} fill="#ffd23c" stroke="#17101c" strokeWidth={16} style={{ paintOrder: "stroke fill" }}>{l}</text>)}
      </g>}
    </g>
  </svg>;
};

/** frames: film frames to show (stills); left out = the whole film. rw = drawn width in pixels, n = samples (4 = final) */
export type FilmProps = { frames?: number[]; rw?: number; n?: number; captions?: boolean; label?: boolean; sound?: string; q?: number; opts?: Opt[]; check?: boolean }; // opts: one choice per listed frame, or one for the whole film
export const Film: React.FC<FilmProps> = ({ frames, rw = 1080, n = 4, captions = true, label = false, sound, q = 1, opts, check }) => {
  const now = useCurrentFrame(), gf = frames ? frames[now] : now, rh = Math.round((rw * 16) / 9);
  QUALITY.k = q;
  const { shot, f } = shotAt(gf, opts?.[frames ? now : 0] ?? "A"), t = f / FPS;
  const ref = useRef<HTMLCanvasElement>(null), stage = useRef<Stage | null>(null), told = useRef(new Set<string>());
  const [wait] = useState(() => delayRender("font")), [font, setFont] = useState(false);
  useLayoutEffect(() => { new FontFace("Pop", `url(${staticFile("Poppins-Black.ttf")})`).load().then((x) => { document.fonts.add(x); setFont(true); }); }, [wait]);
  const lay = useMemo(() => layoutOf(shot), [shot]);
  useLayoutEffect(() => {
    if (!font) return; // nothing is painted before the font is there: signs and numbers keep their first picture
    const hold = delayRender(`${shot.id} ${f}`, { timeoutInMilliseconds: 170000 }); continueRender(wait);
    const st = (stage.current ??= makeStage(ref.current!, rw, rh)), fresh = !st.sets[shot.set];
    if (fresh) { const set = MAKE[shot.set](), done = settle(set.scene, 0.0005); console.log("SETTLE|" + shot.set, JSON.stringify(done)); st.sets[shot.set] = { set, pipe: new NightPipe(st.gl, set.scene, st.cam, set.look, rw, rh) }; }
    const { set, pipe } = st.sets[shot.set]!, { c } = camera(shot, t, st.cam), state = shot.state(t);
    set.apply(state.world, gf / FPS);
    (globalThis as unknown as { __shot?: string }).__shot = shot.id;
    actorsFor(set, state.actors, st.cam.position);
    set.soften?.(st.cam.position, state.actors.map((a) => new THREE.Vector3(a.x, 1, a.z)));
    const dist = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), [sn, sf] = shot.sharp ?? [1.1, 1.3];
    const draw = () => pipe.render(Math.max(0.05, dist - sn), dist + sf, shot.blur ?? (state.actors.length ? 28 : undefined));
    if (fresh) draw(); // the first draw of a place compiles its shaders
    draw(); void n;
    if (check) probe(st.gl, set, undefined, st.cam, shot.id, gf);
    const px = new Uint8Array(4); st.gl.getContext().readPixels(0, 0, 1, 1, 6408, 5121, px);
    console.log("CAM|" + JSON.stringify({ g: gf, id: shot.id, f, pos: c.pos.map((v) => +v.toFixed(5)), look: c.look.map((v) => +v.toFixed(5)), fov: +c.fov.toFixed(4), roll: +c.roll.toFixed(4), inside: inside(c.pos, set.room, lay.all[f].heads3) }));
    const key = shot.id + (opts?.[frames ? now : 0] ?? "A"); if (!told.current.has(key)) { told.current.add(key); console.log("CHK|" + JSON.stringify({ id: shot.id, opt: opts?.[frames ? now : 0] ?? "A", ...lay.checks })); }
    const settled = () => requestAnimationFrame(() => requestAnimationFrame(() => continueRender(hold)));
    if (fresh) setTimeout(settled, 700); else settled();
  }, [gf, shot, f, t, lay, rw, rh, n, font, wait]);
  const cap = lay.caps.find((c) => f >= c.from && f < c.to), st = shot.state(t);
  return <AbsoluteFill style={{ background: "#000" }}>
    <canvas ref={ref} width={rw} height={rh} style={{ width: "100%", height: "100%" }} />
    {st.flash ? <AbsoluteFill style={{ background: "#fff", opacity: st.flash }} /> : null}
    {font && captions && lay.placed.map((p, j) => <Callout key={j} p={p} f={f} />)}
    {font && captions && cap && <Caption c={cap} f={f} />}
    {label && <div style={{ position: "absolute", left: 0, bottom: 0, background: "#000c", color: "#fff", font: "700 52px Arial", padding: "6px 16px" }}>{shot.id} {t.toFixed(2)}s f{gf}</div>}
    {sound && <Audio src={staticFile(sound)} />}
  </AbsoluteFill>;
};
export const ALL = SHOTS;
