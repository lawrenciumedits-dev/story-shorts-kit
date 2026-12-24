// Do people or set pieces cut into each other? Every frame, about 5 minutes:  overlap [S01,S02|all]
import fs from "node:fs";
import path from "node:path";
import { main, python, run, useTmp } from "../../../tools/lib.mjs";
import { withFilm, timing } from "../../../tools/render.mjs";
import { root } from "./_kit.mjs";

main(async () => {
  const which = process.argv[2] ?? "all", T = timing(root), dir = path.join(root, "tmp", "overlap"), out = path.join(root, "tmp", "overlap.json");
  useTmp(root); fs.mkdirSync(dir, { recursive: true });
  const frames = T.shots.filter((s) => which === "all" || which.split(",").includes(s.id)).flatMap((s) => Array.from({ length: s.to - s.from }, (_, i) => s.from + i));
  const got = new Map();
  await withFilm(root, async ({ renderer, serveUrl, opts, open, close }) => {
    const browser = await open(), inputProps = { frames, rw: 270, n: 1, q: 1, cut: "final", captions: false, probe: true };
    const onBrowserLog = (l) => { if (l.text.startsWith("PRB|")) { const d = JSON.parse(l.text.slice(4)); got.set(d.id + d.f, d); } else if (l.type === "error") console.log("[browser]", l.text.slice(0, 500)); };
    try {
      const common = { serveUrl, inputProps, puppeteerInstance: browser, onBrowserLog, ...opts };
      const composition = await renderer.selectComposition({ id: "Film", ...common });
      await renderer.renderFrames({ composition, outputDir: dir, imageFormat: "jpeg", jpegQuality: 20, scale: 0.1, concurrency: 1, onStart: () => {}, onFrameUpdate: () => {}, ...common });
    } finally { await close(browser); }
  });
  fs.rmSync(dir, { recursive: true, force: true });
  fs.writeFileSync(out, JSON.stringify([...got.values()]));
  console.log("ok", got.size, "of", frames.length, "frames");
  await run(python(), [path.join(root, "scripts", "overlap.py"), out], { cwd: root });
});
