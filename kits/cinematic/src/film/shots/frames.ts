// Every scene as still frames to choose from. A = first idea, B (and C) = other ideas. This is a SAMPLE: replace all of it.
import { ActorState, film, talk, cue, secOf } from "../act";
import { man, woman, POINT, STAND, TALK, HAPPY, walk } from "../people";
import { CamKey } from "../cam";
import { Alt, Callout, Prop, SetName, Shot, State, World } from "../types";
import { go } from "./kit";
type Fr = { k: CamKey | CamKey[]; set: SetName; w?: World; a?: (T: number, t: number) => ActorState[]; p?: Prop[]; c?: Callout[]; flash?: number };
const alt = (id: string, f: Fr): Alt & { set: SetName } => ({ set: f.set, cam: go(id, ([] as CamKey[]).concat(f.k)), callouts: f.c, state: (t): State => ({ world: f.w ?? {}, actors: f.a?.(film(id, t), t) ?? [], props: f.p, flash: f.flash }) });
const sc = (id: string, A: Fr, B?: Fr, C?: Fr): Shot => { const a = alt(id, A); return { id, ...a, state: a.state!, alt: { ...(B ? { B: alt(id, B) } : {}), ...(C ? { C: alt(id, C) } : {}) } }; };

export const FRAMES: Shot[] = [
  // massive opening zoom: from very wide to a close face in 0.7 s
  sc("S01", { set: "sample", k: [{ t: 0, T: [-0.35, 1.1, 0], w: 8.5, el: 9 }, { t: 0.75, T: [-0.35, 1.34, 0], w: 1.3, el: 1 }, { t: Math.max(1.6, secOf("S01")), T: [-0.35, 1.38, 0], w: 0.95, az: 18 }],
    a: (T, t) => [man(T, { x: -0.35, p: { ...STAND, turn: 0.8, mouth: "o", brow: 0.6, talk: talk("S01", "man", t) } })] }),
  // two-shot with a name arrow
  sc("S02", { set: "sample", k: { T: [0, 1.2, 0], w: 2.05, el: 2 },
    a: (T) => [man(T, { x: -0.48, p: { ...TALK, turn: 0.5 } }), woman(T, { x: 0.48, p: { ...HAPPY, mirror: true, turn: 0.5 } })],
    c: [{ text: "MIA", at: "woman", t0: cue("name") }] },
    { set: "sample", k: { T: [0.2, 1.25, 0], w: 1.8, az: -18 }, a: (T) => [man(T, { x: -0.48, p: { ...POINT, turn: 0.5 } }), woman(T, { x: 0.48, p: { mirror: true, turn: 0.5 } })] }),
  // side move while they walk
  sc("S03", { set: "sample", k: { T: [0, 1.15, 0], w: 2.2 },
    a: (T, t) => [man(T, { x: -0.55 + 0.3 * t, p: { ...walk(t), turn: 0.3 } }), woman(T, { x: 0.3 + 0.3 * t, p: { ...walk(t + 0.2), turn: 0.3 } })] }),
];
