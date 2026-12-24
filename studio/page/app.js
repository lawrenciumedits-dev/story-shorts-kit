'use strict';
// Text from files is only ever added as text, never as HTML.
const $ = (s) => document.querySelector(s);
const TABS = [['start', 'Start'], ['ideas', 'Ideas'], ['script', 'Script'], ['frames', 'Frames'], ['review', 'Review'], ['post', 'Posting']];
let data = null;
let tab = TABS.some(([k]) => k === location.hash.slice(1)) ? location.hash.slice(1) : 'start';
let chosen = localStorage.getItem('video') || '';
let watching = '';           // version picked in Review ('' = newest)
let option = localStorage.getItem('option') || 'stickman';
const drafts = new Map();    // typed but not saved yet
const editing = new Set();   // projects whose words editor is open

function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat(9).filter((c) => c != null && c !== false && c !== ''));
  return el;
}
const btn = (label, onclick, attrs) => h('button', { type: 'button', onclick, ...attrs }, label);
const card = (...kids) => h('section', { class: 'card' }, ...kids);
const empty = (text, say) => card(h('p', {}, text), say && sayBox(say));

// ---------- messages, copy, save ----------
let toastTimer;
function toast(text, ms = 3000) {
  $('#toast').textContent = text;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { $('#toast').textContent = ''; }, ms);
}
async function copy(text) {
  try { await navigator.clipboard.writeText(text); }
  catch {
    const t = h('textarea', {}); t.value = text; document.body.append(t); t.select();
    const ok = document.execCommand('copy'); t.remove();
    if (!ok) return toast('Could not copy. Select the text and copy it.', 5000);
  }
  toast('Copied');
}
const copyBtn = (text, label = 'Copy') => btn(label, () => copy(text));
const sayBox = (say) => h('div', { class: 'say' }, h('p', { class: 'small' }, 'Copy this into the Antigravity chat:'), h('p', {}, h('strong', {}, say)), copyBtn(say, 'Copy sentence'));

