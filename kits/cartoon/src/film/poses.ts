// Ready poses for every character. Each is a piece of a Pose: give it to who() in shots/frames.ts, or spread it: { ...POSE.talk, mouth: "big" }.
import { Pose, Who, hipOf } from "./cast";
import { P } from "./act";
import { walk } from "./gait";
const at = (who: Who, x: number, dy: number): P => [x, hipOf(who) - 278 + dy]; // a hand: x, and how far below the shoulder line
export const POSE = {
  stand: (who: Who): Partial<Pose> => ({ mouth: "soft", near: at(who, -108, 232), far: at(who, 142, 214) }),
  /** d = metres walked so far */
  walk: (who: Who, d = 0): Partial<Pose> => walk(who, d, 1, { mouth: "soft" }),
  /** hands up, explaining; add talk: talk(shot, id, t) for the mouth */
  talk: (who: Who): Partial<Pose> => ({ mouth: "big", open: 0.7, brow: 0.4, near: at(who, -170, 70), nearHand: "open", nearAng: 3.6, far: at(who, 235, 90), farHand: "open", farAng: -0.4, lean: 2 }),
  /** pointing to the side the character faces */
  point: (who: Who): Partial<Pose> => ({ mouth: "o", brow: 0.6, lean: 5, far: at(who, 320, -40), farHand: "open", farAng: -0.2, near: at(who, -110, 220) }),
  /** on something about 0.55 m high (a bench, a step) */
  sit: (who: Who): Partial<Pose> => ({ mouth: "soft", side: true, hip: [0, -hipOf(who) - 190], feet: [[170, 0, 0], [225, 0, 0]], near: [60, -225], far: [190, -240], nearHand: "open", farHand: "open", nearAng: 0.2, farAng: 0.2 }),
  happy: (who: Who): Partial<Pose> => ({ eyes: "happy", mouth: "laugh", brow: 0.8, tilt: -5, near: at(who, -210, -10), nearHand: "open", nearAng: 3.9, far: at(who, 270, -20), farHand: "open", farAng: -0.9, breath: 0.01 }),
  sad: (who: Who): Partial<Pose> => ({ eyes: "tired", mouth: "sad", sad: 1, tilt: 10, hy: 16, lean: 7, near: at(who, -62, 262), far: at(who, 100, 252) }),
};
export type PoseName = keyof typeof POSE;
