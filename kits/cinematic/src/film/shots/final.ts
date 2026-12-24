// The finished film: motion for the approved frames. A shot not listed here plays its A frame from frames.ts.
import { Alt, Cam, SetName, State, World, Callout } from "../types";
import { ActorState, film } from "../act";
import { man, woman, walk } from "../people";
import { go } from "./kit";
const fin = (id: string, set: SetName, cam: (t: number) => Cam, w: World | ((t: number) => World), a: (t: number, T: number) => ActorState[], x: { c?: Callout[]; who?: string[] } = {}): Alt => ({
  set, cam, callouts: x.c, subject: x.who?.map((k) => ({ id: k })),
  state: (t): State => ({ world: typeof w === "function" ? w(t) : w, actors: a(t, film(id, t)) }) });

export const FINAL: Record<string, Alt> = {
  // SAMPLE: the camera swings from their left to their right while they walk
  S03: fin("S03", "sample", go("S03", [{ t: 0, T: [-0.1, 1.15, 0], w: 2.3, az: -28 }, { t: 3, T: [0.78, 1.15, 0], w: 2.2, az: 22 }]), {},
    (t, T) => [man(T, { x: -0.55 + 0.3 * t, p: { ...walk(t), turn: 0.3 } }), woman(T, { x: 0.3 + 0.3 * t, p: { ...walk(t + 0.2), turn: 0.3, mouth: "big" } })], { who: ["man", "woman"] }),
};
