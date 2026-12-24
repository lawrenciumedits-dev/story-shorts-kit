// Shared step bodies: film (in parts, resumable), patch, frames, still, sheet, finish, types, check.
// A kit's scripts/<step>.mjs is a few lines that call these with the things only that kit knows.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { ENGINE, die, engine, findBrowser, ffmpeg, ffprobe, videoFrames, readJson, writeJson, importTs, run, capture, python, useTmp, setStatus, childEnv } from "./lib.mjs";

export const timing = (root) => {
  const f = path.join(root, "data", "timing.json");
  if (!fs.existsSync(f)) die("No data/timing.json yet. Run the guess step (no voice yet) or the words step (with a voice).");
  return readJson(f);
};

// ---------------------------------------------------------------- the browser and the bundle
const renderOpts = () => ({ browserExecutable: findBrowser(), chromiumOptions: { gl: process.env.STORY_GL || "angle" }, chromeMode: "chrome-for-testing", timeoutInMilliseconds: 180000 });
/** bundle the film once and hand out fresh browsers. fn({ renderer, serveUrl, opts, openBrowser, log }) */
export const withFilm = async (root, fn, entry = "src/film/index.tsx") => {
  const { bundle } = engine("@remotion/bundler"), renderer = engine("@remotion/renderer");
  const opts = renderOpts();
  if (!opts.browserExecutable) { console.log("No Chrome or Edge found: getting the render browser (first time only)..."); await renderer.ensureBrowser({ chromeMode: "chrome-for-testing" }); }
  console.log("Preparing the film...");
  const serveUrl = await bundle({ entryPoint: path.join(root, entry), publicDir: path.join(root, "public"), enableCaching: false });
  const seen = new Set();
  const log = (l) => {
    let msg = null;
    if (l.text.startsWith("CHK|")) { if (/sliced|"fault"/.test(l.text) || /"faceCut":\["|"captionOnFace":[1-9]|"edgeFaces":\["/.test(l.text)) msg = "look: " + l.text.slice(4, 400); }
    else if (l.text.startsWith("CAM|")) { const d = JSON.parse(l.text.slice(4)); if (d.inside) msg = `CAMERA INSIDE ${d.inside} in ${d.id}`; }
    else if (l.type === "error") msg = "[browser] " + l.text.slice(0, 700);
    if (msg && !seen.has(msg)) { seen.add(msg); console.log(msg); }
  };
  const open = async () => renderer.openBrowser("chrome", opts);
  const close = (b) => Promise.race([b.close({ silent: true }), new Promise((r) => setTimeout(r, 8000))]);
  try { return await fn({ renderer, serveUrl, opts, open, close, log }); }
  finally { fs.rmSync(serveUrl, { recursive: true, force: true }); }
};

// ---------------------------------------------------------------- film: one file per shot in tmp/parts
const walk = (d) => (fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)])) : []).sort();
/** everything the picture depends on: the code, the data, the fonts and pictures (not the sound) */
const fingerprint = (root, props) => {
  const h = crypto.createHash("sha1").update(JSON.stringify(props));
  for (const f of [...walk(path.join(root, "src")), ...walk(path.join(root, "data")), ...walk(path.join(root, "public")).filter((f) => !/\.(wav|mp3|m4a|aac|ogg|flac|opus|mp4|mov|webm)$/i.test(f))])
    h.update(path.relative(root, f).split(path.sep).join("/")).update(fs.readFileSync(f));
  return h.digest("hex");
};
const goodPart = (file, shot) => { try { return fs.existsSync(file) && videoFrames(file) === shot.to - shot.from; } catch { return false; } };

