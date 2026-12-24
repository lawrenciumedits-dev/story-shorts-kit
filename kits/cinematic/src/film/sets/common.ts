// Shared bits for the three sets.
import * as THREE from "three";
import { G } from "../../cine/figures";
import { RealScene } from "../../real/pipeline";
import { Actor, K } from "../actor";
import { ActorState, V3, World } from "../types";

export type Set3 = {
  real: RealScene & { focus?: { near: number; far: number; back?: number } };
  /** T = seconds from the start of the film: wind, flicker, water */
  apply: (w: World, T: number) => void;
  actors: Map<string, Actor>; shade: (list: { a: ActorState; actor: Actor }[]) => void;
};
export type { G };
export const basic = (c: string, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), toneMapped: false });
export const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
export const group = (p: THREE.Object3D, x = 0, y = 0, z = 0, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); return g; };
/** shadows painted on a top-down map of the ground, 12 x 18 m */
export const groundShadows = (on: boolean, lean: number, fall: number) => {
  const c = document.createElement("canvas"); c.width = 768; c.height = 1152;
  const m = c.getContext("2d")!; m.fillStyle = "#000"; m.fillRect(0, 0, c.width, c.height);
  const tex = new THREE.CanvasTexture(c);
  const viewProj = new THREE.Matrix4().set(1 / 6, 0, 0, 0, 0, 0, -1 / 9, 0, 0, 0, 0, 0, 0, 0, 0, 1);
  const ppm = c.width / 12;
  const draw = (list: { a: ActorState; actor: Actor }[]) => {
    if (!on) return;
    m.setTransform(1, 0, 0, 1, 0, 0); m.filter = "none"; m.globalAlpha = 1; m.fillStyle = "#000"; m.fillRect(0, 0, c.width, c.height);
    for (const { a, actor } of list) {
            const s = K * (a.s ?? 1), ry = actor.card.rotation.y, lift = Math.max(0, (a.y ?? 0.022) - 0.022), res = actor.canvas.width / (actor.box[2] - actor.box[0]);
      const px = (x: number, z: number) => [(x + 6) * ppm, (z + 9) * ppm];
      // canvas pixel (i, j) -> local units -> ground point
      const u0 = actor.box[0], v0 = actor.box[1], du = s * Math.cos(ry), dz = -s * Math.sin(ry);
      const [ox, oy] = px(a.x + u0 * du - (v0 * s - lift) * lean, a.z + u0 * dz + (-v0 * s + lift) * fall);
      m.setTransform((du * ppm) / res, (dz * ppm) / res, (-s * lean * ppm) / res, (-s * fall * ppm) / res, ox, oy);
      m.filter = "brightness(0) invert(1) blur(3px)"; m.globalAlpha = lift > 0.4 ? 0.55 : 0.9;
      m.drawImage(actor.canvas, 0, 0);
      m.setTransform(1, 0, 0, 1, 0, 0); m.filter = "none"; m.globalAlpha = 1 / (1 + lift * 2.5);
      const [fx, fz] = px(a.x, a.z), r = 0.24 * ppm, gr = m.createRadialGradient(0, 0, 0, 0, 0, r);
      gr.addColorStop(0, "#fff"); gr.addColorStop(0.5, "rgba(255,255,255,0.8)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      m.save(); m.translate(fx, fz); m.scale(1.1, 0.5); m.fillStyle = gr; m.fillRect(-r, -r, 2 * r, 2 * r); m.restore();
    }
    tex.needsUpdate = true;
  };
  return { map: tex, viewProj, draw };
};
export const lightsOf = (scene: THREE.Scene) => { const l: { o: THREE.Light; i: number }[] = []; scene.traverse((o) => { if ((o as THREE.Light).isLight) l.push({ o: o as THREE.Light, i: (o as THREE.Light).intensity }); }); return l; };
export const skyTint = (scene: THREE.Scene, v: V3) => scene.traverse((o) => { const u = ((o as THREE.Mesh).material as THREE.ShaderMaterial | undefined)?.uniforms?.uTint; if (u) (u.value as THREE.Vector3).set(...v); });
/** ground shadows, 12 x 18 m map. Like common.groundShadows but the sideways lean keeps the shadow joined at the feet. */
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
      const u0 = actor.box[0], v0 = actor.box[1], q = a.rz ?? 0, cq = Math.cos(q), sq = Math.sin(q), cr = Math.cos(ry), sr = Math.sin(ry);
      // figure units (u, v) -> turned by rz -> ground point, so a flying body throws a lying shadow
      const gx = (u: number, v: number) => { const X = s * (u * cq + v * sq), Y = s * (u * sq - v * cq); return [X * cr + Y * lean, -X * sr + Y * fall]; };
      const o0 = gx(u0, v0), ux = gx(1, 0), uy = gx(0, 1), [ox, oy] = px(a.x + o0[0] + lift * lean, a.z + o0[1] + lift * fall);
      m.setTransform((ux[0] * ppm) / res, (ux[1] * ppm) / res, (uy[0] * ppm) / res, (uy[1] * ppm) / res, ox, oy);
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
