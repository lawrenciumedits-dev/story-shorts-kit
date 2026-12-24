// Shared by server.mjs (the page) and read.mjs (the agent), so both always agree.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const PROJECTS = path.join(ROOT, 'projects');
export const IDEAS = path.join(ROOT, 'ideas');
export const STEPS = ['Idea', 'Script', 'Look', 'Start frames', 'Voice', 'Animation', 'Review', 'Posting'];
export const WPM = 205;

export const validName = (n) => typeof n === 'string' && /^[A-Za-z0-9][A-Za-z0-9_-]{0,80}$/.test(n);

export function readText(file) {
  try { return fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''); } catch { return null; }
}

// { data, bad }: bad = the file is there but cannot be understood (never save over it).
export function readJson(file, fallback) {
  let raw;
  try { raw = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''); }
  catch (e) { return { data: fallback, bad: e.code !== 'ENOENT' }; }
  if (!raw.trim()) return { data: fallback, bad: false };
  try {
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object' || Array.isArray(data)) return { data: fallback, bad: true };
    return { data, bad: false };
  } catch { return { data: fallback, bad: true }; }
}

// Temp file + rename, so a failed save leaves the old file as it was.
export function writeAtomic(file, text) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
  try {
    fs.writeFileSync(tmp, text, 'utf8');
    for (let i = 0; ; i++) {
      try { fs.renameSync(tmp, file); return; }
      catch (e) {
        // Windows: a virus scanner or editor can hold the file for a moment.
        if (i >= 8 || !['EPERM', 'EBUSY', 'EACCES'].includes(e.code)) throw e;
        Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 60);
      }
    }
  } finally {
    try { fs.rmSync(tmp, { force: true }); } catch { /* nothing to tidy */ }
  }
}

