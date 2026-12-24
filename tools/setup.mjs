// Check the computer and install what the package needs.  node tools/setup.mjs [--check] [--with-voice]
// Safe to run again and again. --check only looks. --with-voice also gets the optional free offline voice (about 350 MB).
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { ENGINE, WIN, findBrowser, venvPython, main } from "./lib.mjs";

const CHECK = process.argv.includes("--check"), VOICE = process.argv.includes("--with-voice");
let missing = 0;
const say = (ok, what, note = "") => console.log(`${ok ? "OK     " : "MISSING"} ${what}${note ? "  " + note : ""}`);
const miss = (what, fix) => { missing++; say(false, what); console.log("        fix: " + fix); };
const hint = (winId, brew) => (WIN ? `winget install -e --id ${winId}   (then close and reopen the terminal)` : `brew install ${brew}`);
const out = (cmd, args) => { const r = spawnSync(cmd, args, { encoding: "utf8", windowsHide: true }); return r.status === 0 ? (r.stdout || r.stderr).trim() : null; };
const sh = (cmd, args, opts = {}) => spawnSync(cmd, args, { stdio: "inherit", windowsHide: true, ...opts }).status === 0;

const findPython = () => {
  const list = WIN
    ? [["py", ["-3.12"]], ["py", ["-3.11"]], ["py", ["-3.13"]], ["py", ["-3.10"]], ["python", []], ["python3", []]]
    : [["python3.12", []], ["python3.11", []], ["python3.13", []], ["python3.10", []], ["python3", []], ["python", []]];
  for (const [cmd, pre] of list) {
    const v = out(cmd, [...pre, "-c", "import sys,venv;print('%d.%d' % sys.version_info[:2])"]);
    if (v && /^3\.(10|11|12|13)$/.test(v)) return { cmd, pre, v };
  }
  return null;
};
const npmCli = () => {
  const d = path.dirname(process.execPath);
  return [path.join(d, "node_modules", "npm", "bin", "npm-cli.js"), path.join(d, "..", "lib", "node_modules", "npm", "bin", "npm-cli.js")].find((p) => fs.existsSync(p));
};
const engineOk = () => ["@remotion/renderer", "@remotion/bundler", "three", "react", "typescript"].every((n) => fs.existsSync(path.join(ENGINE, "node_modules", n, "package.json")));
const has = (py, mod) => out(py, ["-c", `import ${mod}`]) !== null;

main(async () => {
  console.log("Checking this computer...\n");
  const major = +process.versions.node.split(".")[0];
  if (major >= 20) say(true, "Node.js", process.versions.node); else miss(`Node.js 20 or newer (you have ${process.versions.node})`, hint("OpenJS.NodeJS.LTS", "node"));
  if (out("git", ["--version"])) say(true, "Git (optional)"); else { say(false, "Git (optional, you can continue without it)"); console.log("        fix: " + hint("Git.Git", "git")); }
  const ff = out("ffmpeg", ["-version"]), fp = out("ffprobe", ["-version"]);
  if (ff && fp) say(true, "ffmpeg and ffprobe"); else miss("ffmpeg and ffprobe", hint("Gyan.FFmpeg", "ffmpeg"));
  const py = findPython();
  if (py) say(true, "Python", py.v); else miss("Python 3.10, 3.11, 3.12 or 3.13", hint("Python.Python.3.12", "python@3.12"));
  const browser = findBrowser();
  if (browser) say(true, "Browser", browser); else say(true, "Browser", "no Chrome or Edge found: one is downloaded on the first render (about 150 MB). Or: " + hint("Google.Chrome", "--cask google-chrome"));

  // engine (node_modules)
  const mods = path.join(ENGINE, "node_modules");
  let linked = false;
  try { linked = fs.lstatSync(mods).isSymbolicLink(); } catch {}
  if (engineOk()) say(true, "Video engine (engine/node_modules)", linked ? "linked" : "");
  else if (linked) miss("Video engine: engine/node_modules is a link to a folder without the packages", "delete the link engine/node_modules, then run node tools/setup.mjs");
  else if (CHECK || major < 20) miss("Video engine (engine/node_modules)", "node tools/setup.mjs");
  else {
    const npm = npmCli();
    if (!npm) miss("npm (comes with Node.js)", hint("OpenJS.NodeJS.LTS", "node"));
    else {
      console.log("Installing the video engine (a few hundred MB, once)...");
      if (sh(process.execPath, [npm, "ci", "--no-audit", "--no-fund"], { cwd: ENGINE }) && engineOk()) say(true, "Video engine installed");
      else miss("Video engine: the install did not finish", "check the internet connection, then run node tools/setup.mjs again");
    }
  }

  // python packages
  let vp = venvPython();
  if (!fs.existsSync(vp) && !CHECK && py && !process.env.STORY_PYTHON) {
    console.log("Making the Python environment (engine/.venv)...");
    sh(py.cmd, [...py.pre, "-m", "venv", path.join(ENGINE, ".venv")]);
  }
  if (!fs.existsSync(vp)) miss("Python environment (engine/.venv)", "node tools/setup.mjs");
  else {
    const want = [["numpy", "numpy"], ["faster_whisper", "faster-whisper"], ...(VOICE ? [["kokoro_onnx", "kokoro-onnx"]] : [])];
    let need = want.filter(([m]) => !has(vp, m));
    if (need.length && !CHECK && !process.env.STORY_PYTHON) {
      console.log(`Installing Python packages: ${need.map((x) => x[1]).join(", ")}...`);
      sh(vp, ["-m", "pip", "install", "--disable-pip-version-check", ...need.map((x) => x[1])]);
      need = want.filter(([m]) => !has(vp, m));
    }
    for (const [m, p] of want) if (need.some((x) => x[0] === m)) miss(`Python package ${p}`, "node tools/setup.mjs" + (p === "kokoro-onnx" ? " --with-voice" : "")); else say(true, `Python package ${p}`);
  }

  // the free offline voice: two model files (about 350 MB)
  if (VOICE) for (const [file, size] of [["kokoro-v1.0.onnx", 325532387], ["voices-v1.0.bin", 28214398]]) {
    const to = path.join(ENGINE, "voices", file), ok = () => fs.existsSync(to) && fs.statSync(to).size === size;
    if (!ok() && !CHECK) {
      console.log(`Downloading the voice file ${file} (${Math.round(size / 1e6)} MB)...`);
      try {
        fs.mkdirSync(path.dirname(to), { recursive: true });
        const r = await fetch(`https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/${file}`);
        if (!r.ok) throw new Error(`the site answered ${r.status}`);
        await pipeline(Readable.fromWeb(r.body), fs.createWriteStream(to + ".part"));
        fs.renameSync(to + ".part", to);
      } catch (e) { console.log("The download stopped: " + e.message); }
    }
    if (ok()) say(true, `Voice file ${file}`); else miss(`Voice file ${file}`, "node tools/setup.mjs --with-voice");
  }

  console.log(missing ? `\n${missing} thing(s) missing. Do the "fix" lines, then run this again.` : "\nEverything is ready. The first 'words' step downloads the speech model (about 500 MB), once.");
  if (missing) process.exitCode = 1;
});
