// Night glow picture chain on a bare WebGLRenderer (the style lab ran it inside react-three-fiber):
// world + character cards (MSAA 4) -> ink lines -> light depth blur -> bloom -> grade.
import * as THREE from "three";
import { BlendFunction, BloomEffect, Effect, EffectComposer, EffectPass, RenderPass } from "postprocessing";
import { InkPass, NOINK, noInkFallback, InkOptions } from "../toon/engine/ink";
import { LensBlur } from "../toon/engine/lensblur";

export type N3 = [number, number, number];
export type Look = { ink: InkOptions; bloom: [number, number]; cInf: number; fog?: [string, number, number];
  grade: { contrast: number; sat: number; vig: number; shadow: N3; light: N3; vigTint: N3 } };
export { NOINK };
export const NIGHT: Look = {
  cInf: 6, ink: { color: "#3d2a78", widthNear: 3.7, widthFar: 2.6, depthLo: 0.006, depthHi: 0.012, distNear: 4, distFar: 8 }, bloom: [0.55, 0.82],
  grade: { contrast: 1.06, sat: 1.12, vig: 0.75, shadow: [-0.01, -0.012, 0.05], light: [0.015, 0.0, -0.02], vigTint: [0.45, 0.4, 0.85] },
};
export const WARM: Look = {
  cInf: 9, fog: ["#f3b596", 14, 110], ink: { color: "#4a2418", widthNear: 3.5, widthFar: 1.7, depthLo: 0.006, depthHi: 0.012, distNear: 5, distFar: 40, strength: 0.95 }, bloom: [0.4, 0.85],
  grade: { contrast: 1.03, sat: 1.04, vig: 0.7, shadow: [0.005, -0.008, 0.035], light: [0.025, 0.004, -0.028], vigTint: [0.72, 0.6, 0.74] },
};
export const BOLD: Look = {
  cInf: 6, fog: ["#bfe4ff", 18, 90], ink: { color: "#0b0712", widthNear: 3.8, widthFar: 2.0, depthLo: 0.006, depthHi: 0.012, distNear: 5, distFar: 40 }, bloom: [0.15, 0.98],
  grade: { contrast: 1.07, sat: 1.12, vig: 0.5, shadow: [-0.01, -0.005, 0.02], light: [0.01, 0.005, -0.01], vigTint: [0.72, 0.72, 0.86] },
};
const FRAG = `
uniform float contrast; uniform float sat; uniform float vig; uniform vec3 shadowTint; uniform vec3 lightTint; uniform vec3 vigTint;
void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  vec3 c = pow(max(inputColor.rgb, 0.0), vec3(1.0 / 2.2));
  float y = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(y), c, sat);
  c = (c - 0.5) * contrast + 0.5;
  float keep = smoothstep(0.04, 0.2, y);
  c += shadowTint * (1.0 - smoothstep(0.1, 0.55, y)) * keep + lightTint * smoothstep(0.45, 0.95, y);
  float v = smoothstep(0.42, 1.0, length((uv - vec2(0.5, 0.52)) * vec2(1.05, 1.0)));
  c *= mix(vec3(1.0), vigTint, v * vig);
  outputColor = vec4(pow(clamp(c, 0.0, 1.0), vec3(2.2)), inputColor.a);
}`;
class Grade extends Effect {
  constructor(o: Look["grade"]) {
    const v = (a: N3) => new THREE.Uniform(new THREE.Vector3(...a));
    super("Grade", FRAG, { uniforms: new Map<string, THREE.Uniform>([["contrast", new THREE.Uniform(o.contrast)], ["sat", new THREE.Uniform(o.sat)], ["vig", new THREE.Uniform(o.vig)],
      ["shadowTint", v(o.shadow)], ["lightTint", v(o.light)], ["vigTint", v(o.vigTint)]]) });
  }
}
/** one chain per place; the camera object is shared by the whole film */
export class NightPipe {
  private comp: EffectComposer; private lens = new LensBlur({ maxCoC: 12, nearScale: 0.8 });
  constructor(private gl: THREE.WebGLRenderer, public scene: THREE.Scene, private cam: THREE.PerspectiveCamera, public look: Look, w: number, h: number) {
    gl.toneMapping = THREE.NoToneMapping; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap; gl.shadowMap.autoUpdate = false; gl.localClippingEnabled = true;
    noInkFallback(scene);
    scene.fog = look.fog ? new THREE.Fog(look.fog[0], look.fog[1], look.fog[2]) : null;
    this.comp = new EffectComposer(gl, { multisampling: 4, frameBufferType: THREE.HalfFloatType });
    this.comp.addPass(new RenderPass(scene, cam)); this.comp.addPass(new InkPass(scene, cam, look.ink));
    this.comp.addPass(new EffectPass(cam, this.lens.pre)); this.comp.addPass(new EffectPass(cam, this.lens.main));
    this.comp.addPass(new EffectPass(cam, new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: look.bloom[0], luminanceThreshold: look.bloom[1], luminanceSmoothing: 0.15, mipmapBlur: true, levels: 6, radius: 0.72 })));
    this.comp.addPass(new EffectPass(cam, new Grade(look.grade)));
    this.comp.setSize(w, h, false);
  }
  /** near, far = the sharp range, metres from the camera */
  render(near: number, far: number, cInf = this.look.cInf) {
    this.cam.layers.set(0); this.cam.layers.enable(NOINK);
    this.lens.near = near; this.lens.focus = far; this.lens.cInf = cInf;
    this.gl.shadowMap.needsUpdate = true;
    this.comp.render(1 / 30);
  }
}
