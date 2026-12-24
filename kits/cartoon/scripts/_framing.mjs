// Every frame of the moving film through the framing checks, without rendering.
import { importTs, useTmp } from "../../../tools/lib.mjs";
import { root } from "./_kit.mjs";

export const scan = async (only) => {
  useTmp(root);
  const { shotAt, layout, TIMES } = await importTs(root, 'export { shotAt } from "./src/film/shots"; export { layout } from "./src/film/layout"; export { TIMES } from "./src/film/timing";', "scan");
  const out = [];
  for (const t of TIMES) {
    if (only && !only.includes(t.id)) continue;
    const bad = {}, S = shotAt(t.from, "F").shot, add = (k, f) => (bad[k] ??= []).push(f - t.from);
    let still = 9, prev;
    for (let f = t.from; f < t.to; f++) {
      const c = layout(S, (f - t.from) / 30, f).checks;
      for (const x of c.faceCut) add("face cut " + (x.id ?? x), f);
      for (const x of c.edgeFaces) add("face at the edge " + (x.id ?? x), f);
      if (c.captionOnFace) add("caption on face", f);
      if (c.tiltPx) add("tilt", f);
      for (const k of c.callouts) for (const q of ["labelOnFace", "tipOutsideSafe", "anchorMissing", "onCaptionOrOutside"]) if (k[q]) add("label " + q, f);
      const m = S.cam((f - t.from) / 30), D = Math.hypot(...m.look.map((v, i) => v - m.pos[i]));
      if (prev) still = Math.min(still, (Math.hypot(...m.pos.map((v, i) => v - prev.pos[i]), ...m.look.map((v, i) => v - prev.look[i])) / D) * 1000);
      prev = m;
    }
    out.push({ id: t.id, still, bad: Object.entries(bad).map(([k, v]) => `${k} x${v.length} [frames ${v[0]}-${v.at(-1)}]`) });
  }
  return out;
};
export const framing = async () => {
  const bad = (await scan()).filter((s) => s.bad.length);
  return bad.length ? bad.map((s) => `FAIL framing ${s.id}: ${s.bad.join(" | ")}`) : ["PASS framing: faces, captions and labels in every frame"];
};
