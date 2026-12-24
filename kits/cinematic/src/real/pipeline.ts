// Own render chain on a bare WebGLRenderer:
//   mirror pass (puddles) -> HDR world (MSAA + depth) -> occlusion / haze / far blur -> bloom -> filmic grade,
//   then the character cards in their own layer on top, untouched by tone mapping so faces stay clean.
import * as THREE from "three";

export const CARD_LAYER = 1;
const VERT = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";
const quadScene = new THREE.Scene(), quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
quadScene.add(quad);
const pass = (gl: THREE.WebGLRenderer, frag: string, uniforms: Record<string, unknown>, target: THREE.WebGLRenderTarget | null) => {
  let m = mats.get(frag); // one material per shader, kept for the whole film
  if (!m) mats.set(frag, m = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: frag, depthTest: false, depthWrite: false, uniforms: {} }));
  for (const [k, v] of Object.entries(uniforms)) if (m.uniforms[k]) m.uniforms[k].value = v; else m.uniforms[k] = { value: v };
  m.uniformsNeedUpdate = true;
  quad.material = m; gl.setRenderTarget(target); gl.render(quadScene, quadCam);
};
const mats = new Map<string, THREE.ShaderMaterial>(), targets = new Map<string, THREE.WebGLRenderTarget>();
/** a named render target, made once and reused by every frame */
const rt = (name: string, w: number, h: number, o: () => THREE.RenderTargetOptions = () => ({})) => {
  let t = targets.get(name);
  if (!t) targets.set(name, t = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, ...o() }));
  return t;
};
const drawnShadows = new WeakSet<THREE.Scene>();
const depthOnly = new THREE.MeshBasicMaterial({ colorWrite: false });
const seeThrough = new WeakMap<THREE.Scene, THREE.Object3D[]>();

const DEPTH_FN = `uniform sampler2D tDepth; uniform mat4 projInv; uniform mat4 camWorld;
vec3 viewPos(vec2 uv){ float d = texture2D(tDepth, uv).x; vec4 p = projInv * vec4(uv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0); return p.xyz / p.w; }`;

// screen-space ambient occlusion from depth only
const AO = `${DEPTH_FN} uniform mat4 proj; uniform vec2 res; varying vec2 vUv;
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  vec3 p = viewPos(vUv);
  if (-p.z > 14.0) { gl_FragColor = vec4(1.0); return; }
  vec3 dx = viewPos(vUv + vec2(1.0 / res.x, 0.0)) - p, dx2 = p - viewPos(vUv - vec2(1.0 / res.x, 0.0));
  vec3 dy = viewPos(vUv + vec2(0.0, 1.0 / res.y)) - p, dy2 = p - viewPos(vUv - vec2(0.0, 1.0 / res.y));
  vec3 n = normalize(cross(abs(dx.z) < abs(dx2.z) ? dx : dx2, abs(dy.z) < abs(dy2.z) ? dy : dy2));
  float occ = 0.0, a = hash(vUv * res) * 6.2831;
  for (int i = 0; i < 24; i++) {
    float t = (float(i) + 0.5) / 24.0, r = 0.04 + 0.3 * t * t; a += 2.39996;
    vec3 s = p + vec3(cos(a), sin(a), 0.0) * r + n * r * 0.6;
    vec4 c = proj * vec4(s, 1.0); vec2 uv = c.xy / c.w * 0.5 + 0.5;
    vec3 q = viewPos(uv); vec3 v = q - p; float l = length(v);
    occ += max(dot(n, v / (l + 1e-4)) - 0.15, 0.0) * smoothstep(0.55, 0.1, l);
  }
  gl_FragColor = vec4(vec3(clamp(1.0 - occ / 24.0 * 2.3, 0.0, 1.0)), 1.0);
}`;

