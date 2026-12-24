// Flicker finder (surfaces at the same depth), about 5 minutes:  depth [from] [to] [step]
// Writes tmp/depth/film.jsonl and prints the report. A few dozen scattered pixels are normal, hundreds are a fault.
import fs from "node:fs";
import path from "node:path";
import { main, python, run, useTmp } from "../../../tools/lib.mjs";
import { withFilm, timing } from "../../../tools/render.mjs";
import { root } from "./_kit.mjs";

main(async () => {
  const T = timing(root), LAST = T.frames - 1;
  const [from = "0", to = String(LAST), step = "1"] = process.argv.slice(2);
  const dir = path.join(root, "tmp", "depth"), pics = path.join(dir, "pics");
  useTmp(root); fs.mkdirSync(pics, { recursive: true });
  const frames = []; for (let i = +from; i <= Math.min(+to, LAST); i += +step) frames.push(i);
  const got = new Map();
  await withFilm(root, async ({ renderer, serveUrl, opts, open, close }) => {
    const browser = await open(), inputProps = { frames, rw: 360, n: 1, q: 1, captions: false, check: true, opts: frames.map(() => "F") };
    const onBrowserLog = (l) => { if (l.text.startsWith("DEP|")) { const d = JSON.parse(l.text.slice(4)); if (!got.has(d.g)) got.set(d.g, l.text.slice(4)); } else if (l.type === "error") console.log("[browser]", l.text.slice(0, 700)); };
    try {
      const common = { serveUrl, inputProps, puppeteerInstance: browser, onBrowserLog, ...opts };
      const composition = await renderer.selectComposition({ id: "Film", ...common });
      await renderer.renderFrames({ composition, outputDir: pics, imageFormat: "jpeg", jpegQuality: 50, scale: 0.1, concurrency: 1, onStart: () => {}, onFrameUpdate: () => {}, ...common });
    } finally { await close(browser); }
  });
  fs.rmSync(pics, { recursive: true, force: true });
  fs.writeFileSync(path.join(dir, "film.jsonl"), [...got.keys()].sort((a, b) => a - b).map((k) => got.get(k)).join("\n"));
  console.log("ok", got.size, "of", frames.length, "frames");
  await run(python(), [path.join(root, "scripts", "depth-report.py"), "film"], { cwd: root });
});
