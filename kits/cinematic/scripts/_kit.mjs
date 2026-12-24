// What only the cinematic kit knows: its shot choices (A/B/C = stills, shots/final.ts = the moving film).
import { importTs, projectOf } from "../../../tools/lib.mjs";
import { timing } from "../../../tools/render.mjs";

export const root = projectOf(import.meta.url);
export const moments = async () => {
  const { SHOTS } = await importTs(root, 'export { SHOTS } from "./src/film/shots";', "moments");
  const T = timing(root);
  return SHOTS.flatMap((s) => {
    const x = T.shots.find((v) => v.id === s.id);
    if (!x) return [];
    const at = +(((x.to - x.from) * 0.6) / T.fps).toFixed(2); // a moment a bit past the middle
    return ["A", ...Object.keys(s.alt ?? {})].map((opt) => ({ id: s.id, opt, at }));
  });
};
// F = the moving film's version of the shot
export const props = (list) => ({ cuts: list.map((m) => (m.opt === "F" ? "final" : m.opt)) });
export const filmProps = { cut: "final" };