// occlusion (depth-aware blur) + warm haze that thickens with distance and glows toward the sun
const HAZE = `${DEPTH_FN} uniform sampler2D tColor; uniform sampler2D tAO; uniform vec2 res; uniform vec3 sunDir; uniform sampler2D tShadow; uniform mat4 viewProj; uniform vec4 recv; uniform vec3 shadeMul; uniform float hazeAmt; varying vec2 vUv;
void main(){
  vec3 c = min(max(texture2D(tColor, vUv).rgb, vec3(0.0)), vec3(6.0)); // no single burning pixel may reach the blur
  vec3 p = viewPos(vUv); float z = -p.z;
  float ao = 0.0, w = 0.0;
  for (int x = -3; x <= 3; x++) for (int y = -3; y <= 3; y++) {
    vec2 uv = vUv + vec2(float(x), float(y)) * 1.5 / res;
    float k = exp(-abs(-viewPos(uv).z - z) * 14.0);
    ao += texture2D(tAO, uv).r * k; w += k;
  }
  ao /= w;
  float lit = smoothstep(0.35, 1.6, dot(c, vec3(0.3, 0.6, 0.1)));
  c *= mix(ao, 1.0, lit * 0.6);
  vec3 wp = (camWorld * vec4(p, 1.0)).xyz; // the characters' shadows, only on what lies at ground level
  vec4 sp = viewProj * vec4(wp, 1.0); vec2 g = sp.xy / sp.w * 0.5 + 0.5;
  if (dot(vec4(wp, 1.0), recv) < 0.0 && sp.w > 0.0 && g.x > 0.0 && g.x < 1.0 && g.y > 0.0 && g.y < 1.0) {
    vec3 dark = shadeMul.x < 0.0 ? min(dot(c, vec3(0.3, 0.6, 0.1)), 0.7) * vec3(0.13, 0.12, 0.30) + vec3(0.004, 0.004, 0.012) : c * shadeMul;
    c = mix(c, dark, texture2D(tShadow, g).r);
  }
  if (texture2D(tDepth, vUv).x < 0.99999 && z < 80.0) {
    vec3 dir = normalize(mat3(camWorld) * p);
    float s = pow(max(dot(normalize(vec3(dir.x, 0.0, dir.z)), normalize(vec3(sunDir.x, 0.0, sunDir.z))), 0.0), 3.0);
    vec3 haze = mix(vec3(0.34, 0.36, 0.50), vec3(0.90, 0.50, 0.24), s);
    float f = 1.0 - exp(-max(z - 5.0, 0.0) * (0.007 + 0.018 * s));
    f *= 1.0 - 0.35 * clamp((camWorld[3].y + (mat3(camWorld) * p).y) / 7.0, 0.0, 1.0);
    c = mix(c, haze, f * hazeAmt);
  }
  gl_FragColor = vec4(c, 1.0);
}`;

// The shared "soft" look: a very light blur on the background and on very close foreground, so the characters pop.
// Runs on the world only (cards are composited afterwards), so figures stay sharp and get no halo.
export const SOFT = 1; // one strength setting for the whole channel: 0 = off, 1 = locked amount
/** distances from the camera (m): sharp between `near` and `far`, per scene */
export type Focus = { near: number; far: number; back?: number }; // back = background blur, times the light amount
const SOFTEN = `${DEPTH_FN} uniform sampler2D tColor; uniform vec2 res; uniform float near_; uniform float far_; uniform float soft; uniform float back; varying vec2 vUv;
float dist(vec2 uv){ return -viewPos(uv).z; }
float coc(float d){ // radius in px at 1080x1920
  float bg = 1.8 * smoothstep(far_, far_ * 1.14, d) + 1.8 * smoothstep(far_ * 1.14, far_ * 4.0, d);
  float fg = 5.5 * (1.0 - smoothstep(near_ * 0.6, near_, d));
  return max(bg * back, fg) * soft;
}
void main(){
  float d = dist(vUv), r = coc(d);
  vec3 c = texture2D(tColor, vUv).rgb; float w = 1.0;
  if (r > 0.25) for (int i = 0; i < 48; i++) {
    float t = sqrt((float(i) + 0.5) / 48.0), a = float(i) * 2.39996;
    vec2 uv = vUv + vec2(cos(a), sin(a)) * t * r / res;
    float ds = dist(uv), k = ds < d - 0.15 ? smoothstep(0.0, 1.0, coc(ds) - t * r + 0.5) : 1.0; // no smear from sharper things in front
    c += texture2D(tColor, uv).rgb * k; w += k;
  }
  gl_FragColor = vec4(c / w, 1.0);
}`;

// mild blur on the far part only
const FAR = `${DEPTH_FN} uniform sampler2D tColor; uniform vec2 res; varying vec2 vUv;
float coc(vec2 uv){ return smoothstep(10.0, 30.0, -viewPos(uv).z) * 3.2; }
void main(){
  float r = coc(vUv);
  vec3 c = texture2D(tColor, vUv).rgb; float w = 1.0;
  if (r > 0.2) for (int i = 0; i < 40; i++) {
    float t = sqrt((float(i) + 0.5) / 40.0), a = float(i) * 2.39996;
    vec2 uv = vUv + vec2(cos(a), sin(a)) * t * r / res;
    float k = step(t * r, coc(uv) + 0.5);
    c += texture2D(tColor, uv).rgb * k; w += k;
  }
  gl_FragColor = vec4(c / w, 1.0);
}`;