/** props = the kit's own input props. only = shot ids to redo (patch); the other parts are then kept as they are */
export const film = async (root, { props = {}, only = null } = {}) => {
  const T = timing(root), dir = path.join(root, "tmp", "parts"), manifest = path.join(dir, "parts.json");
  useTmp(root); fs.mkdirSync(dir, { recursive: true });
  const inputProps = { rw: 1080, n: 4, q: 1.5, captions: true, ...props }, key = fingerprint(root, inputProps);
  let done = {}; try { done = readJson(manifest); } catch {}
  const file = (s) => path.join(dir, `${s.id}.mp4`);
  if (only) {
    const lost = T.shots.filter((s) => !only.includes(s.id) && !goodPart(file(s), s)).map((s) => s.id);
    if (lost.length) die(`Cannot patch: ${lost.join(", ")} have no matching part (never rendered, or the timing changed). Run the film step instead.`);
    for (const s of T.shots) done[s.id] = only.includes(s.id) ? null : key;
  }
  const todo = T.shots.filter((s) => done[s.id] !== key || !goodPart(file(s), s));
  const total = T.shots.reduce((a, s) => a + s.to - s.from, 0), t0 = Date.now();
  let made = total - todo.reduce((a, s) => a + s.to - s.from, 0);
  if (todo.length < T.shots.length) console.log(`Keeping ${T.shots.length - todo.length} finished shot(s), rendering ${todo.length}.`);
  writeJson(manifest, done);
  if (todo.length) await withFilm(root, async ({ renderer, serveUrl, opts, open, close, log }) => {
    let browser = null, used = 0;
    try {
      for (const [i, s] of todo.entries()) {
        const len = s.to - s.from;
        for (let attempt = 1; ; attempt++) {
          try {
            if (browser && used > 300) { await close(browser); browser = null; } // a fresh browser now and then keeps the memory small
            if (!browser) { browser = await open(); used = 0; }
            const common = { serveUrl, inputProps, puppeteerInstance: browser, onBrowserLog: log, ...opts };
            const composition = await renderer.selectComposition({ id: "Film", ...common });
            const tmpOut = path.join(dir, `${s.id}.partial.mp4`);
            await renderer.renderMedia({ composition, codec: "h264", crf: 16, imageFormat: "jpeg", jpegQuality: 97, colorSpace: "bt709", muted: true, concurrency: 1, frameRange: len > 1 ? [s.from, s.to - 1] : s.from, outputLocation: tmpOut, ...common });
            fs.renameSync(tmpOut, file(s));
            used += len;
            break;
          } catch (e) {
            if (browser) { await close(browser); browser = null; }
            if (attempt >= 2) throw e;
            console.log(`${s.id}: the browser stopped, trying once more...`);
          }
        }
        done[s.id] = key; writeJson(manifest, done); made += len;
        const pct = Math.round((made / total) * 100);
        console.log(`${s.id} done (${i + 1} of ${todo.length}), ${pct}% of the film, ${Math.round((Date.now() - t0) / 1000)} s so far`);
        setStatus(root, only ? "patch" : "film", `running ${pct}%`);
      }
    } finally { if (browser) await close(browser); }
  });
  for (const s of T.shots) if (!goodPart(file(s), s)) die(`${s.id} has the wrong number of frames. Delete the folder tmp/parts and run the film step again.`);
  fs.writeFileSync(path.join(dir, "list.txt"), T.shots.map((s) => `file '${s.id}.mp4'`).join("\n") + "\n", "utf8");
  ffmpeg(["-f", "concat", "-safe", "0", "-i", "list.txt", "-map", "0:v", "-c", "copy", path.join(root, "tmp", "picture.mp4")], { cwd: dir });
  console.log(`ok tmp/picture.mp4 (${videoFrames(path.join(root, "tmp", "picture.mp4"))} frames)`);
};

/** patch S03            or  patch 40 90 [200 260 ...]  (frame numbers): re-render the shots that hold them */
export const patch = async (root, args, opts) => {
  const T = timing(root), ids = new Set();
  const usage = "Usage: patch <shot> [shot ...]   or   patch <from> <to> [<from> <to> ...]   (frame numbers)";
  if (!args.length) die(usage);
  const words = args.flatMap((a) => a.split(",")).filter(Boolean);
  if (words.every((w) => /^\d+$/.test(w))) {
    if (words.length % 2) die(usage);
    for (let i = 0; i < words.length; i += 2) for (const s of T.shots) if (s.from <= +words[i + 1] && s.to - 1 >= +words[i]) ids.add(s.id);
  } else for (const w of words) { if (!T.shots.some((s) => s.id === w)) die(`There is no shot ${w}. ${usage}`); ids.add(w); }
  if (!ids.size) die("No shot holds those frames.");
  console.log("Rendering again: " + [...ids].join(" "));
  await film(root, { ...opts, only: [...ids] });
};

