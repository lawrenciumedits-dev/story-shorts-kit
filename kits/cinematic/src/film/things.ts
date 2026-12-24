// Story things a character holds that rig.ts does not draw. x, y = the hand, facing right. Use with pose holdR / holdL.
import { G, disc, solid } from "../cine/figures";
import type { Pose } from "./rig";
export const HOLD: Record<string, (g: G, x: number, y: number, p: Pose) => void> = {
  apple: (g, x, y) => { disc(g, x + 6, y - 34, 30, "#d9342f", 9); solid(g, () => { g.beginPath(); g.ellipse(x + 20, y - 70, 14, 7, -0.6, 0, 6.3); }, "#3f8f62", 6); },
};
