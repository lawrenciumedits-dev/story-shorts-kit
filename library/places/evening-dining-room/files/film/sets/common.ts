import * as THREE from "three";
import { RealScene } from "../../../../../real/pipeline";
import { Actor } from "../../../../actor";
import { ActorState, World } from "../../../../types";
export type Set3 = {
  real: RealScene & { focus?: { near: number; far: number } };
  apply: (w: World, T: number) => void;
  actors: Map<string, Actor>; shade: (list: { a: ActorState; actor: Actor }[]) => void;
};
export const basic = (c: string, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), toneMapped: false });
export const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
export const group = (p: THREE.Object3D, x = 0, y = 0, z = 0, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); return g; };
export const lightsOf = (scene: THREE.Scene) => { const l: { o: THREE.Light; i: number }[] = []; scene.traverse((o) => { if ((o as THREE.Light).isLight) l.push({ o: o as THREE.Light, i: (o as THREE.Light).intensity }); }); return l; };