// ---------------------------------------------------------------- stills
/** list = [{id, opt, at (seconds in the shot)}] ; props(list, frames) = the kit's input props */
const stills = async (root, list, outDir, props, scale) => {
  const T = timing(root);
  const frames = list.map((m) => { const s = T.shots.find((x) => x.id === m.id); if (!s) die(`There is no shot ${m.id}`); return Math.max(s.from, Math.min(s.to - 1, s.from + Math.round(m.at * T.fps))); });
  fs.rmSync(outDir, { recursive: true, force: true }); fs.mkdirSync(outDir, { recursive: true });
  const inputProps = { frames, rw: 1080, q: 1, captions: true, ...props(list) };
  await withFilm(root, async ({ renderer, serveUrl, opts, open, close, log }) => {
    for (let attempt = 1; ; attempt++) {
      const browser = await open();
      try {
        const common = { serveUrl, inputProps, puppeteerInstance: browser, onBrowserLog: log, ...opts };
        const composition = await renderer.selectComposition({ id: "Film", ...common });
        await renderer.renderFrames({ composition, outputDir: outDir, imageFormat: "jpeg", jpegQuality: 92, scale, concurrency: 1, onStart: () => {}, onFrameUpdate: () => {}, ...common });
        break;
      } catch (e) {
        if (attempt >= 2 || !/ran out of memory|picture lost|Target closed|crash/i.test(String(e?.message))) throw e; // a mistake in the story is told at once
        console.log("The browser stopped, trying once more...");
        fs.rmSync(outDir, { recursive: true, force: true }); fs.mkdirSync(outDir, { recursive: true });
      } finally { await close(browser); }
    }
  });
  const got = fs.readdirSync(outDir).filter((f) => f.endsWith(".jpeg")).sort((a, b) => +a.match(/(\d+)\.jpeg$/)[1] - +b.match(/(\d+)\.jpeg$/)[1]);
  if (got.length !== list.length) die(`Expected ${list.length} pictures, got ${got.length}`);
  return got.map((f, i) => { const to = path.join(outDir, `k${String(i).padStart(3, "0")}.jpg`); fs.renameSync(path.join(outDir, f), to); return to; });
};
/** tile pictures into one, 5 across */
const tile = (files, out, width) => {
  const dir = path.join(path.dirname(files[0]), "tile"); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  files.forEach((f, i) => fs.copyFileSync(f, path.join(dir, `t${String(i).padStart(3, "0")}.jpg`)));
  const cols = Math.min(5, files.length);
  ffmpeg(["-framerate", "1", "-i", path.join(dir, "t%03d.jpg"), "-vf", `scale=${width}:-2,tile=${cols}x${Math.ceil(files.length / cols)}:padding=6:color=black`, "-frames:v", "1", "-update", "1", "-q:v", "3", out]);
  fs.rmSync(dir, { recursive: true, force: true });
};
/** "S01,S02B,S03@1.5" -> wanted pictures. all = the kit's list [{id, opt:"A"|"B"|"C", at}] */
const pick = (all, spec) => {
  if (!spec.length) return all.filter((m) => m.opt === "A");
  return spec.join(",").split(",").filter(Boolean).map((q) => {
    const m = q.match(/^(\w{3})([A-Z])?(?:@([\d.]+))?$/); if (!m) die(`Write shots like S01, S02B or S03@1.5 (got "${q}")`);
    const [, id, opt, at] = m, hit = all.find((x) => x.id === id && x.opt === (opt ?? "A")) ?? (opt === "F" ? { id, opt, at: 0 } : null);
    if (!hit) die(`There is no ${q} in the shots`);
    return at === undefined ? hit : { ...hit, at: +at };
  });
};
/** the start frames: start-frames/NN.jpg, full size, NN = the shot number */
export const frames = async (root, { args, moments, props }) => {
  useTmp(root);
  const list = pick(await moments(), args), tmp = path.join(root, "tmp", "frames"), out = path.join(root, "start-frames");
  const files = await stills(root, list, tmp, props, 1);
  fs.mkdirSync(out, { recursive: true });
  if (!args.length) for (const f of fs.readdirSync(out)) if (/^\d+\.jpg$/.test(f)) fs.rmSync(path.join(out, f));
  files.forEach((f, i) => { const n = list[i].id.replace(/^\D+/, "") || String(i + 1); fs.copyFileSync(f, path.join(out, `${n}.jpg`)); });
  console.log(`ok ${files.length} start frame(s) in start-frames/`);
};
/** quick look, small: still S01,S02B@1  -> tmp/still/sheet.jpg ; a shot with no @ time and letter F = 5 moments */
export const still = async (root, { args, moments, props }) => {
  useTmp(root);
  if (!args.length) die("Usage: still S01,S02B@1.5,S03F");
  const T = timing(root), all = await moments();
  const list = pick(all, args).flatMap((m) => {
    const s = T.shots.find((x) => x.id === m.id);
    if (m.opt !== "F" || args.join(",").includes(m.id + "F@") || !s) return [m];
    return [0, 1, 2, 3, 4].map((k) => ({ ...m, at: (k * (s.to - s.from - 1)) / 4 / T.fps }));
  });
  const files = await stills(root, list, path.join(root, "tmp", "still"), props, 0.35);
  tile(files, path.join(root, "tmp", "still", "sheet.jpg"), 378);
  console.log("ok tmp/still/sheet.jpg");
};
export const sheet = async (root) => {
  const dir = path.join(root, "start-frames");
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => /^\d+\.jpg$/.test(f)).sort((a, b) => parseInt(a) - parseInt(b)).map((f) => path.join(dir, f)) : [];
  if (!files.length) die("No start frames yet. Run the frames step first.");
  useTmp(root);
  const work = path.join(root, "tmp", "sheet"); fs.mkdirSync(work, { recursive: true });
  const copies = files.map((f) => { const to = path.join(work, path.basename(f)); fs.copyFileSync(f, to); return to; });
  tile(copies, path.join(dir, "sheet.jpg"), 360);
  console.log(`ok start-frames/sheet.jpg (${files.length} frames, 5 across)`);
};

