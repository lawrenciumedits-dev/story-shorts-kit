// Every face, arrow and label of the moving film on every frame, without rendering.
import { capture, childEnv, engine, ENGINE } from "../../../tools/lib.mjs";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { root } from "./_kit.mjs";

export const scan = () => {
  const esbuild = createRequire(path.join(ENGINE, "package.json"))(createRequire(path.join(ENGINE, "package.json")).resolve("esbuild"));
  const out = path.join(root, "tmp", "scan.cjs");
  fs.mkdirSync(path.dirname(out), { recursive: true });
  esbuild.buildSync({ entryPoints: [path.join(root, "scripts", "check-final.ts")], bundle: true, platform: "node", outfile: out, logLevel: "error", loader: { ".json": "json" }, nodePaths: [path.join(ENGINE, "node_modules")] });
  const r = capture(process.execPath, [out], { cwd: root, env: childEnv(root) });
  if (r.status !== 0) throw new Error("framing check did not run: " + r.stderr.slice(-600));
  return r.stdout.trim().split("\n");
};
export const framing = async () => {
  const bad = scan().filter((l) => / LOOK /.test(l));
  return bad.length ? bad.map((l) => "FAIL framing " + l.replace(" LOOK ", ": ").slice(0, 400)) : ["PASS framing: faces, captions and labels in every frame"];
};
