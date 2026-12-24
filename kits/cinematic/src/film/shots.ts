// All shots in order. cut = "A", "B", "C" (stills to choose from) or "final" (shots/final.ts: the approved frames in motion).
import { Shot } from "./types";
import { TIMES } from "./timing";
import { FINAL } from "./shots/final";
import { FRAMES } from "./shots/frames";
export const SHOTS: Shot[] = FRAMES;
const seen = new Map<string, Shot>();
const choice = (s: Shot, cut: string): Shot => { const k = cut, alt = cut === "final" ? FINAL[s.id] : s.alt?.[k], key = s.id + (alt ? k : "A"); let v = seen.get(key);
  if (!v) seen.set(key, (v = { ...s, ...alt, cut: alt ? k : "A" })); return v; };
export const shotAt = (g: number, cut = "A") => { const s = TIMES.find((x) => g < x.to) ?? TIMES[TIMES.length - 1], shot = SHOTS.find((x) => x.id === s.id); if (!shot) throw new Error("no shot " + s.id); return { shot: choice(shot, cut), f: g - s.from }; };
