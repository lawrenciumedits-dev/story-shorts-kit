// What only the blocky kit knows: every shot has one start frame (still in story.ts).
import { importTs, projectOf } from "../../../tools/lib.mjs";

export const root = projectOf(import.meta.url);
export const moments = async () => {
  const { SHOTS } = await importTs(root, 'export { SHOTS } from "./src/film/story";', "moments");
  return SHOTS.map((s) => ({ id: s.id, opt: "A", at: +s.still.toFixed(2) }));
};
export const props = () => ({ q: 1.5 });
export const filmProps = { q: 1.5 };
