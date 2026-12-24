import * as THREE from "three";
import { RealScene } from "../../../../../real/pipeline";
import { Actor, K } from "../../../../actor";
import { ActorState, World } from "../../../../types";
export type Set3 = {
  real: RealScene & { focus?: { near: number; far: number } };
  apply: (w: World, T: number) => void;
  actors: Map<string, Actor>; shade: (list: { a: ActorState; actor: Actor }[]) => void;
};
export const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
export const group = (p: THREE.Object3D, x = 0, y = 0, z = 0, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); return g; };
export const roomShadows = (lean: number, fall: number) => {
  const c = document.createElement("canvas"); c.width = 768; c.height = 1152;
  const m = c.getContext("2d")!; m.fillStyle = "#000"; m.fillRect(0, 0, c.width, c.height);
  const map = new THREE.CanvasTexture(c);
  const viewProj = new THREE.Matrix4().set(1 / 6, 0, 0, 0, 0, 0, -1 / 9, 0, 0, 0, 0, 0, 0, 0, 0, 1);
  const ppm = c.width / 12, px = (x: number, z: number) => [(x + 6) * ppm, (z + 9) * ppm];
  const draw: Set3["shade"] = (list: { a: ActorState; actor: Parameters<Set3["shade"]>[0][number]["actor"] }[]) => {
    m.setTransform(1, 0, 0, 1, 0, 0); m.filter = "none"; m.globalAlpha = 1; m.fillStyle = "#000"; m.fillRect(0, 0, c.width, c.height);
    for (const { a, actor } of list) {
      const s = K * (a.s ?? 1), ry = actor.card.rotation.y, lift = Math.max(0, (a.y ?? 0.022) - 0.022), res = actor.canvas.width / (actor.box[2] - actor.box[0]);
      const u0 = actor.box[0], v0 = actor.box[1], du = s * Math.cos(ry), dz = -s * Math.sin(ry);
      const [ox, oy] = px(a.x + u0 * du - (v0 * s - lift) * lean, a.z + u0 * dz + (-v0 * s + lift) * fall);
      m.setTransform((du * ppm) / res, (dz * ppm) / res, (-s * lean * ppm) / res, (-s * fall * ppm) / res, ox, oy);
      m.filter = "brightness(0) invert(1) blur(3px)"; m.globalAlpha = lift > 0.4 ? 0.5 : 0.85;
      m.drawImage(actor.canvas, 0, 0);
      m.setTransform(1, 0, 0, 1, 0, 0); m.filter = "none"; m.globalAlpha = 1 / (1 + lift * 2.5);
      const [fx, fz] = px(a.x, a.z), rr = 0.24 * ppm, gr = m.createRadialGradient(0, 0, 0, 0, 0, rr);
      gr.addColorStop(0, "#fff"); gr.addColorStop(0.5, "rgba(255,255,255,0.8)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      m.save(); m.translate(fx, fz); m.scale(1.1, 0.5); m.fillStyle = gr; m.fillRect(-rr, -rr, 2 * rr, 2 * rr); m.restore();
    }
    map.needsUpdate = true;
  };
  return { map, viewProj, draw };
};
