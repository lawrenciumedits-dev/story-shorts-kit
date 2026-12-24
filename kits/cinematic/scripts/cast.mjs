// The cast sheet (every character in every ready pose) -> tmp/cast/cast.png
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { ENGINE, main, die, findBrowser, capture, useTmp } from "../../../tools/lib.mjs";
import { root } from "./_kit.mjs";

main(async () => {
  const dir = path.join(useTmp(root), "cast");
  fs.mkdirSync(dir, { recursive: true });
  const need = createRequire(path.join(ENGINE, "package.json"));
  need("esbuild").buildSync({ entryPoints: [path.join(root, "scripts", "cast-sheet.ts")], bundle: true, outfile: path.join(dir, "s.js"), logLevel: "error", nodePaths: [path.join(ENGINE, "node_modules")] });
  fs.writeFileSync(path.join(dir, "s.html"), '<body><script src="s.js"></script>', "utf8");
  let browser = findBrowser();
  if (!browser) browser = (await need("@remotion/renderer").ensureBrowser({ chromeMode: "chrome-for-testing" })).path;
  const out = path.join(dir, "cast.png");
  fs.rmSync(out, { force: true });
  capture(browser, ["--headless=new", `--user-data-dir=${path.join(dir, "profile")}`, "--allow-file-access-from-files", "--hide-scrollbars", "--window-size=2100,792", `--screenshot=${out}`, pathToFileURL(path.join(dir, "s.html")).href], { timeout: 120000 });
  if (!fs.existsSync(out)) die("The cast sheet was not made (the browser did not take the picture).");
  console.log("ok tmp/cast/cast.png");
});