const BRIGHT = `uniform sampler2D tColor; uniform float threshold; varying vec2 vUv;
void main(){ vec3 c = texture2D(tColor, vUv).rgb; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * max(l - threshold, 0.0) / max(l, 1e-4), 1.0); }`;
const BLUR = `uniform sampler2D tColor; uniform vec2 step_; varying vec2 vUv;
void main(){ vec3 c = vec3(0.0); float w = 0.0; for (int i = -6; i <= 6; i++) { float k = exp(-float(i * i) / 14.0); c += texture2D(tColor, vUv + step_ * float(i)).rgb * k; w += k; } gl_FragColor = vec4(c / w, 1.0); }`;

// exposure, filmic curve, split tone, vignette; then the cards on top and sRGB out
const FINAL = `uniform sampler2D tColor; uniform sampler2D b1; uniform sampler2D b2; uniform sampler2D b3; uniform sampler2D tCards; uniform float exposure; varying vec2 vUv;
vec3 aces(vec3 x){ return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
vec3 srgb(vec3 c){ return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
void main(){
  vec3 c = texture2D(tColor, vUv).rgb + texture2D(b1, vUv).rgb * 0.10 + texture2D(b2, vUv).rgb * 0.12 + texture2D(b3, vUv).rgb * 0.16;
  c = aces(c * exposure);
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(l), c, 1.10);
  c *= mix(vec3(0.93, 0.97, 1.10), vec3(1.04, 1.0, 0.94), smoothstep(0.02, 0.45, l));
  float vig = smoothstep(1.08, 0.40, length((vUv - vec2(0.5, 0.52)) * vec2(1.05, 1.0)));
  c *= mix(0.62, 1.0, vig);
  vec4 k = texture2D(tCards, vUv);
  c = k.rgb + c * (1.0 - k.a);
  gl_FragColor = vec4(srgb(clamp(c, 0.0, 1.0)), 1.0);
}`;

export type RealScene = {
  scene: THREE.Scene;
  water: THREE.Mesh | null; waterY: number; mirrorUniforms: { tMirror: { value: THREE.Texture | null }; texMatrix: { value: THREE.Matrix4 } } | null;
  hidden: THREE.Object3D[]; // shadow-only proxies: never in the depth pre-pass
  sunDir: THREE.Vector3; exposure: number;
  shadows: { map: THREE.Texture; viewProj: THREE.Matrix4 };
  recv?: THREE.Vector4; shadeMul?: THREE.Vector3; hazeAmt?: number;
  cam?: { pos: THREE.Vector3; pitch: number; roll: number; fov: number };
  focus?: Focus;
};

