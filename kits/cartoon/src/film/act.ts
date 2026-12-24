// Acting helpers: idle life, blinks, springs, hands that land on a point in the world.
import { ActorState, V3, Shot, SetName, State, Cam, Callout, World } from "./types";
import { Pose } from "./cast";
import { K } from "./actor";
import { ease, lerp, clamp } from "./cam";
import { FPS, shotTime, talk, cue, word, secOf } from "./timing";
export { ease, lerp, clamp, talk, cue, word, secOf };
export type P = [number, number];
export const wave = (t: number, hz: number, ph = 0) => Math.sin((t * hz + ph) * Math.PI * 2);
export const bump = (a: number, peak: number, b: number, t: number) => (t < peak ? ease(a, peak, t) : 1 - ease(peak, b, t));
/** goes from 0 to 1 at `at`, overshoots a little and settles */
export const spring = (at: number, t: number, hz = 2.6, damp = 6) => { const u = t - at; return u <= 0 ? 0 : 1 - Math.exp(-damp * u) * Math.cos(u * hz * Math.PI * 2); };
/** pop-in size: 0 -> 1.18 -> 1 */
export const pop = (at: number, t: number) => { const u = (t - at) / 0.3; return u <= 0 ? 0.001 : u < 0.5 ? 1.18 * ease(0, 0.5, u) + 0.001 : u < 1 ? 1.18 - 0.18 * ease(0.5, 1, u) : 1; };
/** values over time: k(t, [0, a], [0.4, b], ...) eased between keys */
export const keys = (t: number, ...ks: [number, number][]) => { if (t <= ks[0][0]) return ks[0][1]; for (let i = 0; i < ks.length - 1; i++) if (t < ks[i + 1][0]) return lerp(ks[i][1], ks[i + 1][1], ease(ks[i][0], ks[i + 1][0], t)); return ks[ks.length - 1][1]; };
export const pts = (t: number, ...ks: [number, P][]): P => [keys(t, ...ks.map(([a, p]) => [a, p[0]] as [number, number])), keys(t, ...ks.map(([a, p]) => [a, p[1]] as [number, number]))];
/** seconds from the start of the film */
export const film = (id: string, t: number) => shotTime(id).from / FPS + t;
/** natural blinks: every 2-3.4 s, 4-5 frames long; `extra` adds blinks at chosen film times */
export const blink = (T: number, seed: number, extra: number[] = []) => {
  const shape = (u: number) => (u < 0 || u > 0.17 ? 0 : u < 0.06 ? u / 0.06 : u < 0.1 ? 1 : (0.17 - u) / 0.07);
  let v = 0; for (const x of extra) v = Math.max(v, shape(T - x));
  const n = Math.floor(T / 2.7); for (const i of [n - 1, n, n + 1]) v = Math.max(v, shape(T - (i * 2.7 + 0.9 * (0.5 + 0.5 * Math.sin(i * 12.99 + seed * 7.1)) + seed * 0.8)));
  return v;
};
export type O = Partial<ActorState> & { p?: Partial<Pose> };
export const actor = (base: ActorState, o: O = {}): ActorState => { const { p, ...r } = o; return { ...base, ...r, pose: { ...base.pose, ...p } }; };
/** breathing, small weight shifts and blinks under every pose; numbers in the shot are added on top */
export const alive = (a: ActorState, T: number, seed: number, calm = 1): ActorState => { const p = a.pose; return { ...a, pose: { ...p,
  breath: (p.breath ?? 0) + 0.008 * wave(T, 0.42, seed * 0.3), lean: (p.lean ?? 0) + 0.7 * calm * wave(T, 0.33, seed * 0.4), tilt: (p.tilt ?? 0) + 1.6 * calm * wave(T, 0.45, seed * 0.7),
  hy: (p.hy ?? 0) + 2.2 * calm * wave(T, 0.84, seed * 0.2), lid: Math.max(p.lid ?? 0, blink(T, seed)), gaze: (p.gaze ?? 0) + 0.1 * wave(T, 0.31, seed), fan: p.fan ?? T } }; };
/** the hand position (figure units, before lean) that lands on a world point; the card must stand square (yaw 0) */
export const at = (a: Pick<ActorState, "x" | "y" | "s">, mirror: boolean, w: [number, number]): P => { const k = K * (a.s ?? 1); return [((w[0] - a.x) / k) * (mirror ? -1 : 1), -(w[1] - (a.y ?? 0.022)) / k]; };
export const shot = (id: string, set: SetName, cam: (t: number) => Cam, state: (t: number) => State, extra: Partial<Shot> = {}): Shot => ({ id, set, cam, state, ...extra });
export type { ActorState, V3, State, Cam, Callout, Shot, Pose, World };
/** a camera with a short shake; amp = metres at time t */
export const shake = (c: (t: number) => Cam, amp: (t: number) => number) => (t: number): Cam => { const k = c(t), a = amp(t); return { ...k, pos: [k.pos[0] + a * wave(t, 13), k.pos[1] + a * wave(t, 17, 0.3), k.pos[2]], look: [k.look[0] + a * 0.7 * wave(t, 15, 0.6), k.look[1] + a * 0.7 * wave(t, 11, 0.1), k.look[2]], roll: k.roll + a * 30 * wave(t, 9) }; };
/** 0..1..0 round a moment: the hand is down exactly at `at`, stays `hold`, lifts again */
export const hit = (t: number, at0: number, hold = 0.16, down = 0.12, up = 0.28) => (t < at0 ? ease(at0 - down, at0, t) : 1 - ease(at0 + hold, at0 + hold + up, t));
export const hits = (t: number, ats: number[], hold = 0.16) => Math.max(...ats.map((a) => hit(t, a, hold)));
export const mix = (a: P, b: P, k: number): P => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
/** a video that is paused on every cue and runs on in between: how many lamps the light has walked */
export const stopGo = (t: number, stops: number[], still = 0.26, rate = 9) => { let run = 0, frozen = false; const c = [-9, ...stops, 1e9]; for (let i = 0; i < c.length - 1; i++) { const a = i ? c[i] + still : 0, b = c[i + 1]; if (t >= c[i] && t < a) frozen = true; if (t > a) run += Math.min(t, b) - a; } return { n: Math.floor(run * rate), frozen }; };
