// THE STILL BOARD (options A / B / C). One still moment per shot; you pick, then shots/acted.ts moves the picks.
// This is the SAMPLE: replace the three shots. The helpers above them are meant to stay.
import { ActorState, O, Shot, alive, shot, film } from "../act";
import { CamKey, move } from "../cam";
import { POSE, PoseName } from "../poses";
import { Who } from "../cast";
import { secOf } from "../timing";
import type { SetName, World } from "../types";

const SEED: Record<string, number> = { man: 3, woman: 8 };
/** a character standing at x, z. o.p = extra pose values on top of the named pose; o.mirror = faces left */
export const who = (kind: Who, pose: PoseName, x: number, z: number, o: O & { id?: string; mirror?: boolean; d?: number } = {}): ActorState => {
  const { p, id = kind, mirror, d, ...rest } = o;
  return { id, x, z, yaw: 0, ...rest, pose: { kind, mirror, ...(pose === "walk" ? POSE.walk(kind, d) : POSE[pose](kind)), ...p } };
};
export const live = (T: number, a: ActorState, calm = 1) => alive(a, T, SEED[a.pose.kind] ?? 0, calm);
/** a still: camera keys eased over the shot, people at one moment */
export const still = (id: string, set: SetName, ks: CamKey[], actors: (t: number, T: number) => ActorState[], world: World, x: Partial<Shot> = {}): Shot => {
  const d = secOf(id), keys = ks.map((k) => ({ ...k })); keys[keys.length - 1].t = d;
  return shot(id, set, move(keys, d), (t) => ({ actors: actors(t, film(id, t)).map((a) => live(film(id, t), a)), world }), { sharp: [2.4, 1.6], ...x });
};
const W: World = { sample: { door: 0, lamp: 0.6 } };

export const STILLS: Shot[] = [
  still("S01", "sample", [{ T: [0, 1.5, -0.6], w: 4.6, el: 9 }, { T: [0, 1.45, -0.6], w: 4.4, el: 8 }],
    () => [who("man", "stand", -0.6, 0.5), who("woman", "happy", 0.65, 0.5, { mirror: true })], W,
    { at: 1.2, move: "Still: the house and both of them.", alt: { B: { move: "Choice B: the same, closer.", cam: () => ({ pos: [0, 1.6, 4.2], look: [0, 1.2, 0], roll: 0, fov: 55 }) } } }),
  still("S02", "sample", [{ T: [0, 1.15, 0.4], w: 2.5, el: 3 }, { T: [0, 1.15, 0.4], w: 2.4, el: 3 }],
    () => [who("man", "talk", -0.55, 0.5), who("woman", "stand", 0.55, 0.5, { mirror: true })], W,
    { at: 1.4, move: "Two-shot, names with arrows.", callouts: [{ text: "SAM", at: "man", t0: 0.1 }, { text: "ANA", at: "woman", t0: 0.5 }] }),
  still("S03", "sample", [{ T: [0.1, 1.05, 0.4], w: 2.6, az: -16, el: 6 }, { T: [0.1, 1.05, 0.4], w: 2.5, az: 8, el: 5 }],
    () => [who("man", "sit", -0.75, 0.3), who("woman", "point", 0.5, 0.6, { mirror: true })], W, { at: 1.2, move: "Slide round them: Sam sits, Ana points." }),
];
