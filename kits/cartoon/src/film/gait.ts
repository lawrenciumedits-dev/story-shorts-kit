// The two ways to move. Both hang on DISTANCE, never on time: the foot on the ground travels back exactly as fast as the road (World.scroll), so nobody slides.
import { Foot } from "./rig";
import { Pose, hipOf, Who } from "./cast";
import { K } from "./actor";
import { P } from "./act";
const TAU = Math.PI * 2, fr = (x: number) => x - Math.floor(x), sm = (v: number) => v * v * (3 - 2 * v);
const foot = (u: number, stand: number, travel: number, lift: number, kick: number, high: number): Foot => {
  if (u < stand) { const v = u / stand; return [travel * (0.5 - v), v > 0.75 ? 0 : 0, 0]; }
  const v = (u - stand) / (1 - stand);
  return [travel * (sm(v) - 0.5), -lift * Math.sin(Math.PI * Math.pow(v, high)), kick * Math.sin(Math.PI * Math.min(1, v * 1.35)) * (v < 0.74 ? 1 : 0) - 14 * (kick > 20 ? Math.max(0, v - 0.74) / 0.26 : 0)];
};
/** running: long flying strides, heels up behind, elbows bent */
export const RUN = { travel: 268, stand: 0.3 };
export const run = (who: Who, d: number, s = 1, o: Partial<Pose> = {}, ph = 0): Partial<Pose> => {
  const cyc = (RUN.travel / RUN.stand) * K * s, u = fr(d / cyc + ph), w = (h: number, q = 0) => Math.sin((u * h + q) * TAU), sh = hipOf(who) - 278, a = Math.cos((u - 0.05) * TAU);
  return { side: true, feet: [foot(u, RUN.stand, RUN.travel, 168, 68, 0.72), foot(fr(u + 0.5), RUN.stand, RUN.travel, 168, 68, 0.72)], lean: 11, hip: [0, 18 * Math.cos((u - 0.15) * 2 * TAU) - 10], hy: 5 * w(2, 0.2), tilt: -5,
    near: [40 - 112 * a, sh + 142 + 34 * a] as P, far: [120 + 96 * a, sh + 120 - 30 * a] as P, bend: 1, farBend: 1, nearAng: -0.6, farAng: -0.6, ...o };
};
/** sore feet: short heavy steps, one leg dragging, body bent, arms hanging */
export const limp = (who: Who, d: number, s = 1, o: Partial<Pose> = {}, ph = 0): Partial<Pose> => {
  const travel = 150, stand = 0.64, cyc = (travel / stand) * K * s, u = fr(d / cyc + ph), w = (h: number, q = 0) => Math.sin((u * h + q) * TAU), sh = hipOf(who) - 278;
  return { side: true, feet: [foot(u, stand, travel, 26, 14, 1), foot(fr(u + 0.44), stand, travel, 9, 24, 1)], lean: 15 + 5 * w(1), hip: [0, 16 + 12 * w(1, 0.2)], hy: 8 * w(1, 0.3), tilt: 9 + 4 * w(1, 0.15), eyes: "tired", mouth: "flat", sad: 0.8,
    near: [40 + 22 * w(1), sh + 262] as P, far: [120 - 18 * w(1), sh + 252] as P, ...o };
};
/** a normal walk; d = metres. Works for shorts and trousers */
export const walk = (who: Who, d: number, s = 1, o: Partial<Pose> = {}, ph = 0): Partial<Pose> => {
  const travel = 170, stand = 0.6, cyc = (travel / stand) * K * s, u = fr(d / cyc + ph), w = (h: number, q = 0) => Math.sin((u * h + q) * TAU), sh = hipOf(who) - 278;
  return { side: true, feet: [foot(u, stand, travel, 42, 20, 1), foot(fr(u + 0.5), stand, travel, 42, 20, 1)], lean: 4 + w(2), hip: [0, 6 + 6 * w(2)], hy: 4 * w(2, 0.35),
    near: [10 + 70 * w(1, 0.25), sh + 236] as P, far: [90 - 60 * w(1, 0.25), sh + 230] as P, ...o };
};
