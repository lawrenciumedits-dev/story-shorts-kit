// A long street. The road runs along z, houses on both sides, trees close the far end.
// Good spots: middle of the road x -2.5..2.5, left pavement x -4.7, right pavement x 4.7, z from 12 to -30. Change the houses in ROW.
import { add, ball, hedge, house, HouseOpts, lantern, leafy, newPlace, Place, trim, wall } from "./kit";
import { rng, solid } from "../tex";
import { Time } from "../types";
export const ROW: { left: HouseOpts[]; right: HouseOpts[] } = {
  left: [{ wall: "brick", door: "#2f5a4a" }, { wall: "tan", shop: "TOY SHOP" }, { wall: "paint", tint: "#e8c56a", roof: "#c98a72", door: "#7a2f28" }, { wall: "brick", roof: "#b7a08a", door: "#d9a93c" }, { wall: "paint", tint: "#8fb9c9", door: "#f0e6d0" }, { wall: "tan", door: "#3a4f7a" }],
  right: [{ wall: "paint", tint: "#d98a72", door: "#2c3f5a" }, { wall: "brick", door: "#e9dfc8" }, { wall: "paint", tint: "#a9c48f", roof: "#c98a72", door: "#6b3a22" }, { wall: "tan", shop: "BOOK SHOP" }, { wall: "brick", door: "#4a7a5c" }, { wall: "paint", tint: "#e9dcc0", door: "#7a2f28" }],
};
export const street = (time: Time): Place => {
  const p = newPlace(time), lit = time !== "day", r = rng(6); p.ground = (x) => (Math.abs(x) > 3.55 ? 0.14 : 0); const flat = (k: string, w: number, d: number, x: number, z: number, y: number) => { const m = solid(k, w, 1, d, x, y - 0.5, z); m.castShadow = false; p.scene.add(m); };
  flat("asphalt", 7.1, 120, 0, -20, 0); for (const s of [-1, 1]) { flat(trim, 0.26, 120, s * 3.67, -20, 0.16); flat("paving", 2.7, 120, s * 5.15, -20, 0.14); flat("grass", 90, 120, s * 51.5, -20, 0.1); } for (let z = 22; z > -60; z -= 4) flat(trim, 0.16, 1.8, 0, z, 0.012);
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const z = 12 - i * 8, o = (s < 0 ? ROW.left : ROW.right)[i]; add(p, house({ ...o, lit, seed: i * 3 + (s > 0 ? 1 : 0) }), s * 7, z, s < 0 ? 90 : -90, 0.1); wall(p, [Math.min(s * 7, s * 13), 0, z - 3.3], [Math.max(s * 7, s * 13), 8, z + 3.3]); add(p, leafy(20 + i * 2 + s, 0.95 + r() * 0.25), s * 8.6, z - 4, i * 50, 0.1); add(p, hedge(3, 70 + i + s), s * 6.9, z - 4, 90, 0.1); if (i % 2 === (s > 0 ? 1 : 0)) add(p, lantern(lit && i < 4), s * 4.05, z - 3.6, 0, 0.14); else add(p, leafy(90 + i, 0.66), s * 4.5, z - 4, i * 30, 0.1); }
  for (let i = 0; i < 34; i++) add(p, ball(4 + r() * 2.5, i), -34 + (i % 17) * 4.3, -50 - Math.floor(i / 17) * 6 - r() * 3, i * 40, 2 + r() * 4);
  return p;
};
