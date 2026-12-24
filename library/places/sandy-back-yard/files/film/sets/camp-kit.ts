import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { toon, flat, canvasTex } from "../../../../../toon/kit";
import { NOINK } from "../night";
export type Kind = "day" | "night";
export const PAL = {
  day: {
    night: false,
    grass: "#6fc436", blade: ["#4da428", "#8ad846", "#5fb52f", "#a3dc4e"], tuft: ["#4fae2c", "#76cc3a", "#3f9a2c", "#98d646"],
    road: "#e6bb7a", rut: "#bd8a52", stone: ["#f2dcae", "#c69a68", "#d8b184"],
    hedge: ["#2f8f34", "#45ac38", "#237a35"], leaf: ["#3fae3b", "#62c641", "#2f9438"], trunk: "#8a5636",
    walls: ["#fff0c8", "#ffd878", "#ffb892", "#e9e2d4", "#cfe0ff"], roofs: ["#e2523a", "#c93f30", "#ef6a3c"], trim: "#fff8e8", shutter: ["#1565d8", "#2f9a58", "#e8412f"], door: "#7a4a34",
    pane: "#1c7ad8", hills: ["#63b93c", "#8ccc44", "#4ba23a", "#e8c24a", "#77c040"], farHill: ["#5aa9a0", "#4c97ac"],
    canvas: "#9aa04a", canvasDark: "#6f7a34", canvasIn: "#3c3a20", wood: "#c98a48", woodDark: "#8e5a2c", metal: "#3d3a52", can: "#5f8a34",
    sky: ["#a8e2ff", "#2ea4f4", "#0a62cf"], cloud: ["#ffffff", "#c4e2fb", "#3a6ea8"], red: "#e8412f", white: "#fff8ee",
  },
  night: {
    night: true,
    grass: "#45987a", blade: ["#2e6e6c", "#5cb486", "#3a8272", "#68bc92"], tuft: ["#327c6c", "#4ca27a", "#28686a", "#5cae82"],
    road: "#c9a084", rut: "#8e6a68", stone: ["#d8bca0", "#9a7a78", "#b8968a"],
    hedge: ["#2a7a62", "#36906a", "#20645c"], leaf: ["#2f8a66", "#429e6c", "#256e62"], trunk: "#7a4a50",
    walls: ["#c8b8e8", "#d8a8c0", "#a8b0e8", "#c0a8d8", "#98b8e0"], roofs: ["#c84058", "#a83458", "#d85050"], trim: "#d8d0ff", shutter: ["#3c58c0", "#2a8090", "#b03860"], door: "#5a2c58",
    pane: "#ffc860", hills: ["#2c5c86", "#356a8c", "#27507e", "#4a4c8c", "#2f648a"], farHill: ["#2c348c", "#242a78"],
    canvas: "#c8a868", canvasDark: "#8a7450", canvasIn: "#ffd078", wood: "#b87850", woodDark: "#74486a", metal: "#2a2458", can: "#5c8a50",
    sky: ["#7a58c8", "#33249a", "#110c56"], cloud: ["#6a58c0", "#4c3ca0", "#a890f0"], red: "#e84058", white: "#e8e0ff",
  },
} as const;
export type Pal = (typeof PAL)[Kind];
export const noink = <T extends THREE.Object3D>(o: T) => { o.traverse((x) => x.layers.set(NOINK)); return o; };
export const group = (p: THREE.Object3D, x = 0, y = 0, z = 0, yaw = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = yaw; p.add(g); return g; };
export const mats = () => {
  const c = new Map<string, THREE.Material>();
  const get = <T extends THREE.Material>(k: string, make: () => T) => { let m = c.get(k) as T | undefined; if (!m) c.set(k, (m = make())); return m; };
  return {
    t: (col: string, em?: string) => get("t" + col + em, () => toon(col, null, em ? { emissive: new THREE.Color(em) } : {})),
    f: (col: string) => get("f" + col, () => flat(col)),
  };
};
export type Mats = ReturnType<typeof mats>;
export const bake = (g: THREE.Group) => {
  g.updateMatrixWorld(true);
  const inv = g.matrixWorld.clone().invert(), bins = new Map<string, { m: THREE.Material; cast: boolean; recv: boolean; layer: number; geos: THREE.BufferGeometry[] }>(), done: THREE.Mesh[] = [];
  g.traverse((o) => {
    const me = o as THREE.Mesh;
    if (!me.isMesh || (me as unknown as THREE.InstancedMesh).isInstancedMesh) return;
    const m = me.material as THREE.Material;
    if (m.transparent) return;
    const k = [m.uuid, me.castShadow, me.receiveShadow, me.layers.mask].join();
    let b = bins.get(k); if (!b) bins.set(k, (b = { m, cast: me.castShadow, recv: me.receiveShadow, layer: me.layers.mask, geos: [] }));
    let geo = me.geometry.index ? me.geometry.toNonIndexed() : me.geometry.clone();
    for (const n of Object.keys(geo.attributes)) if (n !== "position" && n !== "normal" && n !== "uv") geo.deleteAttribute(n);
    geo.clearGroups(); geo.applyMatrix4(inv.clone().multiply(me.matrixWorld)); b.geos.push(geo); done.push(me);
  });
  done.forEach((m) => m.removeFromParent());
  bins.forEach((b) => {
    const me = new THREE.Mesh(mergeGeometries(b.geos, false), b.m); me.castShadow = b.cast; me.receiveShadow = b.recv; me.layers.mask = b.layer; g.add(me);
    b.geos.forEach((x) => x.dispose());
  });
  return g;
};
export const haloTex = (rgb: string, a: number) => canvasTex(256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  for (let i = 0; i <= 10; i++) { const t = i / 10; gr.addColorStop(t, `rgba(${rgb},${a * Math.pow(1 - t, 2.4)})`); }
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
