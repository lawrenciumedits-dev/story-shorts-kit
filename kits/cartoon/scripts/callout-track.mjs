// Prints every callout of the final cut as JSON: its frames, its place on each frame, its fixed shape. Used by check-film.py (part "callouts").
import { createRequire } from "module"; import { dirname, resolve } from "path"; import { fileURLToPath } from "url";
const V = resolve(dirname(fileURLToPath(import.meta.url)), ".."), require = createRequire(V + "/x.js");
const entry = `import { shotAt } from "./src/film/shots"; import * as THREE from "three"; import { layout, arrowPath, arrowHits, capRect, calloutAt, camera } from "./src/film/layout"; import T from "./data/timing.json";
const out = []; for (const z of T.shots) { const { shot } = shotAt(z.from, "${process.env.OPT || "F"}"); if (!shot.callouts?.length) continue; const l = layout(shot);
  l.placed.forEach((p, j) => { const q = p.steady; const drift = q && p.c.arrow !== false ? Math.max(...q.at.map((v, k) => { const an = l.all[q.from + k].anchors[j]; if (!an) return 0; const r = calloutAt(p, an).tip; return Math.hypot(r.x - v.x, r.y - v.y); })) : 0;
    let cam = []; if (q) { const ws = q.at.map((_, k) => l.all[q.from + k].anchors[j].w), m = [0, 1, 2].map((i) => ws.reduce((a, w) => a + w[i], 0) / ws.length); cam = q.at.map((_, k) => { const v = new THREE.Vector3(...m).project(camera(shot, (q.from + k) / 30).cam); return { x: (v.x * 0.5 + 0.5) * 1080, y: (0.5 - v.y * 0.5) * 1920 }; }); }
    const touch = {}; if (q && p.c.arrow !== false) q.at.forEach((_, k) => { const cap = l.caps.find((c) => q.from + k >= c.from && q.from + k < c.to); for (const id of arrowHits(q, k, l.all[q.from + k], cap ? capRect(cap) : null)) touch[id] = (touch[id] ?? 0) + 1; });
    out.push({ touch, length: q?.curve.length ? Math.hypot(q.curve[0].x, q.curve[0].y) : 0, head: q?.head, cam, shot: z.id, text: p.c.text, arrow: p.c.arrow !== false, cont: !!p.c.cont, drift, check: l.checks.callouts[j], first: z.from, ...(q ? { from: z.from + q.from, to: z.from + q.to, at: q.at, box: q.box, path: arrowPath(q) } : {}) }); }); }
console.log("JSON" + JSON.stringify(out));`;
const r = require("esbuild").buildSync({ stdin: { contents: entry, resolveDir: V, loader: "ts" }, bundle: true, platform: "node", write: false, logLevel: "silent", loader: { ".json": "json" } });
new Function("require", r.outputFiles[0].text)(require);
