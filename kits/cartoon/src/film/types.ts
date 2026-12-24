import { Pose } from "./cast";
export type V3 = [number, number, number];
/** light on a character card. from -1 = the light stands left on screen, 1 = right. key colours the lit side, shade the other, rim is the thin line inside the outline */
export type Lit = { from: number; key: string; shade: string; rim: string; tint?: string };
/** veil = the character seen as a dark shape in the fog: k 0..1 how much of it is one flat colour, blur in drawing units, fade 0..1 = how see-through the head end is */
export type Veil = { col: string; k: number; blur?: number; fade?: number };
export type ActorState = { id: string; pose: Pose; x: number; y?: number; z: number; s?: number; yaw?: number; rz?: number; pitch?: number; bill?: number; noFace?: boolean; lo?: number; lit?: Lit; bright?: number; order?: number; shadow?: number; veil?: Veil };
// every place and what can move in it. A place reads only its own part.
export type World = {
  // ======== ADD A PLACE: one line here, key = its set name (nothing moves: name?: {};) and one line in Film.tsx ========
  sample?: { door?: number; lamp?: number }; // door 0..1 open, lamp 0..1 the window light
  // ================================================================================================================
};
export type SetName = keyof World; // follows World by itself
/** \n in text = new line. at = an actor id, a world point, or a point on an actor's drawing. t0 / t1 = seconds in the shot */
export type Callout = { text: string; at: string | V3 | { id: string; p: [number, number] }; up?: number; tail?: number; ang?: number; bend?: 1 | -1; t0: number; t1?: number; r?: number; arrow?: boolean; cont?: boolean };
export type State = { actors: ActorState[]; world: World; flash?: number };
export type Cam = { pos: V3; look: V3; roll: number; fov: number };
export type Shot = {
  id: string; set: SetName; cam: (t: number) => Cam; tilt?: (t: number) => number; state: (t: number) => State; callouts?: Callout[];
  keep?: (t: number) => { at: V3; r: number }[]; // more things callouts must not cover
  subject?: { id: string; from?: number; to?: number }[]; // faces that must stay whole inside the frame
  at?: number; // the moment shown as the still on the board, seconds
  move?: string; // one plain line for the person approving: how the camera and the people move
  alt?: Partial<Record<"B" | "C", Partial<Shot>>>; // other choices for the frame board; A = the shot itself
  blur?: number; // background blur: 0 = none (maps, wide views, prop close-ups), 6 = almost none, 26-40 = soft. Default 28 when people are in the shot
  sharp?: [number, number]; // metres in front of / behind the look-at point that stay sharp
};
