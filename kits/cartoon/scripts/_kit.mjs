// What only the cartoon kit knows: its shot choices (A/B/C = stills, F = the moving film).
import { importTs, projectOf } from "../../../tools/lib.mjs";

export const root = projectOf(import.meta.url);
export const moments = async () => {
  const { SHOTS } = await importTs(root, 'export { SHOTS } from "./src/film/shots";', "moments");
  return SHOTS.flatMap((s) => [["A", s], ...Object.entries(s.alt ?? {})].map(([opt, v]) => ({ id: s.id, opt, at: +(v.at ?? s.at).toFixed(2) })));
};
export const props = (list) => ({ opts: list.map((m) => m.opt) });
export const filmProps = { opts: ["F"] };
