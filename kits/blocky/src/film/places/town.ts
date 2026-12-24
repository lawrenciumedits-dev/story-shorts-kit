// The town. The street runs along z, houses on both sides, the town hall with its clock closes the far end (z = -46).
// Good spots: middle of the street x -2.5..2.5, left pavement x -4.7, right pavement x 4.7, square in front of the hall z -34..-26.
import { add, bench, board, bush, cloud, group, house, lamp, newPlace, Place, tree, wall, HouseOpts } from "./kit";
import { box } from "../people";
import { Time } from "../types";
export const ROW: { left: HouseOpts[]; right: HouseOpts[] } = {
  left: [{ wall: "#f4c95d", roof: "#c4513f" }, { wall: "#f3ead7", roof: "#3d7f86", shop: "BAKERY", awning: "#e2683d", h: 5.4, flat: true }, { wall: "#7fc4b8", roof: "#7a4a63", door: "#f2efe6" }, { wall: "#ef8f74", roof: "#5b5f8c" }, { wall: "#b9d58a", roof: "#b4584a" }, { wall: "#f4c95d", roof: "#3d7f86" }],
  right: [{ wall: "#8fb7e8", roof: "#4d5688", door: "#ffd23c" }, { wall: "#f2a7b0", roof: "#8c4a57" }, { wall: "#f0e3c4", roof: "#4a8a5c", shop: "CORNER SHOP", awning: "#3f9a6b", h: 5.4, flat: true }, { wall: "#c3a6df", roof: "#5b4a8c" }, { wall: "#f3ead7", roof: "#c4513f" }, { wall: "#8fd0c0", roof: "#7a4a63" }],
};
export const town = (time: Time): Place => {
  const p = newPlace(time), night = time === "night", lit = time !== "day", N = 6, top = night ? "#4a8a52" : "#7ccb5c";
  p.ground = (x) => (Math.abs(x) > 3.5 ? 0.14 : 0);
  const slab = (w: number, d: number, c: string, x: number, z: number, y: number, h = 1) => { const m = box(w, h, d, c, x, y - h / 2, z, 0); m.castShadow = false; p.scene.add(m); };
  slab(7, 130, "#6d7384", 0, -20, 0); for (const s of [-1, 1]) { slab(0.22, 130, "#efe9dc", s * 3.61, -20, 0.17); slab(2.5, 130, "#d9cdb6", s * 4.97, -20, 0.14); slab(80, 130, top, s * 46.22, -20, 0.1); }
  for (let z = 24; z > -34; z -= 4) slab(0.2, 1.8, "#f6efdc", 0, z, 0.02, 0.02); for (let z = 40; z > -80; z -= 2.5) for (const s of [-1, 1]) slab(2.46, 0.05, "#bfb29a", s * 4.97, z, 0.15, 0.02);
  for (let i = 0; i < N; i++) for (const s of [-1, 1]) { const o = { ...(s < 0 ? ROW.left : ROW.right)[i], lit }, z = 11 - i * 8.2, d = o.d ?? 5; add(p, house(o), s * (6.9 + d / 2), z, s < 0 ? 90 : -90, 0.1); wall(p, [Math.min(s * 6.9, s * (6.9 + d)), 0, z - 2.6], [Math.max(s * 6.9, s * (6.9 + d)), 7, z + 2.6]); const c = ["#58b34a", "#79bf4e", "#3f9f5d"][(i + (s > 0 ? 1 : 0)) % 3]; add(p, tree(c, 0.95 + ((i * 7) % 3) * 0.12), s * 8.4, z - 4.1, i * 40, 0.1); if (i % 2 === (s > 0 ? 1 : 0)) add(p, lamp(lit), s * 3.95, z - 3.6, 0, 0.14); else add(p, bush(), s * 7.3, z + 3.5, 30, 0.1); if (i % 3 === 1) add(p, bench(), s * 5.7, z - 3.1, s < 0 ? 90 : -90, 0.14); }
  for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1; add(p, tree(["#4ea04a", "#6db651", "#3a8f57"][i % 3], 1.3 + ((i * 5) % 4) * 0.2), s * (17 + ((i * 11) % 16)), 14 - i * 3, i * 31, 0.1); }
  // the hall
  const hall = group(box(15, 7, 7, "#f5ecd8", 0, 3.5, 0, 0.06), box(15.6, 0.5, 7.6, "#c4513f", 0, 7.25, 0, 0.05), box(4.4, 6.2, 4.4, "#f5ecd8", 0, 10.4, 0.4, 0.06), box(5, 0.5, 5, "#c4513f", 0, 13.7, 0.4, 0.05), box(3.2, 1.3, 3.2, "#c4513f", 0, 14.5, 0.4, 0.08), box(2.9, 2.9, 0.2, "#fffaf0", 0, 11.6, 2.62, 0.1), box(0.16, 1.05, 0.08, "#2b2230", 0, 12.05, 2.78, 0.02), box(0.8, 0.16, 0.08, "#2b2230", 0.34, 11.6, 2.78, 0.02), box(2.5, 3.6, 0.3, "#8a4a35", 0, 1.9, 3.55, 0.03), box(6.5, 0.25, 2.2, "#cfc6b8", 0, 0.12, 4.6, 0.03));
  for (const x of [-5.4, -3.1, 3.1, 5.4]) hall.add(box(1.1, 2.4, 0.2, lit ? "#ffd873" : "#8fd0ee", x, 4.1, 3.52, 0.02, lit ? 0.9 : 0)); for (const x of [-2.2, 2.2]) hall.add(box(0.5, 5.2, 0.5, "#fffaf0", x, 2.8, 4.7, 0.06)); hall.add(box(5.6, 0.7, 1.7, "#fffaf0", 0, 5.6, 4.4, 0.04)); const b = board("TOWN HALL", 4.6, 0.6); b.position.set(0, 5.6, 5.3); hall.add(b); add(p, hall, 0, -46, 0, 0); wall(p, [-7.6, 0, -50], [7.6, 15, -42]);
  for (let i = 0; i < 9; i++) add(p, box(26, 9 + ((i * 5) % 4) * 3, 14, night ? "#33507a" : i % 2 ? "#86c47a" : "#74b777", 0, 0, 0, 0.6), -100 + i * 25, -84 - (i % 2) * 12, i * 9, 2);
  if (!night) for (let i = 0; i < 7; i++) add(p, cloud(1.5 + (i % 3) * 0.6), -66 + i * 22, -90, 0, 32 + ((i * 7) % 3) * 9);
  else { add(p, box(9, 9, 2, "#fff6d0", 0, 0, 0, 1.6, 1.6), 24, -120, 0, 58); for (let i = 0; i < 70; i++) add(p, box(0.45, 0.45, 0.2, "#ffffff", 0, 0, 0, 0, 1.5), Math.sin(i * 12.9) * 120, -125, 0, 26 + ((i * 37) % 71)); }
  return p;
};
