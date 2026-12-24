// The only place that knows time. Everything (cuts, acting, captions, callouts, sound) hangs on words in data/timing.json.
import T from "../../data/timing.json";
import C from "../../data/cues.json";
export type Word = { w: string; a: number; b: number; q?: string };
export type ShotTime = { id: string; from: number; to: number; words: Word[] };
export const FPS = T.fps, FRAMES = T.frames, VOICE = T.voice;
export const TIMES = T.shots as ShotTime[];
const ENV = T.env as number[];
export const shotTime = (id: string) => TIMES.find((s) => s.id === id)!;
export const secOf = (id: string) => (shotTime(id).to - shotTime(id).from) / FPS;
const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9'-]/g, "");
/** start (or end) of a word, in seconds from the start of its shot */
export const word = (id: string, w: string, n = 0, edge: "a" | "b" = "a") => {
  const s = shotTime(id), hits = s.words.filter((x) => norm(x.w) === w.toLowerCase());
  if (!hits[n]) throw new Error(`${id}: no word "${w}" (${n})`);
  return hits[n][edge] - s.from / FPS;
};
type CueDef = { shot: string; word?: string; n?: number; edge?: "a" | "b"; off?: number };
/** a named moment from data/cues.json, in seconds from the start of its shot */
export const cue = (name: string) => { const c = (C as unknown as Record<string, CueDef>)[name]; if (!c) throw new Error(`no cue "${name}" in data/cues.json`); return (c.word ? word(c.shot, c.word, c.n ?? 0, c.edge ?? "a") : 0) + (c.off ?? 0); };
/** how open a mouth is right now: 0 unless this person is speaking a quoted line; follows the loudness of the real voice */
export const talk = (id: string, who: string, t: number) => {
  const s = shotTime(id), g = s.from / FPS + t; let gate = 0;
  for (const x of s.words) if (x.q === who && g >= x.a - 0.03 && g <= x.b + 0.03) gate = 1;
  if (!gate) return 0;
  const f = g * FPS, i = Math.floor(f), at = (k: number) => ENV[Math.max(0, Math.min(ENV.length - 1, k))];
  return Math.max(0.12, (at(i) + at(i + 1)) / 2);
};
export const speaking = (id: string, who: string, t: number) => { const s = shotTime(id), g = s.from / FPS + t; return s.words.some((x) => x.q === who && g >= x.a - 0.12 && g <= x.b + 0.12); };
