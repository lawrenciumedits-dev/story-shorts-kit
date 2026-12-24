import { NOINK, InkOptions } from "../../../../toon/engine/ink";
export type N3 = [number, number, number];
export type Look = { ink: InkOptions; bloom: [number, number]; cInf: number; fog?: [string, number, number];
  grade: { contrast: number; sat: number; vig: number; shadow: N3; light: N3; vigTint: N3 } };
export { NOINK };
export const NIGHT: Look = {
  cInf: 6, ink: { color: "#3d2a78", widthNear: 3.7, widthFar: 2.6, depthLo: 0.006, depthHi: 0.012, distNear: 4, distFar: 8 }, bloom: [0.55, 0.82],
  grade: { contrast: 1.06, sat: 1.12, vig: 0.75, shadow: [-0.01, -0.012, 0.05], light: [0.015, 0.0, -0.02], vigTint: [0.45, 0.4, 0.85] },
};
