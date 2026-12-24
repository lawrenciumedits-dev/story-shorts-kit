export type V3 = [number, number, number];
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
/** degrees everywhere. arm/leg = [forward, outward, bend] : forward swings to the front, bend folds the elbow or knee */
export type Limb = [number, number, number];
export type Eyes = "open" | "happy" | "sad" | "angry" | "wide" | "shut" | "flat" | "cry" | "shock";
export type Pose = {
  armL?: Limb; armR?: Limb; legL?: Limb; legR?: Limb;
  lean?: number; side?: number; twist?: number;                  // body: forward, sideways, turn
  nod?: number; look?: number; tilt?: number;                    // head: down, turn (+ = his left), sideways
  eyes?: Eyes; mouth?: "smile" | "flat" | "sad" | "open" | "teeth"; talk?: number; // talk 0..1 opens the mouth
  hip?: number;                                                  // hip height in metres; left out = feet stand on the ground by themselves
};
/** one person on screen. face: 0 = looks at the camera side (+z), 90 = to the right, 180 = away, -90 = to the left */
export type Actor = { id: string; kind: string; pose: Pose; x: number; z: number; y?: number; face?: number; s?: number; pitch?: number; hold?: string; holdL?: string; hat?: string };
export type Prop = { id: string; kind: string; x: number; z: number; y?: number; face?: number; s?: number; pitch?: number; roll?: number };
/** name tag above a person (at = actor id) or above a point */
export type Tag = { text: string; at: string | V3; t0: number; t1?: number };
export type Time = "day" | "sunset" | "night";
export type State = { actors: Actor[]; props?: Prop[] };
export type Shot = { id: string; place: string; time: Time; cam: (t: number) => Cam; state: (t: number) => State; tags: Tag[]; still: number };
