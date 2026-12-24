// The studio page. Run from the package folder:  node studio/server.mjs --open
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  PROJECTS, IDEAS, STEPS, WPM, validName, readText, readJson, writeAtomic, hashWords, cleanWords,
  replaceWords, listProjects, loadProject, loadIdeas,
} from './lib.mjs';

const PAGE = path.join(path.dirname(fileURLToPath(import.meta.url)), 'page');
const FILES = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/app.js': ['app.js', 'text/javascript; charset=utf-8'],
  '/app.css': ['app.css', 'text/css; charset=utf-8'],
};
const MEDIA = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.mp4': 'video/mp4' };
let port = 4321;

class Refuse extends Error { constructor(code, msg) { super(msg); this.code = code; } }

const now = () => new Date().toISOString();
const str = (v, max = 4000) => String(v ?? '').slice(0, max);
const oneOf = (v, list) => { if (!list.includes(v)) throw new Refuse(400, 'That choice is not known.'); return v; };

// Read, change one thing, write. All synchronous, so two saves cannot mix.
function update(file, fallback, change) {
  const { data, bad } = readJson(file, fallback);
  if (bad) throw new Refuse(409, `${path.basename(file)} is damaged. Ask the agent to fix it.`);
  change(data);
  writeAtomic(file, JSON.stringify(data, null, 2) + '\n');
}

function project(body) {
  if (!validName(body.project) || !listProjects().includes(body.project)) throw new Refuse(404, 'That video was not found.');
  const p = loadProject(body.project);
  p.dir = path.join(PROJECTS, p.name);
  p.save = (change) => update(path.join(p.dir, 'decisions.json'), {}, change);
  return p;
}