export const renderReal = (gl: THREE.WebGLRenderer, s: RealScene, cam: THREE.PerspectiveCamera, w: number, h: number, out: THREE.WebGLRenderTarget | null = null) => {
  const { scene } = s;
  cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  gl.autoClear = true;
  gl.shadowMap.autoUpdate = false; if (!drawnShadows.has(scene)) { drawnShadows.add(scene); gl.shadowMap.needsUpdate = true; } // the sun and the town never move: drawn once
  cam.layers.set(0);

  // mirror pass for the puddles (cards included, so the characters show in the water)
  let mirror: THREE.WebGLRenderTarget | null = null;
  if (s.water && s.mirrorUniforms) {
    mirror = rt("mirror", w, h, () => ({ samples: 4 }));
    const m = cam.clone() as THREE.PerspectiveCamera;
    const f = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion), u = new THREE.Vector3(0, 1, 0).applyQuaternion(cam.quaternion);
    m.position.y = 2 * s.waterY - cam.position.y; f.y *= -1; u.y *= -1;
    m.up.copy(u); m.lookAt(m.position.clone().add(f)); m.updateMatrixWorld();
    m.layers.enable(CARD_LAYER);
    s.water.visible = false;
    gl.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, 1, 0), -s.waterY - 0.002)];
    gl.setRenderTarget(mirror); gl.render(scene, m);
    gl.clippingPlanes = [];
    s.water.visible = true;
    s.mirrorUniforms.tMirror.value = mirror.texture;
    s.mirrorUniforms.texMatrix.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(m.projectionMatrix).multiply(m.matrixWorldInverse);
  }

  const world = rt("world", w, h, () => ({ samples: 4, depthTexture: new THREE.DepthTexture(w, h, THREE.FloatType) }));
  const depthTexture = world.depthTexture!;
  gl.setRenderTarget(world); gl.render(scene, cam);
  const depth = { tDepth: depthTexture, projInv: cam.projectionMatrixInverse, camWorld: cam.matrixWorld };
  const res = new THREE.Vector2(w, h);

  const ao = rt("ao", w, h); pass(gl, AO, { ...depth, proj: cam.projectionMatrix, res }, ao);
  const hazed = rt("hazed", w, h); pass(gl, HAZE, { ...depth, tColor: world.texture, tAO: ao.texture, res, sunDir: s.sunDir, tShadow: s.shadows.map, viewProj: s.shadows.viewProj,
    recv: s.recv ?? new THREE.Vector4(0, 1, 0, -0.075), shadeMul: s.shadeMul ?? new THREE.Vector3(-1, -1, -1), hazeAmt: s.hazeAmt ?? 1 }, hazed);
  const soft = rt("soft", w, h); pass(gl, FAR, { ...depth, tColor: hazed.texture, res }, soft);

  const softened = rt("softened", w, h);
  pass(gl, SOFTEN, { ...depth, tColor: soft.texture, res, near_: s.focus?.near ?? 0.01, far_: s.focus?.far ?? 1000, soft: s.focus ? SOFT : 0, back: s.focus?.back ?? 1 }, softened);

  const bright = rt("bright", w / 2, h / 2); pass(gl, BRIGHT, { tColor: softened.texture, threshold: 1.25 }, bright);
  let src = bright.texture;
  const blooms = [2, 4, 8].map((d) => {
    const a = rt("a" + d, w / d, h / d), b = rt("b" + d, w / d, h / d);
    pass(gl, BLUR, { tColor: src, step_: new THREE.Vector2(d / w, 0) }, a);
    pass(gl, BLUR, { tColor: a.texture, step_: new THREE.Vector2(0, d / h) }, b);
    src = b.texture;
    return b;
  });

  // cards: world depth first (no colour), then the characters over transparent black
  const cards = rt("cards", w, h, () => ({ samples: 4 }));
  const bg = scene.background;
  scene.background = null;
  gl.setClearColor(0x000000, 0);
  gl.setRenderTarget(cards); gl.clear();
  gl.autoClear = false;
  // see-through things (glows, dust, smoke, contact patches, water) must not cut into the cards
  let skip = seeThrough.get(scene)!;
  if (true) { seeThrough.set(scene, skip = [...s.hidden]);
  scene.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.Material | undefined; if (m && !o.layers.isEnabled(CARD_LAYER) && (m.transparent || o.userData.noCut || scene.userData.noCut) && o.visible) skip.push(o); }); } // noCut: always behind the people (carrying poles, the room inside the box)
  for (const o of skip) o.visible = false;
  scene.overrideMaterial = depthOnly; cam.layers.set(0); gl.render(scene, cam);
  scene.overrideMaterial = null; cam.layers.set(CARD_LAYER); gl.render(scene, cam);
  for (const o of skip) o.visible = true;
  cam.layers.set(0); scene.background = bg; gl.autoClear = true;

  pass(gl, FINAL, { tColor: softened.texture, b1: blooms[0].texture, b2: blooms[1].texture, b3: blooms[2].texture, tCards: cards.texture, exposure: s.exposure }, out);
};

const COPY = `uniform sampler2D tColor; uniform float k; varying vec2 vUv; void main(){ gl_FragColor = vec4(texture2D(tColor, vUv).rgb * k, 1.0); }`;
const ADD = `uniform sampler2D tColor; uniform sampler2D tSum; varying vec2 vUv; void main(){ gl_FragColor = vec4(texture2D(tColor, vUv).rgb + texture2D(tSum, vUv).rgb, 1.0); }`;
/** the whole picture drawn n times with the camera nudged by parts of a pixel, then averaged: calm stones while the camera moves */
export const renderSmooth = (gl: THREE.WebGLRenderer, s: RealScene, cam: THREE.PerspectiveCamera, w: number, h: number, n: number) => {
  if (n <= 1) { renderReal(gl, s, cam, w, h); return; }
  const J = n === 2 ? [[-0.25, -0.25], [0.25, 0.25]] : [[-0.375, -0.125], [0.125, -0.375], [0.375, 0.125], [-0.125, 0.375]];
  const one = rt("one", w, h), sums = [rt("sum0", w, h), rt("sum1", w, h)];
  J.forEach(([x, y], i) => {
    cam.setViewOffset(w, h, x, y, w, h);
    renderReal(gl, s, cam, w, h, one);
    if (i === 0) pass(gl, COPY, { tColor: one.texture, k: 1 }, sums[0]);
    else pass(gl, ADD, { tColor: one.texture, tSum: sums[(i + 1) % 2].texture }, sums[i % 2]);
  });
  cam.clearViewOffset();
  pass(gl, COPY, { tColor: sums[(J.length + 1) % 2].texture, k: 1 / J.length }, null);
};
