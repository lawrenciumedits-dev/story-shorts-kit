#!/usr/bin/env node
// Put one ready-made place into a project:   node library/take.mjs <place-id> <nn-name>
// List the places:                           node library/take.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PROJECTS, main, die, readJson, readText } from "../tools/lib.mjs";

const PLACES = path.join(path.dirname(fileURLToPath(import.meta.url)), "places");
const list = () => fs.readdirSync(PLACES).filter((d) => fs.existsSync(path.join(PLACES, d, "place.json"))).sort().map((d) => readJson(path.join(PLACES, d, "place.json")));

main(async () => {
  const [id, name] = process.argv.slice(2);
  if (!id) { for (const p of list()) console.log(`${p.id.padEnd(22)} ${p.kit.padEnd(10)} ${p.what}`); return; }
  const info = list().find((p) => p.id === id);
  if (!info) die(`There is no place "${id}". See the list: node library/take.mjs`);
  if (!name) die(`Say which project: node library/take.mjs ${id} <nn-name>`);
  const film = path.join(PROJECTS, name, "src", "film");
  if (!fs.existsSync(film)) die(`There is no stickman project "${name}".`);
  const kit = fs.existsSync(path.join(PROJECTS, name, "src", "toon")) ? "cartoon" : "cinematic";
  if (kit !== info.kit) die(`"${id}" is a ${info.kit} place and ${name} is a ${kit} project. Pick a ${kit} place.`);
  const dest = path.join(film, "places", id);
  if (fs.existsSync(dest)) die(`"${id}" is already in ${name}.`);

  // work out every edit first, so a problem leaves the project untouched
  const typesFile = path.join(film, "types.ts"), filmFile = path.join(film, "Film.tsx");
  let types = readText(typesFile).replace(/\r\n/g, "\n"), stage = readText(filmFile).replace(/\r\n/g, "\n");
  const relative = (from) => (from.startsWith("film/") ? "./" + from.slice(5) : "../" + from).replace(/\.tsx?$/, "");
  const insertAfter = (text, pattern, add, file) => {
    const m = text.match(pattern);
    if (!m) die(`${file} does not look as expected (no "${pattern.source}" line). Nothing was changed.`);
    return text.slice(0, m.index + m[0].length) + add + text.slice(m.index + m[0].length);
  };

  const keys = Object.keys(info.makers);
  const fields = { ...info.world };
  if (kit === "cartoon") for (const k of keys) fields[k] ??= `${k}?: {}`; // set names follow World
  let added = "";
  for (const [field, decl] of Object.entries(fields)) {
    const start = types.search(/export type World = \{/);
    let end = start, depth = 0;
    for (; start >= 0 && end < types.length; end++) { if (types[end] === "{") depth++; else if (types[end] === "}" && --depth === 0) break; }
    const block = types.slice(start, end), have = block.match(new RegExp(`(^|[{;\\n])[ \\t]*${field}\\?:[^;\\n]*`));
    if (!have) added += `\n  ${decl.replace(/;$/, "")};`;
    else if (!have[0].includes(decl.replace(/;$/, ""))) types = types.slice(0, start) + block.replace(have[0], `${have[1]} ${field}?: any`) + types.slice(end); // two places use the same switch name
  }
  types = insertAfter(types, /export type World = \{/, added, "types.ts");
  if (kit === "cinematic") types = insertAfter(types, /export type SetName =/, keys.map((k) => `\n  | "${k}"`).join(""), "types.ts");
  for (const t of info.types) {
    const n = t.match(/type\s+(\w+)/)[1];
    if (!new RegExp(`type\\s+${n}\\b`).test(types)) types = types.replace(/\n*$/, "\n") + `export ${t}\n`;
  }
  for (const [n, from] of info.typeImports) if (!new RegExp(`import[^\\n]*\\b${n}\\b`).test(types)) types = `import type { ${n} } from "${relative(from)}";\n` + types;

  const alias = `${keys[0]}Set`;
  const lines = [`import { ${info.symbol} as ${alias} } from "./places/${id}/${info.entry.replace(/\.tsx?$/, "")}";`,
    ...keys.map((k) => `MAKE.${k} = ${info.makers[k].replace(new RegExp(`\\b${info.symbol}\\b`, "g"), alias)};`)].join(" ");
  stage = insertAfter(stage, /\/\/[^\n]*(ADD A PLACE|>>> PLACES)[^\n]*/, "\n" + lines, "Film.tsx");

  fs.cpSync(path.join(PLACES, id, "files"), dest, { recursive: true });
  fs.writeFileSync(typesFile, types, "utf8");
  fs.writeFileSync(filmFile, stage, "utf8");
  console.log(`ok "${id}" is in ${name}. Set name: ${keys.map((k) => `"${k}"`).join(" or ")}`);
  if (info.example) console.log("A view that works (copy into a shot):\n" + JSON.stringify(info.example));
  console.log(`Then check: node tools/run.mjs ${name} types`);
});