async function save(action, body) {
  let answer;
  try {
    const r = await fetch('/api/' + action, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    answer = await r.json();
    if (!r.ok) throw new Error(answer.error || 'Try again.');
  } catch (e) {
    toast('Not saved. ' + (e instanceof TypeError ? 'The studio cannot be reached.' : e.message), 7000);
    refresh();
    return null;
  }
  toast('Saved');
  await refresh();
  return answer;
}

// A text field whose typing survives refreshes, tab changes and failed saves.
function field(key, saved, attrs) {
  const el = h(attrs?.input ? 'input' : 'textarea', { ...attrs, input: null, type: attrs?.input ? 'text' : null });
  el.value = drafts.has(key) ? drafts.get(key).value : saved;
  el.addEventListener('input', () => {
    if (el.value === saved) drafts.delete(key); else drafts.set(key, { ...drafts.get(key), value: el.value });
    render();
  });
  return el;
}
const valueOf = (key, saved) => (drafts.has(key) ? drafts.get(key).value : saved);
// Forget a draft only if he has not typed more while it was saving.
const saved = (key, sent) => { if (drafts.get(key)?.value === sent) drafts.delete(key); render(); };
window.addEventListener('beforeunload', (e) => { if (drafts.size) e.preventDefault(); });

// ---------- blocks: only what changed is rebuilt ----------
// A block is [key, signature, build]. A block holding the text box in use waits until he leaves it.
function paint(parent, blocks) {
  const old = new Map([...parent.children].map((c) => [c.dataset.key, c]));
  let at = parent.firstElementChild;
  for (const [key, sig, build] of blocks) {
    const s = JSON.stringify(sig);
    let node = old.get(key);
    old.delete(key);
    if (!node || node.dataset.sig !== s) {
      const a = document.activeElement;
      if (node && a && node.contains(a) && a.matches('textarea, input')) {
        // keep the box he is typing in
      } else {
        const fresh = h('div', {}, build());
        fresh.dataset.key = key; fresh.dataset.sig = s;
        if (node) {
          const i = node.contains(a) ? [...node.querySelectorAll('button')].indexOf(a) : -1;
          if (node === at) at = fresh;
          node.replaceWith(fresh);
          if (i >= 0) fresh.querySelectorAll('button')[i]?.focus();
        }
        node = fresh;
      }
    }
    if (node === at) at = at.nextElementSibling;
    else parent.insertBefore(node, at);
  }
  for (const n of old.values()) n.remove();
}

const project = () => data.projects.find((p) => p.name === chosen);
const stepName = (p) => (p.step > 8 ? 'Posted' : `Step ${p.step} of 8: ${data.steps[p.step - 1]}`);
function go(to, name) {
  if (name) { chosen = name; localStorage.setItem('video', name); watching = ''; }
  tab = to; location.hash = to; render(); window.scrollTo(0, 0);
}

// ---------- tabs ----------
const STEP_HELP = [
  'Write your idea, then keep one.',
  'The agent writes it. You approve it.',
  'Pick how the video looks.',
  'Still pictures of each scene. You approve them.',
  'Record or make the voice.',
  'The agent builds the moving video.',
  'Watch it. Approve or ask for changes.',
  'Copy the title and caption, then post.',
];

function startTab() {
  const p = project();
  let next;
  if (p) next = { ...p.next };
  else {
    const kept = data.ideas.ideas.find((i) => data.ideas.choices[i.id]?.state === 'keep');
    if (kept) next = { step: 1, tab: 'start', text: 'Ask the agent to start your video.', say: `Start a new video from my kept idea "${kept.title}".` };
    else if (data.ideas.ideas.length) next = { step: 1, tab: 'ideas', text: 'Keep the idea you like best.', say: 'I chose my ideas. Read my decisions and carry on.' };
    else if (data.ideas.inbox.length) next = { step: 1, tab: 'ideas', text: 'Ask the agent to turn your ideas into video ideas.', say: 'Read my ideas in the studio and give me video ideas.' };
    else next = { step: 1, tab: 'ideas', text: 'Write your first idea on the Ideas tab.', say: 'Read my ideas in the studio and give me video ideas.' };
  }
  return [
    ['next', [next, p?.name, p?.title], () => h('section', { class: 'card next' },
      h('p', { class: 'small' }, p ? `Your next thing for: ${p.title}` : 'Your next thing'),
      h('h2', {}, next.text),
      next.tab !== 'start' && h('div', { class: 'row' }, btn('Open ' + TABS.find(([k]) => k === next.tab)[1], () => go(next.tab), { class: 'main' })),
      sayBox(next.say))],
    ['status', p?.status, () => p?.status && h('p', { class: 'small' }, `Last agent job: ${p.status.step}, ${p.status.state} ${p.status.at ? '(' + new Date(p.status.at).toLocaleString() + ')' : ''}`)],
    ['videos', [data.projects.map((v) => [v.name, v.title, v.step]), chosen], () => card(h('h2', {}, 'Your videos'),
      data.projects.length
        ? data.projects.map((v) => h('div', { class: 'row' },
          btn(v.title, () => go('start', v.name), { 'aria-pressed': String(v.name === chosen) }), h('span', {}, stepName(v))))
        : h('p', {}, 'No videos yet. They appear here when the agent starts one.'))],
    ['steps', p?.step, () => card(h('h2', {}, 'From idea to posting'),
      h('ol', { class: 'steps' }, data.steps.map((s, i) => {
        const now = (p ? p.step : 1) === i + 1;
        const done = p && p.step > i + 1;
        return h('li', { class: now ? 'now' : '', 'aria-current': now ? 'step' : null },
          h('div', {}, `${i + 1}. ${s} `, done && h('span', { class: 'good' }, 'Done'), now && h('span', {}, '(you are here)')),
          h('div', { class: 'small' }, STEP_HELP[i]));
      })))],
  ];
}

function ideasTab() {
  const { ideas, inbox, choices } = data.ideas;
  const addBox = () => {
    const box = field('new-idea', '', { class: 'big', id: 'newidea', placeholder: 'Who is it about? What happens? Why would someone keep watching?' });
    const pick = (v, label) => btn(label, (e) => {
      option = v; localStorage.setItem('option', v);
      e.target.parentNode.querySelectorAll('[data-o]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.o === v)));
    }, { 'data-o': v, 'aria-pressed': String(option === v) });
    return card(h('h2', {}, h('label', { for: 'newidea' }, 'Your own idea first')), box,
      h('div', { class: 'row', role: 'group', 'aria-label': 'Kind of video' }, pick('stickman', 'Stickman / cartoon'), pick('blocky', 'Blocky town')),
      h('div', { class: 'row' }, btn('Save my idea', async () => {
        const text = box.value;
        if (await save('idea-add', { text, option })) { saved('new-idea', text); box.value = drafts.get('new-idea')?.value || ''; }
      }, { class: 'main' })));
  };
  return [
    ['add', 0, addBox],
    ['mine', inbox, () => inbox.length > 0 && card(h('h2', {}, 'Ideas you wrote'),
      inbox.map((i) => h('div', { class: 'row' }, h('span', { class: 'small' }, i.option || ''), h('p', { class: 'text' }, String(i.text)),
        btn('Remove', () => { if (confirm('Remove this idea?')) save('idea-remove', { id: i.id }); }))),
      sayBox('Read my ideas in the studio and give me video ideas.'))],
    ['listhead', ideas.length, () => (ideas.length ? h('h2', {}, 'Ideas list: keep or drop') : empty('No idea list yet. Ask the agent for one.', 'Give me video ideas.'))],
    ...ideas.map((i) => {
      const c = (Object.hasOwn(choices, i.id) && choices[i.id]) || {};
      const key = 'idea|' + i.id;
      const answer = async (state) => { const note = valueOf(key, c.note || ''); if (await save('idea-choice', { id: i.id, state, note })) saved(key, note); };
      return ['idea-' + i.id, [i, c.state, c.note], () => card(
        h('p', { class: 'small' }, `${i.option === 'blocky' ? 'Blocky town' : 'Stickman / cartoon'} · ${i.by === 'me' ? 'your idea' : 'from the agent'}`),
        h('h3', {}, i.title || 'Untitled'), i.logline && h('p', {}, i.logline), i.why && h('p', { class: 'small' }, 'Why: ' + i.why),
        field(key, c.note || '', { placeholder: 'Note (optional)', 'aria-label': 'Note for ' + (i.title || 'idea') }),
        h('div', { class: 'row' },
          btn('Keep', () => answer(c.state === 'keep' ? '' : 'keep'), { 'aria-pressed': String(c.state === 'keep') }),
          btn('Drop', () => answer(c.state === 'drop' ? '' : 'drop'), { 'aria-pressed': String(c.state === 'drop') }),
          btn('Save note', () => answer(c.state || '')),
          h('span', { class: c.state === 'keep' ? 'good' : 'small' }, c.state === 'keep' ? 'Kept' : c.state === 'drop' ? 'Dropped' : 'Not decided')))];
    }),
  ];
}

const needVideo = () => [['none', 0, () => empty('No video yet. Ask the agent to start one.', 'Start a new video from my kept idea.')]];
const banner = (cls, text) => h('p', { class: cls }, text);

function scriptTab() {
  const p = project();
  if (!p) return needVideo();
  if (p.check.script === 'none') return [['none', p.name, () => empty('No script yet. Ask the agent to write it.', `Write the script for project ${p.name}.`)]];
  const wkey = 'words|' + p.name, nkey = 'snote|' + p.name;
  const d = p.decisions.script || {};
  const draft = drafts.get(wkey);
  const dirty = !!draft && draft.value !== p.words;
  const conflict = dirty && draft.base !== p.hash;
  const open = editing.has(p.name) || dirty;
  const shown = dirty ? draft.value : p.words;
  const count = shown.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  const secs = Math.round(count / data.wpm * 60);
  const answer = async (state) => {
    const note = valueOf(nkey, d.note || '');
    if (await save('script-decision', { project: p.name, state, note, hash: p.hash })) saved(nkey, note);
  };
  const saveWords = async (base) => {
    const sent = drafts.get(wkey)?.value;
    if (sent == null) return;
    const r = await save('script-words', { project: p.name, words: sent, baseHash: base });
    if (!r) return;
    const cur = drafts.get(wkey);
    if (cur?.value === sent) { drafts.delete(wkey); editing.delete(p.name); } else if (cur) cur.base = r.hash;
    render();
  };
  const state = {
    approved: ['good', 'You approved these words.'],
    stale: ['warn', 'The words changed since you approved it. Read them and approve again.'],
    changes: ['warn', 'You asked for changes. Tell the agent to make them.'],
    redone: ['warn', 'The words changed since you asked for changes. Read them again.'],
    open: ['small', 'Not decided yet.'],
  }[p.check.script];
  return [
    ['head-' + p.name, [p.title, p.logline], () => card(h('h2', {}, p.title), p.logline ? h('p', {}, p.logline) : h('p', { class: 'small' }, 'No logline yet.'))],
    ['count-' + p.name, [count], () => card(h('p', {}, h('strong', {}, `${count} word${count === 1 ? '' : 's'}, about ${secs} second${secs === 1 ? '' : 's'}`)),
      h('p', { class: secs >= 50 && secs <= 60 ? 'good' : 'warn' }, secs < 50 ? 'Shorter than the 50 to 60 second target.' : secs > 60 ? 'Longer than the 50 to 60 second target.' : 'Inside the 50 to 60 second target.'))],
    ['state-' + p.name, [p.check.script, p.step], () => h('div', {}, banner(...state), p.check.script === 'changes' && sayBox(p.next.say))],
    ['conflict-' + p.name, [conflict, p.words], () => conflict && h('div', { class: 'warn' },
      h('p', {}, 'The agent changed the words while you were editing. Your typing is kept below. The new words are:'),
      h('p', { class: 'text' }, p.words),
      h('div', { class: 'row' },
        btn('Use the new words', () => { drafts.delete(wkey); editing.delete(p.name); render(); }),
        btn('Save mine instead', () => saveWords(p.hash))))],
    open
      ? ['edit-' + p.name, [dirty ? 'dirty' : p.hash], () => {
        const box = h('textarea', { rows: '14', id: 'words', 'aria-label': 'Spoken words' });
        const base = p.hash; // the words this box started from
        box.value = shown;
        box.addEventListener('input', () => {
          if (box.value === p.words && !conflict) drafts.delete(wkey);
          else drafts.set(wkey, { value: box.value, base: drafts.get(wkey)?.base ?? base });
          editing.add(p.name); render();
        });
        return card(h('h2', {}, 'Edit the spoken words'), h('p', { class: 'small' }, 'One line per sentence works well.'), box);
      }]
      : ['lines-' + p.name, p.words, () => card(h('h2', {}, 'Spoken words'),
        h('ol', { class: 'lines' }, p.words.split('\n').filter((l) => l.trim()).map((l) => h('li', {}, l))))],
    ['tools-' + p.name, [open, dirty, conflict, draft?.base], () => h('div', { class: 'row' },
      open ? [
        btn('Save words', () => saveWords(drafts.get(wkey)?.base), { class: 'main', disabled: !dirty || conflict }),
        btn(dirty ? 'Undo my edit' : 'Close editor', () => { drafts.delete(wkey); editing.delete(p.name); document.activeElement.blur(); render(); }),
      ] : btn('Edit the words', () => { editing.add(p.name); render(); $('#words')?.focus(); }))],
    ['note-' + p.name, d.note || '', () => card(h('h2', {}, 'Your answer'),
      field(nkey, d.note || '', { placeholder: 'What should change? Needed for Ask for changes.', 'aria-label': 'Note about the script' }))],
    ['answer-' + p.name, [p.check.script, dirty, p.hash, d.note], () => h('div', { class: 'row' },
      btn('Approve', () => answer('approved'), { class: 'main', disabled: dirty, 'aria-pressed': String(p.check.script === 'approved') }),
      btn('Ask for changes', () => answer('changes'), { disabled: dirty, 'aria-pressed': String(p.check.script === 'changes') }),
      dirty && h('span', { class: 'small' }, 'Save or undo your edit first.'))],
  ];
}

const mediaUrl = (p, kind, f) => `/media/${encodeURIComponent(p.name)}/${kind}/${encodeURIComponent(f.file)}?t=${f.mtime}`;

let zoomAt = 0;
function zoom(i) {
  const p = project();
  if (!p?.frames.length) return;
  zoomAt = (i + p.frames.length) % p.frames.length;
  const f = p.frames[zoomAt];
  $('#zimg').src = mediaUrl(p, 'frames', f);
  $('#zimg').alt = 'Start frame ' + f.id;
  $('#zname').textContent = 'Frame ' + f.id;
  if (!$('#zoom').open) $('#zoom').showModal();
}

function framesTab() {
  const p = project();
  if (!p) return needVideo();
  if (!p.frames.length) return [['none', p.name, () => empty('No start frames yet. Ask the agent to make them.', `Make the start frames for project ${p.name}.`)]];
  const d = p.decisions.frames || {};
  const st = p.check.frames.state;
  const oks = Object.values(p.check.frames.per).filter((s) => s === 'ok').length;
  const state = {
    approved: ['good', 'You approved all the frames.'],
    stale: ['warn', 'A frame changed since you approved it. Look again.'],
    changes: ['warn', 'You asked for changes. Tell the agent to make them.'],
    redone: ['warn', 'The frames were remade. Look again.'],
    open: ['small', 'Not decided yet.'],
  }[st];
  return [
    ['head-' + p.name, [p.title, st, oks, p.frames.length], () => card(h('h2', {}, p.title), h('p', { class: 'small' }, 'Tap a picture to make it bigger.'),
      banner(...state), h('p', {}, `${oks} of ${p.frames.length} marked OK`),
      st === 'changes' && sayBox(p.next.say))],
    ['grid-' + p.name, 0, () => h('div', { class: 'grid', id: 'grid' })],
    ['all-' + p.name, [st, p.frames.map((f) => f.mtime)], () => h('div', { class: 'row' },
      btn('Approve all', () => {
        if (Object.values(p.check.frames.per).includes('change') && !confirm('Some frames are marked Change. Approve all anyway?')) return;
        save('frames-all', { project: p.name, seen: Object.fromEntries(p.frames.map((f) => [f.id, f.mtime])) });
      }, { class: 'main' }))],
  ];
}

function frameCards() {
  const p = project();
  return p.frames.map((f, i) => {
    const d = p.decisions.frames?.perFrame?.[f.id] || {};
    const s = p.check.frames.per[f.id];
    const key = `frame|${p.name}|${f.id}`;
    const savedNote = s === 'redone' ? '' : d.note || '';
    const answer = async (state) => {
      const note = valueOf(key, savedNote);
      if (await save('frame', { project: p.name, frame: f.id, mtime: f.mtime, state, note })) saved(key, note);
    };
    return [`f-${p.name}-${f.id}`, [f.mtime, s, savedNote, d.note, i], () => card(
      h('h3', {}, 'Frame ' + f.id),
      h('button', { type: 'button', class: 'thumb', 'aria-label': 'Enlarge frame ' + f.id, onclick: () => zoom(i) }, h('img', { src: mediaUrl(p, 'frames', f), alt: 'Start frame ' + f.id })),
      s === 'redone' && h('p', { class: 'warn' }, 'Remade since your answer.' + (d.note ? ' Your old note: ' + d.note : '')),
      field(key, savedNote, { placeholder: 'What should change?', 'aria-label': 'Note for frame ' + f.id }),
      h('div', { class: 'row' },
        btn('OK', () => answer('ok'), { 'aria-pressed': String(s === 'ok') }),
        btn('Change', () => answer('change'), { 'aria-pressed': String(s === 'change') }),
        btn('Save note', () => {
          const now = project().check.frames.per[f.id];
          answer(now === 'ok' || now === 'change' ? now : '');
        })))];
  });
}

const clock = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

function reviewTab() {
  const p = project();
  if (!p) return needVideo();
  if (!p.versions.length) return [['none', p.name, () => empty('No video yet. Ask the agent to make it.', `Animate project ${p.name} and finish the video.`)]];
  const top = p.versions[0];
  const v = p.versions.find((x) => x.file === watching) || top;
  const old = v.file !== top.file;
  const d = p.decisions.video || {};
  const current = d.file === top.file && p.check.video !== 'older';
  const savedNote = current ? d.note || '' : '';
  const key = `video|${p.name}|${top.file}`;
  const answer = async (state) => {
    const note = valueOf(key, savedNote);
    if (await save('video', { project: p.name, file: top.file, mtime: top.mtime, state, note })) saved(key, note);
  };
  const addTime = () => {
    const box = $('#vnote');
    const player = $('video');
    const text = box.value.replace(/\s*$/, '');
    box.value = (text ? text + '\n' : '') + `At ${clock(player?.currentTime || 0)}: `;
    box.dispatchEvent(new Event('input'));
    box.focus();
    box.setSelectionRange(box.value.length, box.value.length);
  };
  const state = {
    approved: ['good', 'You approved the newest video.'],
    changes: ['warn', 'You asked for changes. Tell the agent to make them.'],
    older: ['warn', 'This is a new video. Your last answer was about an older one.'],
    open: ['small', 'Not decided yet.'],
  }[p.check.video];
  return [
    ['head-' + p.name, [p.title, p.check.video, old], () => card(h('h2', {}, p.title), banner(...state),
      old && h('p', { class: 'warn' }, 'You are watching an older version. Your answer goes to the newest one.'),
      p.check.video === 'changes' && sayBox(p.next.say))],
    // Keyed by file and time only, so the player is not restarted by the refresh.
    ['player-' + p.name, [v.file, v.mtime], () => card(h('video', { controls: true, playsinline: true, preload: 'metadata', src: mediaUrl(p, 'out', v) }),
      h('p', { class: 'small' }, v.file))],
    ['versions-' + p.name, [p.versions.map((x) => [x.file, x.mtime, x.phone]), v.file], () => card(h('h2', {}, 'Versions'),
      p.versions.map((x, i) => h('div', { class: 'row' },
        btn((x.n ? 'Version ' + x.n : x.file) + (i === 0 ? ' (newest)' : ''), () => { watching = x.file; render(); }, { 'aria-pressed': String(x.file === v.file) }),
        h('span', { class: 'small' }, `${x.size < 1048576 ? Math.ceil(x.size / 1024) + ' KB' : (x.size / 1048576).toFixed(1) + ' MB'}, ${new Date(x.mtime).toLocaleString()}`),
        x.phone && h('a', { class: 'button', href: mediaUrl(p, 'out', { file: x.phone, mtime: x.mtime }), download: x.phone }, 'Save phone copy'))))],
    ['note-' + p.name, [top.file, savedNote], () => card(h('h2', {}, 'Your notes on the newest video'),
      field(key, savedNote, { id: 'vnote', class: 'big', 'aria-label': 'Video notes', placeholder: 'Pause the video, press Add the current time, then say what is wrong.' }),
      h('div', { class: 'row' }, btn('Add the current time', addTime), btn('Save notes', () => {
        const q = project(); // keep the answer he has already given
        const a = q.decisions.video;
        answer(a?.file === top.file && q.check.video !== 'older' ? a.state || '' : '');
      })),
      !current && d.note && h('div', {}, h('p', { class: 'small' }, `Notes you gave for ${d.file}:`), h('p', { class: 'text' }, d.note)))],
    ['answer-' + p.name, [p.check.video, top.file, top.mtime, savedNote], () => h('div', { class: 'row' },
      btn('Approve', () => answer('approved'), { class: 'main', 'aria-pressed': String(p.check.video === 'approved') }),
      btn('Needs changes', () => answer('changes'), { 'aria-pressed': String(p.check.video === 'changes') }))],
  ];
}

function postTab() {
  const p = project();
  if (!p) return needVideo();
  const post = p.posting;
  if (!post.titles.length && !post.caption && !post.hashtags.length && !post.coverText.length) {
    return [['none', p.name, () => empty('No posting text yet. Ask the agent to write it.', `Write the posting text for project ${p.name}.`)]];
  }
  const picked = p.decisions.posting?.title;
  const tags = post.hashtags.map((t) => (t.startsWith('#') ? t : '#' + t)).join(' ');
  return [
    ['head-' + p.name, [p.title, p.check.video], () => card(h('h2', {}, p.title),
      p.check.video !== 'approved' && banner('warn', 'You have not approved the newest video yet.'))],
    ['titles-' + p.name, [post.titles, picked], () => post.titles.length > 0 && card(h('h2', {}, 'Title choices'),
      post.titles.map((t) => h('div', { class: 'row' }, h('p', {}, t),
        btn(t === picked ? 'Chosen' : 'Use this one', () => save('posting', { project: p.name, title: t }), { 'aria-pressed': String(t === picked) }),
        copyBtn(t))))],
    ['caption-' + p.name, post.caption, () => post.caption && card(h('h2', {}, 'Caption'), h('p', { class: 'text' }, post.caption), h('div', { class: 'row' }, copyBtn(post.caption, 'Copy caption')))],
    ['tags-' + p.name, tags, () => tags && card(h('h2', {}, 'Hashtags'), h('p', {}, tags), h('div', { class: 'row' }, copyBtn(tags, 'Copy hashtags')))],
    ['cover-' + p.name, post.coverText, () => post.coverText.length > 0 && card(h('h2', {}, 'Cover text'),
      post.coverText.map((t) => h('div', { class: 'row' }, h('p', { class: 'text' }, t), copyBtn(t))))],
  ];
}

const VIEWS = { start: startTab, ideas: ideasTab, script: scriptTab, frames: framesTab, review: reviewTab, post: postTab };

function render() {
  if (!data) return;
  if (!project()) {
    const open = data.projects.filter((p) => p.step <= 8).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    chosen = (open[0] || data.projects.at(-1))?.name || '';
  }
  const p = project();
  $('#title').textContent = p ? p.title : 'No video yet';
  document.title = (p ? p.title + ' - ' : '') + 'Story Shorts Studio';
  $('#pickbox').hidden = !data.projects.length;
  const pick = $('#pick');
  const sig = JSON.stringify(data.projects.map((v) => [v.name, v.title]));
  if (pick.dataset.sig !== sig) {
    pick.replaceChildren(...data.projects.map((v) => h('option', { value: v.name }, `${v.name}: ${v.title}`)));
    pick.dataset.sig = sig;
  }
  pick.value = chosen;
  document.querySelectorAll('#tabs button').forEach((b) => {
    if (b.dataset.tab === tab) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  });

  const main = $('#main');
  if (main.dataset.view !== tab + '|' + chosen) { main.replaceChildren(); main.dataset.view = tab + '|' + chosen; }
  const bad = [...data.ideas.bad, ...data.projects.flatMap((v) => v.bad)];
  paint(main, [
    ['damaged', bad, () => bad.length > 0 && h('p', { class: 'warn' }, `These files are damaged, so nothing is saved over them: ${bad.join(', ')}. Ask the agent to fix them.`)],
    ...VIEWS[tab](),
  ]);
  const grid = $('#grid');
  if (grid) paint(grid, frameCards());
}

let asked = 0;
async function refresh() {
  const mine = ++asked;
  try {
    const next = await (await fetch('/api/state')).json();
    if (mine !== asked) return; // an older answer arriving late
    data = next;
    $('#offline').hidden = true;
  } catch { $('#offline').hidden = false; return; }
  render();
}

function theme(t) {
  document.documentElement.dataset.theme = t;
  $('#theme').setAttribute('aria-label', t === 'dark' ? 'Use light colours' : 'Use dark colours');
  $('#theme').textContent = t === 'dark' ? 'Light' : 'Dark';
}
const system = matchMedia('(prefers-color-scheme: dark)');
const autoTheme = () => theme(localStorage.getItem('theme') || (system.matches ? 'dark' : 'light'));
system.addEventListener('change', autoTheme);
autoTheme();
$('#theme').addEventListener('click', () => {
  const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('theme', t); theme(t);
});

$('#tabs').append(...TABS.map(([k, label]) => btn(label, () => go(k), { 'data-tab': k })));
$('#pick').addEventListener('change', (e) => go(tab, e.target.value));
window.addEventListener('hashchange', () => { const k = location.hash.slice(1); if (VIEWS[k] && k !== tab) { tab = k; render(); } });
$('#zclose').addEventListener('click', () => $('#zoom').close());
$('#zprev').addEventListener('click', () => zoom(zoomAt - 1));
$('#znext').addEventListener('click', () => zoom(zoomAt + 1));
$('#zoom').addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') zoom(zoomAt - 1); if (e.key === 'ArrowRight') zoom(zoomAt + 1); });
// When he leaves a text box, apply anything that waited for him.
document.addEventListener('focusout', (e) => { if (e.target.matches('textarea, input')) setTimeout(render, 250); });
refresh();
setInterval(refresh, 3000);
