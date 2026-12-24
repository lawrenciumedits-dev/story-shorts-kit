import * as THREE from "three";
const wob = (t: number) => 0.55 * Math.sin(t * 11.3) * Math.sin(t * 4.1 + 1) + 0.45 * Math.sin(t * 23.7 + 0.6) * Math.sin(t * 6.3);
export const makeWorld = (scene: THREE.Scene, water: THREE.ShaderMaterial | null) => {
  const by: Record<string, THREE.Object3D[]> = {};
  scene.traverse((o) => { if (o.name) (by[o.name] ??= []).push(o); });
  const all = (n: string) => by[n] ?? [];
  const lamp0 = (all("lamp")[0] as THREE.PointLight).intensity, flame0 = ((all("flame")[0] as THREE.Mesh).material as THREE.MeshBasicMaterial).color.clone();
  return (t: number) => {
    const f = 1 + 0.16 * wob(t);
    (all("lamp")[0] as THREE.PointLight).intensity = lamp0 * f;
    ((all("flame")[0] as THREE.Mesh).material as THREE.MeshBasicMaterial).color.copy(flame0).multiplyScalar(f);
    all("halo")[0].scale.setScalar(0.62 * (0.5 + 0.5 * f));
    for (const o of all("sky")) ((o as THREE.Mesh).material as THREE.ShaderMaterial).uniforms.uTime.value = t;
    if (water) water.uniforms.uTime.value = t;
    for (const o of all("smoke")) {
      const { x, y, i } = o.userData, u = (i + t * 0.55) % 8, m = (o as THREE.Sprite).material as THREE.SpriteMaterial;
      o.position.x = x + u * u * 0.035 + u * 0.08 + 0.05 * Math.sin(t * 1.1 + i); o.position.y = y + u * 0.3; o.scale.setScalar(0.4 + u * 0.2);
      m.opacity = (0.95 - u * 0.09) * Math.min(1, u * 2) * Math.min(1, (8 - u) * 1.2);
    }
    for (const o of all("dust")) {
      const { p, a, v, o: op } = o.userData;
      o.position.set(p.x + 0.05 * v * t + 0.03 * Math.sin(t * v + a), p.y + 0.02 * t * v + 0.03 * Math.sin(t * 0.8 * v + a * 2), p.z);
      ((o as THREE.Sprite).material as THREE.SpriteMaterial).opacity = op * (0.65 + 0.35 * Math.sin(t * 2.2 * v + a));
    }
    for (const o of all("cloth")) { o.rotation.x = 0.1 + 0.13 * Math.sin(t * 2.1 + o.userData.i * 1.3); o.rotation.z = 0.02 * Math.sin(t * 1.6 + o.userData.i); }
  };
};
