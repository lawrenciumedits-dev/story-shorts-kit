// every face, arrow and label of the finished cut on every frame
import { FINAL } from "../src/film/shots/final"; import { SHOTS } from "../src/film/shots"; import { layout, info, frames, W } from "../src/film/layout"; import { Shot } from "../src/film/types";
for (const base of SHOTS) { const id = base.id, s = { ...base, ...FINAL[id], cut: FINAL[id] ? "final" : "A" } as Shot, k = layout(s).checks as any, n = frames(s), cut: Record<string, number[]> = {};
  for (let f = 0; f < n; f++) for (const q of info(s, f).faces) if (q.front && q.x + q.r > 0 && q.x - q.r < W && (q.x - q.r < 8 || q.x + q.r > W - 8 || q.y - q.r < 60)) (cut[q.id] ??= []).push(f);
  const bad = (k.callouts ?? []).filter((c: any) => c.labelOnFace || c.tipOutsideSafe || c.anchorMissing || c.onCaptionOrOutside || c.frames < 24);
  const short = layout(s).caps.filter((c) => c.to - c.from < 10).map((c) => c.text);
  console.log(id, n, "f", Object.keys(cut).length || k.captionOnFace || bad.length || short.length || k.faceCut.length ? "LOOK " + JSON.stringify({ faceAtEdge: Object.fromEntries(Object.entries(cut).map(([a, b]) => [a, b[0] + "-" + b[b.length - 1] + " (" + b.length + ")"])), faceCut: k.faceCut, captionOnFace: k.captionOnFace, callouts: bad, captionUnderThirdSecond: short }) : "ok");
}