// ---------- script.md ----------
const isHeading = (l) => /^##\s+/.test(l);
const spokenStart = (lines) => lines.findIndex((l) => /^##\s+spoken words\s*:?\s*$/i.test(l));

export const cleanWords = (s) => String(s ?? '').replace(/\r\n?/g, '\n').split('\n').map((l) => l.trimEnd()).join('\n').trim();
export const hashWords = (s) => crypto.createHash('sha256').update(cleanWords(s)).digest('hex').slice(0, 16);
export const countWords = (s) => cleanWords(s).split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

export function parseScript(text) {
  const lines = (text ?? '').split(/\r?\n/);
  const start = spokenStart(lines);
  let words = '';
  if (start >= 0) {
    let end = start + 1;
    while (end < lines.length && !isHeading(lines[end])) end++;
    words = cleanWords(lines.slice(start + 1, end).join('\n'));
  }
  const title = (lines.find((l) => /^#\s+/.test(l)) || '').replace(/^#\s+/, '').trim();
  const logline = (lines.find((l) => /^logline\s*:/i.test(l)) || '').replace(/^logline\s*:/i, '').trim();
  return { title, logline, words, hasSection: start >= 0 };
}

// Changes only the "## Spoken words" part and keeps the file's line endings.
export function replaceWords(text, words) {
  const eol = text.includes('\r\n') ? '\r\n' : '\n';
  const lines = text.split(/\r?\n/);
  const body = cleanWords(words).split('\n');
  const start = spokenStart(lines);
  if (start < 0) return [...lines, '', '## Spoken words', '', ...body, ''].join(eol);
  let end = start + 1;
  while (end < lines.length && !isHeading(lines[end])) end++;
  return [...lines.slice(0, start + 1), '', ...body, '', ...lines.slice(end)].join(eol);
}

// ---------- media ----------
function listFiles(dir, re) {
  let names;
  try { names = fs.readdirSync(dir); } catch { return []; }
  const out = [];
  for (const name of names) {
    if (!re.test(name) || name.startsWith('.')) continue;
    try {
      const st = fs.statSync(path.join(dir, name));
      if (st.isFile() && st.size > 0) out.push({ file: name, mtime: Math.floor(st.mtimeMs), size: st.size });
    } catch { /* it went away */ }
  }
  return out;
}

const frameList = (dir) => listFiles(path.join(dir, 'start-frames'), /^\d+\.(jpe?g|png)$/i)
  .map((f) => ({ ...f, id: f.file.replace(/\.\w+$/, '') }))
  .sort((a, b) => Number(a.id) - Number(b.id));

// One entry per version; the "-phone" copy sits with its full file. Newest first.
function versionList(dir) {
  const map = new Map();
  for (const f of listFiles(path.join(dir, 'out'), /\.mp4$/i)) {
    const phone = /-phone\.mp4$/i.test(f.file);
    const key = f.file.replace(/(-phone)?\.mp4$/i, '');
    const v = map.get(key) || { key, n: Number((key.match(/-v(\d+)$/i) || [])[1] || 0) };
    v[phone ? 'phone' : 'full'] = f;
    map.set(key, v);
  }
  return [...map.values()].map((v) => {
    const main = v.full || v.phone;
    return { n: v.n, file: main.file, mtime: main.mtime, size: main.size, phone: v.full && v.phone ? v.phone.file : null };
  }).sort((a, b) => b.n - a.n || b.mtime - a.mtime);
}

// ---------- is an answer still about what is there now? ----------
const newer = (mtime, at) => !at || mtime > Date.parse(at);

export function scriptStatus(words, d) {
  if (!words) return 'none';
  if (!d || !d.state) return 'open';
  const same = d.hash === hashWords(words);
  if (d.state === 'approved') return same ? 'approved' : 'stale';
  return same ? 'changes' : 'redone';
}

export function frameStatus(frames, d) {
  const per = {};
  for (const f of frames) {
    const p = d?.perFrame?.[f.id];
    if (!p) per[f.id] = 'open';
    else if (newer(f.mtime, p.at || d.at)) per[f.id] = p.state || p.note ? 'redone' : 'open';
    else per[f.id] = p.state === 'ok' ? 'ok' : p.state === 'change' ? 'change' : 'open';
  }
  let state = 'open';
  const all = Object.values(per);
  if (!frames.length) state = 'none';
  else if (all.includes('change')) state = 'changes';
  else if (d?.state === 'approved') state = frames.some((f) => newer(f.mtime, d.at)) ? 'stale' : 'approved';
  else if (d?.state === 'changes') state = frames.some((f) => newer(f.mtime, d.at)) ? 'redone' : 'changes';
  return { state, per };
}

export function videoStatus(versions, d) {
  const top = versions[0];
  if (!top) return 'none';
  if (!d || !d.state) return 'open';
  if (d.file !== top.file || newer(top.mtime, d.at)) return 'older';
  return d.state;
}

// ---------- one project ----------
export function listProjects() {
  let entries;
  try { entries = fs.readdirSync(PROJECTS, { withFileTypes: true }); } catch { return []; }
  return entries.filter((e) => e.isDirectory() && validName(e.name)).map((e) => e.name)
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
}

export function loadProject(name) {
  const dir = path.join(PROJECTS, name);
  const bad = [];
  const json = (file, fallback) => {
    const r = readJson(path.join(dir, file), fallback);
    if (r.bad) bad.push(`${name}/${file}`);
    return r.data;
  };
  const meta = json('project.json', {});
  const decisions = json('decisions.json', {});
  const post = json('posting.json', {});
  const status = json('status.json', null);
  const script = parseScript(readText(path.join(dir, 'script.md')));
  const frames = frameList(dir);
  const versions = versionList(dir);
  const text = (v) => (typeof v === 'string' ? v : '');
  const list = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string' && x.trim()) : []);
  const p = {
    name,
    title: text(meta.title) || script.title || name,
    logline: text(meta.logline) || (/^sample story/i.test(script.logline) ? '' : script.logline),
    // new-video fills script.md with the kit's sample words: nothing to approve until the agent writes.
    sample: meta.stage === 'idea' && /^sample story/i.test(script.logline),
    option: text(meta.option), style: text(meta.style), stage: text(meta.stage), updatedAt: text(meta.updatedAt),
    status: status && status.step ? { step: String(status.step), state: String(status.state ?? ''), at: text(status.at) } : null,
    words: script.words, hash: hashWords(script.words), wordCount: countWords(script.words),
    frames, versions,
    hasVoice: listFiles(path.join(dir, 'public'), /^voice\.(wav|mp3|m4a|aac|ogg|flac)$/i).length > 0,
    posting: { titles: list(post.titles), caption: text(post.caption), hashtags: list(post.hashtags), coverText: list(post.coverText) },
    decisions, bad,
  };
  p.check = {
    script: p.sample ? 'none' : scriptStatus(p.words, decisions.script),
    frames: frameStatus(frames, decisions.frames),
    video: videoStatus(versions, decisions.video),
  };
  p.next = nextThing(p);
  p.step = p.next.step;
  return p;
}

// The one next thing for a video. step is 1..8, or 9 when it is posted.
export function nextThing(p) {
  const n = `project ${p.name}`;
  const make = (step, who, tab, text, say) => ({ step, who, tab, text, say });
  const c = p.check;
  if (p.stage === 'posted') return make(9, 'you', 'ideas', 'Posted. Start your next video with a new idea.', 'Give me new video ideas.');
  if (c.script === 'none') return make(2, 'agent', 'start', 'Ask the agent to write the script.', `Write the script for ${n}.`);
  if (c.script === 'open') return make(2, 'you', 'script', 'Read the script, then Approve it or Ask for changes.', `I answered the script for ${n}. Read my decisions and carry on.`);
  if (c.script === 'changes') return make(2, 'agent', 'script', 'Ask the agent to change the script.', `Change the script for ${n} using my note.`);
  if (c.script === 'redone' || c.script === 'stale') return make(2, 'you', 'script', 'The words changed since your answer. Read them again and approve.', `I answered the script for ${n}. Read my decisions and carry on.`);
  const later = ['review', 'approved'].includes(p.stage) || p.versions.length > 0;
  if (!p.frames.length && !later) {
    return p.style && p.stage !== 'look'
      ? make(4, 'agent', 'frames', 'Ask the agent to make the start frames.', `Make the start frames for ${n}.`)
      : make(3, 'agent', 'start', 'Choose the look with the agent.', `Help me pick a look for ${n}, then make the start frames.`);
  }
  if (p.frames.length) {
    const f = c.frames.state;
    if (f === 'changes') return make(4, 'agent', 'frames', 'Ask the agent to change the frames you marked.', `Change the start frames for ${n} using my notes.`);
    if (f !== 'approved') return make(4, 'you', 'frames', 'Check each start frame, then approve them.', `I answered the start frames for ${n}. Read my decisions and carry on.`);
  }
  if (!p.versions.length) {
    if (p.hasVoice || p.stage === 'animating') return make(6, 'agent', 'start', 'Ask the agent to animate the video.', `Animate ${n} and finish the video.`);
    return make(5, 'agent', 'start', 'Ask the agent for the voice.', `Let's do the voice for ${n}.`);
  }
  if (c.video === 'changes') return make(7, 'agent', 'review', 'Ask the agent to fix the video.', `Fix the video for ${n} using my notes.`);
  if (c.video !== 'approved') return make(7, 'you', 'review', 'Watch the newest video, then Approve it or say what needs changes.', `I answered the video for ${n}. Read my decisions and carry on.`);
  if (!p.posting.titles.length && !p.posting.caption) return make(8, 'agent', 'post', 'Ask the agent for the posting text.', `Write the posting text for ${n}.`);
  return make(8, 'you', 'post', 'Pick a title, copy the text and post the video.', `I posted ${n}. Mark it as posted.`);
}

export function loadIdeas() {
  const bad = [];
  const get = (file, key, fallback) => {
    const r = readJson(path.join(IDEAS, file), {});
    if (r.bad) bad.push(`ideas/${file}`);
    const v = r.data[key ?? ''] ?? (key ? fallback : r.data);
    return v;
  };
  const arr = (v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object' && x.id != null) : []);
  return {
    ideas: arr(get('ideas.json', 'ideas', [])),
    inbox: arr(get('inbox.json', 'items', [])),
    choices: get('choices.json', null, {}),
    bad,
  };
}
