// What every place gives the film. A place never knows about cameras, voices or captions.
import * as THREE from "three";
import { Actor, ShadowRig } from "../actor";
import { Look } from "../night";
import { Lit, World } from "../types";
export type Set3 = {
  scene: THREE.Scene; look: Look;
  /** T = seconds from the start of the film; called before every frame, moves lights, screens, lamps */
  apply: (w: World, T: number) => void;
  /** default light on the characters, and the lamp that throws their shadows (may be changed by apply) */
  lit: Lit; shadow: ShadowRig;
  /** free air for the camera: x, y, z min and max */
  room: [number, number, number, number, number, number];
  actors: Map<string, Actor>;
  /** called after the actors stand: thin out mist that would slice through a body */
  soften?: (cam: THREE.Vector3, bodies: THREE.Vector3[]) => void;
};
