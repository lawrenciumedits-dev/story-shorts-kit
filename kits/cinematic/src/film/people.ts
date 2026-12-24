// Ready actors and poses. R and L = their OWN right and left hand. Figure units: floor = 0, up is negative, head about -784.
import "./cast";
import { ActorState, O, actor, alive, wave } from "./act";
import { Pose } from "./rig";
const per = (id: string, who: string, seed: number, pose: Partial<Pose> = {}, at: Partial<ActorState> = {}) => (T: number, o: O = {}): ActorState => alive(actor({ id, x: 0, z: 0, ...at, pose: { kind: "per", who, ...pose } }, o), T, seed, 0.6);
// >>> CHARACTERS: one line per person (look in cast.ts)
export const man = per("man", "man", 1, { mouth: "soft" }, { s: 1.02 });
export const woman = per("woman", "woman", 2, { mouth: "soft" }, { s: 0.96 });
// <<< CHARACTERS

/** sitting on a seat 0.42 m high, feet forward */
export const SIT: Partial<Pose> = { hip: [0, 88], feet: [[150, 0], [196, 0]] };
/** ready poses: spread into p, e.g. man(T, { p: { ...POINT, turn: 0.6 } }). mirror: true = face left */
export const STAND: Partial<Pose> = { mouth: "soft" };
export const TALK: Partial<Pose> = { handL: "open", L: [176, -520], handR: "open", R: [-120, -440], angL: -0.6 };
export const POINT: Partial<Pose> = { handR: "point", R: [250, -640], angR: 0, L: [128, -376], brow: 0.5, mouth: "o" };
export const HAPPY: Partial<Pose> = { mouth: "big", eyes: "happy", handL: "open", L: [262, -690], handR: "open", R: [-222, -690], angL: -1.2, angR: -2, bendR: -1 };
export const SAD: Partial<Pose> = { mouth: "sad", sad: 1, tilt: 9, hy: 14, lid: 0.06, gy: 0.6, lean: 3 };
/** a walk on the spot; move x yourself (about 0.8 m a second to the right, mirror: true to the left). k = seconds */
export const walk = (k: number, hz = 1.5): Partial<Pose> => {
  const s = wave(k, hz), c = wave(k, hz, 0.25);
  return { feet: [[-20 + 92 * s, -34 * Math.max(0, c), -14 * s], [30 - 92 * s, -34 * Math.max(0, -c), 14 * s]], hy: -9 * Math.abs(c), L: [120 - 90 * s, -392], R: [-100 + 90 * s, -392] };
};
export const POSES: [string, Partial<Pose>][] = [["stand", STAND], ["walk", walk(0.14)], ["talk", { ...TALK, talk: 0.8 }], ["point", POINT], ["sit", SIT], ["happy", HAPPY], ["sad", SAD]];
