// Looks through the whole film in small quick pictures and collects the faults the film itself reports (faces cut, captions on faces, people inside each other, camera in a wall).
import fs from "node:fs";
import path from "node:path";
import { useTmp } from "../../../tools/lib.mjs";
import { timing, withFilm } from "../../../tools/render.mjs";
import { root } from "./_kit.mjs";

export const framing = async () => {
  const T = timing(root), list = [], faults = [], count = {}, dir = path.join(root, "tmp", "framing");
  for (const s of T.shots) { for (let f = s.from; f < s.to; f += 6) list.push(f); list.push(s.to - 1); }
  useTmp(root); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  await withFilm(root, async ({ renderer, serveUrl, opts, open, close }) => {
    const browser = await open(), log = (l) => { if (l.text.startsWith("CHK|")) { const d = JSON.parse(l.text.slice(4)); (count[d.id + ": " + d.fault] ??= []).push(d.at); } else if (l.type === "error") faults.push("FAIL browser: " + l.text.slice(0, 300)); };
    try {
      const common = { serveUrl, inputProps: { frames: list, rw: 270, q: 1 }, puppeteerInstance: browser, onBrowserLog: log, ...opts }, composition = await renderer.selectComposition({ id: "Film", ...common });
      await renderer.renderFrames({ composition, outputDir: dir, imageFormat: "jpeg", jpegQuality: 40, scale: 0.25, concurrency: 1, onStart: () => {}, onFrameUpdate: () => {}, ...common });
    } finally { await close(browser); }
  });
  fs.rmSync(dir, { recursive: true, force: true });
  // somebody walking past the edge is fine; a face cut for a third of the shot is a fault. The rest is always a fault.
  for (const [what, at] of Object.entries(count)) { const s = T.shots.find((x) => x.id === what.slice(0, 3)), looks = Math.ceil((s.to - s.from) / 6) + 1; faults.push(`${/cut by the edge/.test(what) && at.length < looks / 3 ? "NOTE" : "FAIL"} ${what} (first at ${at[0]}s, in ${at.length} of ${looks} looks)`); }
  const all = [...new Set(faults)];
  return all.length ? all : [`PASS picture: ${list.length} moments looked at, no faults reported`];
};
