// The one way to run a step:  node tools/run.mjs <nn-name> <step> [args]
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { PROJECTS, childEnv, main, die, python, renderLock, setStatus } from "./lib.mjs";

const RENDERS = new Set(["frames", "film", "patch", "still", "cast", "depth", "overlap"]); // these take the render lock

main(async () => {
  const [name, step, ...args] = process.argv.slice(2);
  if (!name || !step) die("Usage: node tools/run.mjs <nn-name> <step> [args]   Steps: guess words frames sheet sound film finish check patch types");
  const project = path.join(PROJECTS, name);
  if (!fs.existsSync(path.join(project, "scripts"))) die(`There is no project "${name}". Make it with: node tools/new-video.mjs ${name} <cartoon|cinematic|blocky>`);
  const script = ["mjs", "py"].map((x) => path.join(project, "scripts", `${step}.${x}`)).find((p) => /^[a-z][a-z0-9-]*$/.test(step) && fs.existsSync(p));
  if (!script) die(`No step "${step}" in ${name}. Steps here: ${fs.readdirSync(path.join(project, "scripts")).filter((f) => /\.(mjs|py)$/.test(f) && !/^(_|sound_|picture_)|-(check|film|report|track)\.|^(overlap\.py)$/.test(f)).map((f) => f.replace(/\.\w+$/, "")).sort().join(" ")}`);
  const release = RENDERS.has(step) ? await renderLock(`${name} ${step}`) : () => {};
  setStatus(project, step, "running");
  let last = "";
  const code = await new Promise((resolve) => {
    const cmd = script.endsWith(".py") ? python() : process.execPath;
    const child = spawn(cmd, [script, ...args], { cwd: project, env: childEnv(project), stdio: ["inherit", "inherit", "pipe"], windowsHide: true });
    child.stderr.on("data", (d) => { process.stderr.write(d); last = (last + d).slice(-2000); });
    for (const s of ["SIGINT", "SIGTERM"]) process.on(s, () => { child.kill(); });
    child.on("error", (e) => { last = e.message; resolve(1); });
    child.on("close", (c) => resolve(c ?? 1));
  }).finally(release);
  setStatus(project, step, code === 0 ? "done" : "failed");
  if (code !== 0) die(`${step} failed: ${last.trim().split("\n").pop() || "see the lines above"}`);
});