const actions = {
  'idea-add'(b) {
    const text = str(b.text).trim();
    if (!text) throw new Refuse(400, 'Write your idea first.');
    const option = oneOf(b.option, ['stickman', 'blocky']);
    update(path.join(IDEAS, 'inbox.json'), { items: [] }, (d) => {
      d.items = Array.isArray(d.items) ? d.items : [];
      d.items.push({ id: 'me-' + crypto.randomUUID().slice(0, 8), text, option, at: now() });
    });
  },
  'idea-remove'(b) {
    update(path.join(IDEAS, 'inbox.json'), { items: [] }, (d) => {
      d.items = (Array.isArray(d.items) ? d.items : []).filter((i) => i && i.id !== b.id);
    });
  },
  'idea-choice'(b) {
    const id = str(b.id, 200);
    if (!loadIdeas().ideas.some((i) => String(i.id) === id)) throw new Refuse(404, 'That idea is no longer in the list.');
    const state = oneOf(b.state, ['keep', 'drop', '']);
    update(path.join(IDEAS, 'choices.json'), {}, (d) => {
      Object.defineProperty(d, id, { value: { state, note: str(b.note), at: now() }, enumerable: true, writable: true, configurable: true });
    });
  },
  'script-words'(b) {
    const p = project(b);
    const file = path.join(p.dir, 'script.md');
    const text = readText(file);
    if (text == null) throw new Refuse(409, 'There is no script file yet.');
    if (p.sample) throw new Refuse(409, 'The script is not written yet.');
    const words = cleanWords(str(b.words, 20000));
    if (!words) throw new Refuse(400, 'The words are empty.');
    if (/^##\s/m.test(words)) throw new Refuse(400, 'A line cannot start with ##.');
    if (b.baseHash !== p.hash) throw new Refuse(409, 'The words were changed somewhere else. Check them first.');
    writeAtomic(file, replaceWords(text, words));
    return { hash: hashWords(words) };
  },
  'script-decision'(b) {
    const p = project(b);
    if (p.sample) throw new Refuse(409, 'The script is not written yet.');
    const state = oneOf(b.state, ['approved', 'changes']);
    if (!p.words) throw new Refuse(409, 'There are no words to answer yet.');
    if (b.hash !== p.hash) throw new Refuse(409, 'The words just changed. Read them again.');
    const note = str(b.note).trim();
    if (state === 'changes' && !note) throw new Refuse(400, 'Write what to change first.');
    p.save((d) => { d.script = { state, note, hash: p.hash, at: now() }; });
  },
  frame(b) {
    const p = project(b);
    const f = p.frames.find((x) => x.id === b.frame);
    if (!f) throw new Refuse(404, 'That frame is not there now.');
    if (f.mtime !== b.mtime) throw new Refuse(409, 'This frame was just remade. Look at it again.');
    const state = oneOf(b.state, ['ok', 'change', '']);
    p.save((d) => {
      const fr = d.frames || (d.frames = { state: '', note: '', perFrame: {}, at: '' });
      fr.perFrame = fr.perFrame || {};
      fr.perFrame[f.id] = { state, note: str(b.note), at: now() };
      const per = p.frames.map((x) => (x.id === f.id ? state : p.check.frames.per[x.id]));
      if (per.includes('change')) { fr.state = 'changes'; fr.at = now(); }
      else if (per.every((s) => s === 'ok')) { fr.state = 'approved'; fr.at = now(); }
      else { fr.state = ''; fr.at = now(); }
    });
  },
  'frames-all'(b) {
    const p = project(b);
    if (!p.frames.length) throw new Refuse(409, 'There are no frames yet.');
    const seen = b.seen || {};
    if (p.frames.length !== Object.keys(seen).length || p.frames.some((f) => seen[f.id] !== f.mtime)) {
      throw new Refuse(409, 'The frames just changed. Look at them again.');
    }
    p.save((d) => {
      const at = now();
      const old = d.frames?.perFrame || {};
      const perFrame = {};
      for (const f of p.frames) perFrame[f.id] = { state: 'ok', note: old[f.id]?.note || '', at };
      d.frames = { state: 'approved', note: str(d.frames?.note), perFrame, at };
    });
  },
  video(b) {
    const p = project(b);
    const top = p.versions[0];
    if (!top || top.file !== b.file || top.mtime !== b.mtime) throw new Refuse(409, 'There is a newer video. Watch that one.');
    const state = oneOf(b.state, ['approved', 'changes', '']);
    const note = str(b.note, 20000).trim();
    if (state === 'changes' && !note) throw new Refuse(400, 'Write what needs changing first.');
    p.save((d) => { d.video = { state, note, file: top.file, at: now() }; });
  },
  posting(b) {
    const p = project(b);
    if (!p.posting.titles.includes(b.title)) throw new Refuse(409, 'That title is no longer in the list.');
    p.save((d) => { d.posting = { title: b.title, at: now() }; });
  },
};

function send(res, code, body, type = 'application/json; charset=utf-8') {
  res.writeHead(code, {
    'Content-Type': type, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'self'; img-src 'self' data:; frame-ancestors 'none'",
  });
  res.end(res.req.method === 'HEAD' ? undefined : body);
}
const sendJson = (res, code, obj) => send(res, code, JSON.stringify(obj));

function media(req, res, parts) {
  const [name, kind, file] = parts;
  const sub = { frames: 'start-frames', out: 'out' }[kind];
  const type = MEDIA[path.extname(file || '').toLowerCase()];
  if (parts.length !== 3 || !validName(name) || !sub || !type || /[\\/:\0]/.test(file) || file.startsWith('.')) return sendJson(res, 404, { error: 'Not found' });
  if ((kind === 'out') !== (type === 'video/mp4')) return sendJson(res, 404, { error: 'Not found' });
  let real, st;
  try {
    const base = fs.realpathSync(path.join(PROJECTS, name));
    real = fs.realpathSync(path.join(base, sub, file));
    if (!real.startsWith(base + path.sep)) throw new Error('outside');
    st = fs.statSync(real);
    if (!st.isFile()) throw new Error('not a file');
  } catch { return sendJson(res, 404, { error: 'Not found' }); }

  const head = { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' };
  let start = 0, end = st.size - 1, code = 200;
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
  if (m && (m[1] || m[2])) {
    if (!m[1]) start = Math.max(0, st.size - Number(m[2]));
    else { start = Number(m[1]); if (m[2]) end = Math.min(end, Number(m[2])); }
    if (start > end || start >= st.size || (!m[1] && Number(m[2]) === 0)) {
      res.writeHead(416, { 'Content-Range': `bytes */${st.size}` });
      return res.end();
    }
    code = 206;
    head['Content-Range'] = `bytes ${start}-${end}/${st.size}`;
  }
  head['Content-Length'] = Math.max(0, end - start + 1);
  res.writeHead(code, head);
  if (req.method === 'HEAD' || st.size === 0) return res.end();
  const stream = fs.createReadStream(real, { start, end });
  stream.on('error', () => res.destroy());
  res.on('close', () => stream.destroy()); // let go of the file, so a new render can replace it
  stream.pipe(res);
}

function handle(req, res) {
  const okHosts = [`localhost:${port}`, `127.0.0.1:${port}`];
  const { host, origin } = req.headers;
  if (!okHosts.includes(String(host).toLowerCase())) return sendJson(res, 403, { error: 'Open the studio with its localhost address.' });
  if (origin !== undefined && !okHosts.map((h) => `http://${h}`).includes(origin)) return sendJson(res, 403, { error: 'Request from another site refused.' });

  const raw = req.url.split('?')[0];
  if (req.method === 'GET' || req.method === 'HEAD') {
    if (Object.hasOwn(FILES, raw)) {
      const [file, type] = FILES[raw];
      return send(res, 200, fs.readFileSync(path.join(PAGE, file)), type);
    }
    if (raw === '/api/state') {
      return sendJson(res, 200, { steps: STEPS, wpm: WPM, ideas: loadIdeas(), projects: listProjects().map(loadProject) });
    }
    if (raw.startsWith('/media/')) {
      let parts;
      try { parts = raw.slice(7).split('/').map(decodeURIComponent); } catch { return sendJson(res, 400, { error: 'Bad address' }); }
      return media(req, res, parts);
    }
    return sendJson(res, 404, { error: 'Not found' });
  }

  const name = raw.startsWith('/api/') ? raw.slice(5) : '';
  if (req.method !== 'POST' || !Object.hasOwn(actions, name)) return sendJson(res, 404, { error: 'Not found' });
  if (!String(req.headers['content-type']).startsWith('application/json')) return sendJson(res, 415, { error: 'Wrong kind of request.' });
  const chunks = [];
  let size = 0;
  req.on('data', (c) => { size += c.length; if (size > 200000) req.destroy(); else chunks.push(c); });
  req.on('end', () => {
    try {
      let body;
      try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { throw new Refuse(400, 'Bad request.'); }
      if (!body || typeof body !== 'object') throw new Refuse(400, 'Bad request.');
      sendJson(res, 200, { ok: true, ...actions[name](body) });
    } catch (e) {
      if (e instanceof Refuse) return sendJson(res, e.code, { error: e.message });
      console.error(`Could not save: ${e.message}`);
      sendJson(res, 500, { error: 'The file could not be written. Your old answer is kept.' });
    }
  });
}

function openBrowser(url) {
  const [cmd, args] = process.platform === 'win32' ? ['rundll32', ['url.dll,FileProtocolHandler', url]]
    : process.platform === 'darwin' ? ['open', [url]] : ['xdg-open', [url]];
  const child = spawn(cmd, args, { stdio: 'ignore', detached: true });
  child.on('error', () => console.log(`Open this address yourself: ${url}`));
  child.unref();
}

const server = http.createServer((req, res) => {
  try { handle(req, res); }
  catch (e) { console.error(e.message); if (!res.headersSent) sendJson(res, 500, { error: 'Something went wrong.' }); else res.destroy(); }
});
server.on('error', (e) => {
  // Port taken (or reserved by Windows): try the next one.
  if (['EADDRINUSE', 'EACCES'].includes(e.code) && port < 4421) { port++; server.listen(port, '127.0.0.1'); return; }
  console.error(`The studio could not start: ${e.message}`);
  process.exit(1);
});
server.on('listening', () => {
  const url = `http://localhost:${port}`;
  console.log(`Studio is running at ${url}\nKeep this window open. Press Ctrl+C to stop.`);
  if (process.argv.includes('--open')) openBrowser(url);
});
server.listen(port, '127.0.0.1');
