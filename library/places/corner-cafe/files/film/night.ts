import { NOINK, InkOptions } from "../../../../toon/engine/ink";
export type N3 = [number, number, number];
export type Look = { ink: InkOptions; bloom: [number, number]; cInf: number; fog?: [string, number, number];
  grade: { contrast: number; sat: number; vig: number; shadow: N3; light: N3; vigTint: N3 } };
export { NOINK };
