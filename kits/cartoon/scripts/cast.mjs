// The cast sheet (every character in every pose) -> tmp/cast.png
import path from "node:path";
import { main, useTmp } from "../../../tools/lib.mjs";
import { withFilm } from "../../../tools/render.mjs";
import { root } from "./_kit.mjs";

main(async () => {
  useTmp(root);
  await withFilm(root, async ({ renderer, serveUrl, opts, open, close, log }) => {
    const browser = await open();
    try {
      const common = { serveUrl, puppeteerInstance: browser, onBrowserLog: log, ...opts };
      const composition = await renderer.selectComposition({ id: "Sheet", ...common });
      await renderer.renderStill({ composition, output: path.join(root, "tmp", "cast.png"), imageFormat: "png", ...common });
    } finally { await close(browser); }
  }, "src/sheet.tsx");
  console.log("ok tmp/cast.png");
});
