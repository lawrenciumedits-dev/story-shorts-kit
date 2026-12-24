import * as THREE from "three";
import { Actor, ShadowRig } from "../../../../actor";
import { Look } from "../night";
import { Lit, World } from "../../../../types";
export type Set3 = {
  scene: THREE.Scene; look: Look;
  apply: (w: World, T: number) => void;
  lit: Lit; shadow: ShadowRig;
  room: [number, number, number, number, number, number];
  actors: Map<string, Actor>;
  soften?: (cam: THREE.Vector3, bodies: THREE.Vector3[]) => void;
};
