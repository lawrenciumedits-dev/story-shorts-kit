import * as THREE from "three";
import { box, pbr, put } from "../../../../../real/scene";
import { canvasTex } from "./common";
const room = () => canvasTex(512, 384, (g) => {
  const bg = g.createRadialGradient(350, 250, 10, 280, 210, 380); bg.addColorStop(0, "#ffd87e"); bg.addColorStop(0.45, "#ffae45"); bg.addColorStop(1, "#d9761f");
  g.fillStyle = bg; g.fillRect(0, 0, 512, 384);
  g.fillStyle = "#b8681f"; g.fillRect(150, 70, 74, 92); g.fillStyle = "#e79a3c"; g.fillRect(160, 80, 54, 72);
  g.fillStyle = "#6e3512"; g.fillRect(268, 352, 168, 32); g.fillRect(344, 286, 13, 62); g.beginPath(); g.ellipse(350, 350, 34, 11, 0, 0, 7); g.fill();
  g.shadowColor = "#fff6cc"; g.shadowBlur = 40; g.fillStyle = "#ffe08a"; g.strokeStyle = "#8a3f10"; g.lineWidth = 9;
  g.beginPath(); g.moveTo(320, 216); g.lineTo(380, 216); g.lineTo(414, 290); g.lineTo(286, 290); g.closePath(); g.fill(); g.shadowBlur = 0; g.stroke();
  for (const side of [-1, 1]) {
    g.save(); g.translate(256, 0); g.scale(side, 1);
    const cl = g.createLinearGradient(130, 0, 262, 0);
    ["#d4532a", "#8a2414", "#c2431f", "#761c10", "#b0381c", "#6a170d"].forEach((c, i) => cl.addColorStop(i / 5, c));
    g.fillStyle = cl; g.beginPath(); g.moveTo(262, 0); g.lineTo(96, 0); g.bezierCurveTo(128, 90, 160, 170, 208, 232); g.bezierCurveTo(186, 280, 168, 340, 160, 384); g.lineTo(262, 384); g.closePath(); g.fill();
    g.fillStyle = "#f0b040"; g.fillRect(196, 224, 66, 13);
    g.restore();
  }
  g.fillStyle = "#8a2414"; g.fillRect(0, 0, 512, 24); for (let x = 16; x < 512; x += 48) { g.beginPath(); g.arc(x, 24, 24, 0, Math.PI); g.fill(); }
});
export const flatWindow = (wall: THREE.Object3D, scene: THREE.Scene, wu: number, wy: number) => {
  box(wall, pbr("#1a2438", null, { roughness: 0.08, metalness: 0.6, envMapIntensity: 1.6 }), 0.62, 0.46, 0.03, [wu, wy, 0.06]);
  const paneM = new THREE.MeshBasicMaterial({ map: room(), toneMapped: false, transparent: true });
  const pane = put(wall, new THREE.PlaneGeometry(0.62, 0.46), paneM, [wu, wy, 0.077], { cast: false });
  const trim = pbr("#dccbae", null);
  for (const [w, h, x, y] of [[0.74, 0.06, wu, wy + 0.26], [0.78, 0.07, wu, wy - 0.26], [0.06, 0.52, wu - 0.33, wy], [0.06, 0.52, wu + 0.33, wy], [0.03, 0.46, wu, wy], [0.62, 0.03, wu, wy]] as const) box(wall, trim, w, h, 0.09, [x, y, 0.08]);
  const lamp = new THREE.PointLight("#ffb648", 0, 3, 2); lamp.position.set(wu, wy, 0.45); wall.add(lamp);
  const low = new THREE.PointLight("#ffa040", 0, 5.5, 1.6); low.position.set(wu, 1.9, 1.15); wall.add(low);
  const gc = document.createElement("canvas"); gc.width = gc.height = 256; const gx = gc.getContext("2d")!, gr = gx.createRadialGradient(128, 128, 0, 128, 128, 128);
  for (let i = 0; i <= 12; i++) { const d = i / 12; gr.addColorStop(d, `rgba(255,${Math.round(190 - 70 * d)},${Math.round(90 - 60 * d)},${(Math.pow(1 - d, 2.4)).toFixed(3)})`); }
  gx.fillStyle = gr; gx.fillRect(0, 0, 256, 256); const tex = new THREE.CanvasTexture(gc); tex.colorSpace = THREE.SRGBColorSpace;
  const glowM = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, fog: false });
  const glow = new THREE.Sprite(glowM); glow.position.set(wu, wy, 0.2); glow.scale.set(2.9, 2.7, 1); wall.add(glow);
  let strength = 0;
  const eye = new THREE.Vector3(), mid = new THREE.Vector3();
  glow.onBeforeRender = (_r, _s, cam) => { const k = Math.min(1, Math.max(0.12, (eye.setFromMatrixPosition(cam.matrixWorld).distanceTo(mid.setFromMatrixPosition(glow.matrixWorld)) - 1.2) / 7)); glowM.opacity = strength * k; glow.scale.set(2.3 * (0.8 + 0.7 * k), 2.1 * (0.8 + 0.7 * k), 1); glow.updateMatrixWorld(); };
  const spillM = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  const spill = put(scene, new THREE.PlaneGeometry(3.4, 3.0).rotateX(-Math.PI / 2), spillM, [0.0, 0.05, -0.55], { cast: false });
  return {
    lights: [lamp, low] as THREE.Object3D[],
    set: (flat: number | undefined, night: number) => {
      const f = flat ?? 0.09, lit = Math.min(1, f / 2);
      pane.visible = f > 0; paneM.opacity = Math.min(1, f * 12); paneM.color.setScalar(f * (1.25 - 0.65 * night));
      lamp.intensity = f * (1.3 + 1.2 * night); lamp.distance = 3 + 2 * night; low.intensity = night * f * 2.2;
      strength = 0.6 * night * lit; glow.visible = strength > 0.001;
      spill.visible = strength > 0.001; spillM.opacity = 0.3 * night * lit;
    },
  };
};
