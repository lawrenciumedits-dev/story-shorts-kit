// Shared by every tool and every project step. Node built-ins only, so it loads before anything is installed.
import fs from "node:fs";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

export const TOOLS = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.dirname(TOOLS);
export const ENGINE = path.join(ROOT, "engine");
export const PROJECTS = path.join(ROOT, "projects");
export const WIN = process.platform === "win32";

/** stop with a one-line plain reason */
export class Stop extends Error {}
export const die = (msg) => { throw new Stop(msg); };
/** run a step: print one plain line on failure and leave with code 1 */
export const main = async (fn) => {
  try { await fn(); process.exit(process.exitCode ?? 0); }
  catch (e) {
    if (e instanceof Stop) console.error(e.message);
    else { console.error(e?.stack ?? e); console.error("Failed: " + String(e?.message ?? e).split("\n")[0]); }
    process.exit(1);
  }
};

/** the project folder of a step script: projects/<name>/scripts/x.mjs -> projects/<name> */
export const projectOf = (metaUrl) => path.dirname(path.dirname(fileURLToPath(metaUrl)));

export const readText = (p) => fs.readFileSync(p, "utf8").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
export const readJson = (p) => JSON.parse(readText(p));
export const writeJson = (p, v) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p + ".tmp", JSON.stringify(v, null, 2) + "\n", "utf8"); fs.renameSync(p + ".tmp", p); };
export const setStatus = (project, step, state) => writeJson(path.join(project, "status.json"), { step, state, at: new Date().toISOString() });

// ---------------------------------------------------------------- the engine (node_modules)
const need = createRequire(path.join(ENGINE, "package.json"));
/** a package from engine/node_modules */
export const engine = (name) => {
  try { return need(name); }
  catch (e) { if (e.code === "MODULE_NOT_FOUND") die(`The engine is not installed (${name} is missing). Run: node tools/setup.mjs`); throw e; }
};

// ---------------------------------------------------------------- programs
export const venvPython = () => process.env.STORY_PYTHON || path.join(ENGINE, ".venv", ...(WIN ? ["Scripts", "python.exe"] : ["bin", "python"]));
export const python = () => {
  const p = venvPython();
  if (!fs.existsSync(p)) die("Python for this package is not set up yet. Run: node tools/setup.mjs");
  return p;
};
/** Chrome, then Edge. undefined = Remotion downloads its own browser on the first render */
export const findBrowser = () => {
  const e = process.env, list = [e.BROWSER_PATH];
  if (WIN) {
    const dirs = [e.PROGRAMFILES, e["PROGRAMFILES(X86)"], e.LOCALAPPDATA].filter(Boolean);
    for (const d of dirs) list.push(path.join(d, "Google", "Chrome", "Application", "chrome.exe"));
    for (const d of dirs) list.push(path.join(d, "Microsoft", "Edge", "Application", "msedge.exe"));
  } else if (process.platform === "darwin") {
    list.push("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge");
  } else list.push("/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/microsoft-edge");
  return list.find((p) => p && fs.existsSync(p)) || undefined;
};

/** environment for every child: project temp folder, UTF-8 Python, the browser */
export const childEnv = (project) => {
  const env = { ...process.env, PYTHONUTF8: "1", PYTHONIOENCODING: "utf-8", PYTHONDONTWRITEBYTECODE: "1" };
  if (project) { const tmp = path.join(project, "tmp"); fs.mkdirSync(tmp, { recursive: true }); env.TMPDIR = env.TEMP = env.TMP = tmp; }
  return env;
};
export const useTmp = (project, sub = "") => { const d = path.join(project, "tmp", sub); fs.mkdirSync(d, { recursive: true }); process.env.TMPDIR = process.env.TEMP = process.env.TMP = d; return d; };

/** run a program (argument array, never a shell), output goes to the screen */
export const run = (cmd, args, opts = {}) => new Promise((resolve, reject) => {
  const c = spawn(cmd, args, { stdio: "inherit", windowsHide: true, ...opts });
  c.on("error", (e) => reject(new Stop(e.code === "ENOENT" ? `${path.basename(cmd)} was not found. Run: node tools/setup.mjs` : `${path.basename(cmd)}: ${e.message}`)));
  c.on("close", (code) => (code === 0 ? resolve() : reject(new Stop(`${path.basename(cmd)} stopped with code ${code} (see the lines above)`))));
});
/** run and collect the output */
export const capture = (cmd, args, opts = {}) => {
  const r = spawnSync(cmd, args, { encoding: "utf8", windowsHide: true, maxBuffer: 1 << 28, ...opts });
  if (r.error) die(r.error.code === "ENOENT" ? `${path.basename(cmd)} was not found. Run: node tools/setup.mjs` : r.error.message);
  return r;
};
export const ffmpeg = (args, opts) => { const r = capture("ffmpeg", ["-v", "error", "-nostdin", "-y", ...args], opts); if (r.status !== 0) die("ffmpeg failed: " + (r.stderr || "").trim().split("\n").slice(-3).join(" ")); return r; };
export const ffprobe = (args) => { const r = capture("ffprobe", ["-v", "error", ...args]); if (r.status !== 0) die("ffprobe failed: " + (r.stderr || "").trim().split("\n").pop()); return r.stdout.trim(); };
export const videoFrames = (file) => parseInt(ffprobe(["-count_packets", "-select_streams", "v:0", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", file]), 10);

// ---------------------------------------------------------------- the project's own TypeScript
/** bundle a few lines of the project's TypeScript with esbuild and import the result */
export const importTs = async (project, contents, name = "snippet") => {
  const out = path.join(project, "tmp", `${name}-${process.pid}.cjs`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const esbuild = createRequire(need.resolve("@remotion/bundler"))("esbuild");
  await esbuild.build({ stdin: { contents, resolveDir: project, loader: "ts" }, bundle: true, format: "cjs", platform: "node", outfile: out, logLevel: "error", loader: { ".json": "json" }, nodePaths: [path.join(ENGINE, "node_modules")] });
  try { return createRequire(pathToFileURL(out))(out); }
  finally { fs.rmSync(out, { force: true }); }
};

// ---------------------------------------------------------------- one render at a time
const LOCK = path.join(ROOT, ".render-lock"), INFO = path.join(LOCK, "info.json");
const alive = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === "EPERM"; } };
/** wait for the render lock; returns release(). A lock left by a program that no longer runs is cleared. */
export const renderLock = async (label) => {
  let said = 0;
  for (;;) {
    try { fs.mkdirSync(LOCK); break; }
    catch (e) {
      if (e.code !== "EEXIST") throw e;
      let info = null; try { info = readJson(INFO); } catch {}
      let stale = false;
      if (info) stale = !alive(info.pid);
      else try { stale = Date.now() - fs.statSync(LOCK).mtimeMs > 60000; } catch {}
      if (stale) { fs.rmSync(LOCK, { recursive: true, force: true }); continue; }
      if (Date.now() - said > 60000) { said = Date.now(); console.log(`Waiting for another render to finish (${info ? info.label : "starting"}).`); }
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
  writeJson(INFO, { pid: process.pid, label, started: new Date().toISOString() });
  let done = false;
  const release = () => { if (!done) { done = true; fs.rmSync(LOCK, { recursive: true, force: true }); } };
  process.on("exit", release);
  return release;
};
