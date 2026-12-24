// Shared direction tools: cuts, shakes, shots fired, smoke, brass.
import { Alt, ActorState, Cam, Prop, V3 } from "../types";
import { K } from "../actor";
import { CamKey, move, ease, clamp } from "../cam";
import { cue, secOf, wave } from "../act";
/** hard cuts inside one shot: [start, move][] */
export const cuts = (...c: [number, (t: number) => Cam][]) => (t: number): Cam => { let i = 0; while (i < c.length - 1 && t >= c[i + 1][0]) i++; return c[i][1](t - c[i][0]); };
/** camera jolts at given moments */
export const shake = (cam: (t: number) => Cam, at: number[], amp = 0.03) => (t: number): Cam => { const c = cam(t); let k = 0; for (const a of at) if (t >= a) k = Math.max(k, Math.exp(-(t - a) * 9)); if (k < 0.01) return c;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]) / 3; return { ...c, look: [c.look[0] + amp * d * k * wave(t, 13), c.look[1] + amp * d * k * wave(t, 17, 0.3), c.look[2]], roll: c.roll + 45 * amp * k * wave(t, 11) }; };
export const go = (id: string, keys: CamKey[], creep?: number, drift?: number) => move(keys, secOf(id), creep, drift);
export const cam = (id: string, keys: CamKey[], subject?: Alt["subject"], more: Partial<Alt> = {}): Alt => ({ cam: go(id, keys), subject, ...more });
/** 0..1 recoil after each shot */
export const kick = (t: number, at: number[]) => { let k = 0; for (const a of at) if (t >= a) k = Math.max(k, Math.exp(-(t - a) * 11)); return k; };
/** a point given in a figure's own units, in the world */
export const inWorld = (a: ActorState, x: number, y: number): V3 => { const k = K * (a.s ?? 1), w = a.yaw ?? 0, m = a.pose.mirror ? -1 : 1; return [a.x + Math.cos(w) * x * k * m, (a.y ?? 0.022) - y * k, a.z - Math.sin(w) * x * k * m]; };
export const near = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const at3 = (...n: string[]) => n.map((x) => cue(x));
export { ease };
