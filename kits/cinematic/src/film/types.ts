import { Pose } from "./rig";
export type V3 = [number, number, number];
export type ActorState = { id: string; pose: Pose; x: number; y?: number; z: number; s?: number; yaw?: number; rz?: number; pitch?: number; bill?: number; soft?: number; noFace?: boolean; ghost?: number };
/** what a place can do; every number is a pure function of time, given by the shot. Add your places' own switches here. */
export type World = { sky?: V3; skyFill?: number; exposure?: number; night?: number; dim?: number; num?: string };
/** tail = arrow length in px from label to tip (shorter = label closer); bend = which way the curve bulges, 1 right / -1 left (left out: the side that crosses no face) */
export type Callout = { text: string; at: string | V3 | { id: string; p: [number, number] }; up?: number; tail?: number; bend?: 1 | -1; t0: number; t1?: number; r?: number; arrow?: boolean; cont?: boolean; two?: boolean };
/** flat drawn things that are not on a character's card (props.ts) */
export type Prop = { kind: string; x: number; y: number; z: number; s?: number; rz?: number; yaw?: number; k?: number; seed?: number; a?: number; id?: string };
export type State = { actors: ActorState[]; world: World; props?: Prop[]; flash?: number };
export type Cam = { pos: V3; look: V3; roll: number; fov: number };
// >>> PLACES: one name per place (and its line in Film.tsx)
export type SetName =
  | "sample";
// <<< PLACES
export type Shot = {
  id: string; cut?: string; set: SetName; setAt?: (t: number) => SetName; /* a scene in two places */ cam: (t: number) => Cam; tilt?: (t: number) => number; state: (t: number) => State; callouts?: Callout[];
  alt?: Record<string, Alt>; // other camera choices for the frame board (B, C)
  blur?: number; // background blur: 0 = none (maps, wide views, prop close-ups), 1 = the old light blur, 3 = soft. Default 3 when people are in the shot
  sharp?: [number, number]; // metres in front of / behind the look-at point that stay sharp, default [1.1, 1.2]
  noNum?: (t: number) => boolean; // world.num is out of sight then
  keep?: (t: number) => { at: V3; r: number }[]; // more things callouts must not cover
  subject?: { id: string; from?: number; to?: number }[]; // faces that must stay whole inside the frame
};
/** another angle on the same acting; give only what differs */
export type Alt = { set?: SetName; setAt?: (t: number) => SetName; cam: (t: number) => Cam; state?: (t: number) => State; callouts?: Callout[]; subject?: Shot["subject"] };
