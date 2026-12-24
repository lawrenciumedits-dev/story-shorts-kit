// A new video project from a kit:  node tools/new-video.mjs <nn-name> <cartoon|cinematic|blocky>
// Never overwrites a file that is already in projects/<nn-name>/.
import fs from "node:fs";
import path from "node:path";
import { ENGINE, ROOT, PROJECTS, main, die, readJson, readText, writeJson } from "./lib.mjs";

const TEXT = /\.(mjs|js|ts|tsx|json|py|md|html|css|txt)$/i;
const SKIP = new Set(["node_modules", "out", "tmp", "__pycache__", ".DS_Store", "sample.jpg"]);

main(async () => {
  const [name, kit] = process.argv.slice(2);
  if (!name || !kit) die("Usage: node tools/new-video.mjs <nn-name> <cartoon|cinematic|blocky>");
  if (!/^\d{2}-[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) die(`The name must look like 01-the-last-bus (two digits, small letters, dashes). Got "${name}".`);
  const from = path.join(ROOT, "kits", kit);
  if (!/^[a-z]+$/.test(kit) || !fs.existsSync(path.join(from, "scripts"))) die(`Unknown kit "${kit}". Choose cartoon, cinematic or blocky.`);
  const to = path.join(PROJECTS, name), short = name.slice(3);
  if (fs.existsSync(path.join(to, "src"))) die(`projects/${name} is already set up, nothing was changed.`);

  const copy = (a, b) => {
    for (const e of fs.readdirSync(a, { withFileTypes: true })) {
      if (SKIP.has(e.name)) continue;
      const s = path.join(a, e.name), d = path.join(b, e.name);
      if (e.isDirectory()) { fs.mkdirSync(d, { recursive: true }); copy(s, d); }
      else if (!fs.existsSync(d)) {
        if (TEXT.test(e.name)) fs.writeFileSync(d, readText(s).replaceAll("__VIDEO__", name).replaceAll("__SHORT__", short), "utf8");
        else fs.copyFileSync(s, d);
      }
    }
  };
  fs.mkdirSync(to, { recursive: true });
  copy(from, to);
  for (const d of ["data", "public", "out", "tmp", "start-frames"]) fs.mkdirSync(path.join(to, d), { recursive: true });

  const link = path.join(to, "node_modules"), mods = path.join(ENGINE, "node_modules");
  if (!fs.existsSync(link)) fs.symlinkSync(mods, link, "junction");

  const title = short.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
  const pj = path.join(to, "project.json");
  if (!fs.existsSync(pj)) writeJson(pj, { title, option: kit === "blocky" ? "blocky" : "stickman", style: kit, stage: "idea", logline: "", updatedAt: new Date().toISOString() });
  const md = path.join(to, "script.md");
  if (!fs.existsSync(md)) {
    let words = "";
    try { words = readJson(path.join(to, "data", "script.json")).map((s) => s.text).join("\n"); } catch {}
    fs.writeFileSync(md, `# ${title}\nLogline: sample story, replace it\n\n## Spoken words\n${words}\n\n## Shot notes\nSample shots. Replace them with yours.\n`, "utf8");
  }
  console.log(`Made projects/${name} (${kit} kit).`);
  if (!fs.existsSync(mods)) console.log("The engine is not installed yet. Run: node tools/setup.mjs");
  console.log(`Next: read projects/${name}/NOTES.md, then: node tools/run.mjs ${name} types`);
});
