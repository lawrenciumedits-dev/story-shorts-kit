// Things people wear, hold or that stand around. Add one: a new case that returns a group. Held things: the grip is at 0,0,0; +z is up out of the hand.
import * as THREE from "three";
import { box } from "./people";
import { board } from "./places/kit";
const g = (...o: THREE.Object3D[]) => { const q = new THREE.Group(); q.add(...o); return q; };
export const chair = (c = "#c9793f", d = "#a65f2e") => g(box(0.5, 0.07, 0.48, c, 0, 0.44, 0, 0.025), box(0.5, 0.42, 0.07, c, 0, 0.72, -0.21, 0.025), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => box(0.07, 0.42, 0.07, d, x * 0.2, 0.21, z * 0.19, 0.015)));
const inHand = (o: THREE.Object3D, x: number, y: number, z: number, rx = Math.PI / 2, ry = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, 0); return g(o); };
export const makeThing = (kind: string): THREE.Group => {
  const [k, c] = kind.split(":"); // "chair:#3f7fd0" = a blue one
  switch (k) {
    case "chair": return chair(c, c ? "#4a4a58" : undefined);
    case "chairUp": { const o = chair(c, c ? "#4a4a58" : undefined); return inHand(o, 0, -0.1, 0.02, Math.PI / 2); }     // carried overhead or in front
    case "tophat": return g(box(0.78, 0.06, 0.74, c ?? "#2b2733", 0, 0.03, 0, 0.03), box(0.5, 0.4, 0.48, c ?? "#2b2733", 0, 0.24, 0, 0.05), box(0.52, 0.09, 0.5, "#ffd23c", 0, 0.11, 0, 0.02));
    case "cap": return g(box(0.68, 0.2, 0.64, c ?? "#e2483d", 0, 0.03, -0.01, 0.08), box(0.5, 0.05, 0.3, c ?? "#e2483d", 0, -0.04, 0.4, 0.025));
    case "chef": return g(box(0.66, 0.16, 0.62, "#f5f2ea", 0, 0.05, 0, 0.04), box(0.76, 0.3, 0.72, "#ffffff", 0, 0.25, 0, 0.13));
    case "beanie": return g(box(0.68, 0.24, 0.64, c ?? "#3f7fd0", 0, 0.03, -0.01, 0.1), box(0.71, 0.1, 0.67, "#f3efe4", 0, -0.07, 0, 0.04), box(0.16, 0.15, 0.16, "#f3efe4", 0, 0.2, 0, 0.06));
    case "crown": return g(box(0.62, 0.14, 0.58, "#ffcf33", 0, 0.05, 0, 0.02), ...[-0.24, 0, 0.24].map((x) => box(0.12, 0.17, 0.56, "#ffcf33", x, 0.18, 0, 0.02)));
    case "loaf": return g(box(0.17, 0.58, 0.17, "#d08a3e", 0, 0.05, 0.03, 0.08), ...[-0.1, 0.05, 0.2].map((y) => box(0.14, 0.03, 0.02, "#f2cf8d", 0, y, 0.118, 0.008)));
    case "phone": return g(box(0.15, 0.03, 0.27, "#23222c", 0, 0.07, 0.08, 0.012), box(0.12, 0.012, 0.22, c ?? "#8fd3ff", 0, 0.09, 0.08, 0.004, 0.5));
    case "bag": return g(box(0.46, 0.13, 0.36, c ?? "#7a4a2b", 0, 0, -0.25, 0.03), box(0.16, 0.05, 0.05, "#3a2418", 0, 0, -0.05, 0.015));
    case "sign": { const o = g(box(0.06, 0.95, 0.06, "#a9743f", 0, 0.32, 0, 0.01), box(0.75, 0.5, 0.06, c ?? "#fff6df", 0, 1.0, 0.03, 0.02)); o.userData.upright = true; return o; } // stays upright in any hand
    case "ball": return g(box(0.32, 0.32, 0.32, c ?? "#ff8a3c", 0, 0.16, 0, 0.13));
    case "board": { const text = kind.slice(6).replace(/\|/g, "\n") || "RULE 1"; const b = board(text, 2.2, 1.6); b.position.y = 1.7; return g(b, box(0.1, 1.0, 0.1, "#8a5a34", -0.8, 0.5, 0, 0.01), box(0.1, 1.0, 0.1, "#8a5a34", 0.8, 0.5, 0, 0.01)); } // the town rule on posts: "board:NO SITTING|ON MONDAYS"
    case "crate": return g(box(0.6, 0.6, 0.6, "#c98d4e", 0, 0.3, 0, 0.02), box(0.64, 0.08, 0.64, "#a86f35", 0, 0.08, 0, 0.01), box(0.64, 0.08, 0.64, "#a86f35", 0, 0.52, 0, 0.01));
    case "bird": return g(box(0.17, 0.15, 0.24, c ?? "#9aa3b5", 0, 0.12, 0, 0.05), box(0.13, 0.13, 0.13, c ?? "#8791a6", 0, 0.24, 0.1, 0.04), box(0.05, 0.035, 0.07, "#f2a63a", 0, 0.235, 0.19, 0.01), box(0.012, 0.03, 0.03, "#17141c", 0.068, 0.26, 0.12, 0.004), box(0.012, 0.03, 0.03, "#17141c", -0.068, 0.26, 0.12, 0.004), box(0.03, 0.06, 0.03, "#f2a63a", 0.04, 0.03, 0, 0.008), box(0.03, 0.06, 0.03, "#f2a63a", -0.04, 0.03, 0, 0.008), box(0.11, 0.04, 0.13, "#6d768a", 0, 0.14, -0.16, 0.01));
    case "dog": { const f = c ?? "#c98a4b"; return g(box(0.3, 0.28, 0.6, f, 0, 0.42, 0, 0.08), box(0.32, 0.3, 0.3, f, 0, 0.68, 0.35, 0.08), box(0.18, 0.13, 0.15, "#f3e2c6", 0, 0.62, 0.53, 0.04), box(0.08, 0.06, 0.04, "#1d1822", 0, 0.665, 0.605, 0.015), box(0.045, 0.06, 0.02, "#1d1822", 0.075, 0.745, 0.5, 0.008), box(0.045, 0.06, 0.02, "#1d1822", -0.075, 0.745, 0.5, 0.008), box(0.07, 0.2, 0.14, "#8a5a2c", 0.18, 0.72, 0.33, 0.03), box(0.07, 0.2, 0.14, "#8a5a2c", -0.18, 0.72, 0.33, 0.03), box(0.07, 0.24, 0.07, f, 0, 0.6, -0.32, 0.03), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => box(0.1, 0.3, 0.1, f, x * 0.09, 0.15, z * 0.22, 0.03))); }
  }
  throw new Error(`no thing called "${kind}" in things.ts`);
};