// ---------------------------------------------------------------- finish
export const versions = (root) => {
  const name = path.basename(root), out = path.join(root, "out");
  return (fs.existsSync(out) ? fs.readdirSync(out) : []).map((f) => f.match(/^(.*)-v(\d+)(-phone)?\.mp4$/)).filter((m) => m && m[1] === name).map((m) => +m[2]);
};
export const finish = async (root) => {
  const T = timing(root), name = path.basename(root), picture = path.join(root, "tmp", "picture.mp4"), mix = path.join(root, "public", "mix.wav");
  if (!fs.existsSync(picture)) die("No tmp/picture.mp4 yet. Run the film step first.");
  if (!fs.existsSync(mix)) die("No public/mix.wav yet. Run the sound step first.");
  if (videoFrames(picture) !== T.frames) die("The picture and data/timing.json do not have the same length. Run the film step again.");
  const sec = T.frames / T.fps;
  if (Math.abs(parseFloat(ffprobe(["-show_entries", "format=duration", "-of", "csv=p=0", mix])) - sec) > 0.1) die("The sound and data/timing.json do not have the same length. Run the sound step again.");
  if (T.voice === "none") console.log("NOTE: there is no voice yet (guessed times). This file is a draft, do not post it.");
  const N = Math.max(0, ...versions(root)) + 1, out = path.join(root, "out"), tmp = useTmp(root, "finish");
  fs.mkdirSync(out, { recursive: true });
  const big = path.join(out, `${name}-v${N}.mp4`), phone = path.join(out, `${name}-v${N}-phone.mp4`), bigTmp = path.join(tmp, "big.mp4"), phoneTmp = path.join(tmp, "phone.mp4");
  ffmpeg(["-i", picture, "-i", mix, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-bsf:v", "h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1", "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", bigTmp]);
  const rate = Math.max(300, Math.min(2900, Math.floor((27 * 8000) / sec - 180))); // kbit/s that keeps the phone file under 30 MB
  const video = ["-i", bigTmp, "-vf", "scale=720:1280:flags=lanczos", "-c:v", "libx264", "-preset", "slow", "-b:v", `${rate}k`, "-maxrate", `${Math.round(rate * 1.8)}k`, "-bufsize", `${rate * 3}k`, "-pix_fmt", "yuv420p", "-passlogfile", path.join(tmp, "pass")];
  console.log("Making the small phone copy...");
  ffmpeg([...video, "-pass", "1", "-an", "-f", "null", "-"]);
  ffmpeg([...video, "-pass", "2", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", phoneTmp]);
  if (fs.statSync(phoneTmp).size >= 30e6) die("The phone copy came out over 30 MB. Make the video shorter.");
  fs.renameSync(bigTmp, big); fs.renameSync(phoneTmp, phone);
  for (const f of [big, phone]) console.log(`ok out/${path.basename(f)}  ${(fs.statSync(f).size / 1e6).toFixed(1)} MB`);
};

// ---------------------------------------------------------------- types and checks
export const types = async (root) => {
  await run(process.execPath, [path.join(ENGINE, "node_modules", "typescript", "bin", "tsc"), "--noEmit", "-p", path.join(root, "tsconfig.json")], { cwd: root });
  console.log("ok types");
};

/** script.json words == the "## Spoken words" part of script.md */
const scriptCheck = (root) => {
  const md = path.join(root, "script.md");
  if (!fs.existsSync(md)) return ["SKIP script words: there is no script.md"];
  const spoken = fs.readFileSync(md, "utf8").split(/^## Spoken words\s*$/m)[1]?.split(/^## /m)[0]?.split(/\s+/).filter(Boolean);
  if (!spoken) return ["SKIP script words: script.md has no '## Spoken words' part"];
  const have = readJson(path.join(root, "data", "script.json")).flatMap((s) => s.text.split(/\s+/).filter(Boolean));
  const i = spoken.findIndex((w, k) => w !== have[k]);
  if (i < 0 && spoken.length === have.length) return [`PASS script words: ${have.length} words, the same as script.md`];
  const k = i < 0 ? spoken.length : i;
  return [`FAIL script words: data/script.json differs from script.md at word ${k + 1} (script.md "${spoken[k] ?? "(end)"}", script.json "${have[k] ?? "(end)"}")`];
};

/** one PASS / FAIL / SKIP list: script, framing, the finished file, the soundtrack. opt = which shots the film uses */
export const check = async (root, { framing }) => {
  const T = timing(root), name = path.basename(root), N = Math.max(0, ...versions(root));
  if (!N) die("Nothing to check yet: run the finish step first.");
  useTmp(root);
  const lines = [...scriptCheck(root)];
  lines.push(...(await framing()));
  const file = path.join(root, "out", `${name}-v${N}.mp4`);
  const phone = path.join(root, "out", `${name}-v${N}-phone.mp4`);
  if (fs.existsSync(phone)) lines.push(`${fs.statSync(phone).size < 30e6 ? "PASS" : "FAIL"} phone copy size: ${(fs.statSync(phone).size / 1e6).toFixed(1)} MB (limit 30)`);
  const log = [];
  const py = (script, args, what) => {
    console.log(`Checking ${what}...`);
    const r = capture(python(), [path.join(root, "scripts", script), ...args], { cwd: root, env: childEnv(root) });
    log.push(`== ${script}\n${r.stdout}${r.stderr}`);
    const got = r.stdout.split("\n").filter((l) => /^(PASS|FAIL|SKIP)/.test(l));
    if (r.status !== 0 && !got.some((l) => l.startsWith("FAIL"))) got.push(`FAIL ${what}: ${(r.stderr.trim().split("\n").pop() || "the check did not run")}`);
    lines.push(...got);
  };
  py("check-film.py", [file, "all"], "the video file");
  py("sound-check.py", [], "the soundtrack");
  if (T.voice === "none") lines.push("FAIL voice: there is no voice yet (guessed times)");
  fs.writeFileSync(path.join(root, "tmp", "check.log"), log.join("\n") + "\n", "utf8");
  console.log(`\nChecked out/${name}-v${N}.mp4`);
  for (const l of lines) console.log(l);
  const fails = lines.filter((l) => l.startsWith("FAIL")).length;
  console.log(fails ? `\n${fails} FAIL. Details: tmp/check.log` : "\nAll checks pass. Still look at the video yourself.");
  if (fails) die(`${fails} check(s) failed`);
};
