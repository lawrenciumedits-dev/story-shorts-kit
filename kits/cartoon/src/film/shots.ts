// All shots in order. A shot that is not written yet is simply missing here.
// shots/frames.ts = the still board (options A, B, C: approve these first). shots/acted.ts = the moving film (option F).
import { Shot } from "./types";
import { TIMES } from "./timing";
import { STILLS } from "./shots/frames";
import { ACTED } from "./shots/acted";
export const SHOTS: Shot[] = STILLS;
export type Opt = "A" | "B" | "C" | "F";
const alts = new Map<string, Shot>();
const withOpt = (s: Shot, want: Opt): Shot => { if (want === "A" || want === "F" || !s.alt?.[want]) return s; const k = s.id + want; let v = alts.get(k); if (!v) alts.set(k, (v = { ...s, callouts: s.callouts?.map((c) => ({ ...c })), ...s.alt[want], alt: undefined })); return v; };
export const shotAt = (g: number, o: Opt = "A") => { const s = TIMES.find((x) => g < x.to) ?? TIMES[TIMES.length - 1], shot = (o === "F" ? ACTED : SHOTS).find((x) => x.id === s.id); if (!shot) throw new Error("no shot " + s.id); return { shot: withOpt(shot, o), f: g - s.from }; };
