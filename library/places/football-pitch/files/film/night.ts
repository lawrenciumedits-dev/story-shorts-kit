import { InkOptions } from "../../../../toon/engine/ink";
export type N3 = [number, number, number];
export type Look = { ink: InkOptions; bloom: [number, number]; cInf: number; fog?: [string, number, number];
  grade: { contrast: number; sat: number; vig: number; shadow: N3; light: N3; vigTint: N3 } };
export const WARM: Look = {
  cInf: 9, fog: ["#f3b596", 14, 110], ink: { color: "#4a2418", widthNear: 3.5, widthFar: 1.7, depthLo: 0.006, depthHi: 0.012, distNear: 5, distFar: 40, strength: 0.95 }, bloom: [0.4, 0.85],
  grade: { contrast: 1.03, sat: 1.04, vig: 0.7, shadow: [0.005, -0.008, 0.035], light: [0.025, 0.004, -0.028], vigTint: [0.72, 0.6, 0.74] },
};
