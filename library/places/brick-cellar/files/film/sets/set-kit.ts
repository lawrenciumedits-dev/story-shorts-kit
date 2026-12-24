import * as THREE from "three";
import { NOINK } from "../../../../../toon/engine/ink";
export const noink = <T extends THREE.Object3D>(o: T) => { o.layers.set(NOINK); return o; };
export const group = (p: THREE.Object3D, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
export const wrapTex = (t: THREE.Texture, x = 1, y = 1) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); return t; };
