// The cartoon mood of this video. Pick ONE: "bold" (funny, fast, daytime), "night" (secrets, crime, mystery), "warm" (gentle, sad, endings).
// A place reads MOODS[MOOD] for its sky, lights and picture look. Change only the line below.
import { BOLD, NIGHT, WARM, Look } from "./night";
import { Lit, V3 } from "./types";
export type Mood = "bold" | "night" | "warm";
export const MOOD: Mood = "bold";

type Light = { look: Look; hard: boolean; sky: string; sun: { from: V3; color: string; k: number }; hemi: [string, string, number]; lit: Lit; shade: string };
export const MOODS: Record<Mood, Light> = {
  bold: { look: BOLD, hard: true, sky: "#8fcdfb", sun: { from: [-4.2, 4.4, 2.3], color: "#fff1d4", k: 0.78 }, hemi: ["#a9c4ff", "#c9a0b0", 0.56], lit: { from: -1, key: "#fffaf0", shade: "#a9a4e0", rim: "rgba(255,214,130,0.95)" }, shade: "#2a1850" },
  night: { look: NIGHT, hard: true, sky: "#1c1a66", sun: { from: [-4.6, 4.0, 2.4], color: "#b8c8ff", k: 0.62 }, hemi: ["#5a58c8", "#40306a", 0.55], lit: { from: -1, key: "#dfe4ff", shade: "#6a5ad0", rim: "rgba(150,190,255,0.95)" }, shade: "#0d0636" },
  warm: { look: WARM, hard: false, sky: "#f3b596", sun: { from: [-5.4, 2.5, 2.4], color: "#ffb45e", k: 1.08 }, hemi: ["#8f8ee8", "#b8809a", 0.5], lit: { from: -1, key: "#fff0d2", shade: "#b488a8", rim: "rgba(255,190,96,0.95)" }, shade: "#3c1830" },
};
