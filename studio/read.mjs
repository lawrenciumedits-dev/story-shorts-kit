// Prints the creator's answers in plain text, for the agent.
//   node studio/read.mjs            ideas and every video
//   node studio/read.mjs 01-name    one video
import { STEPS, WPM, validName, listProjects, loadProject, loadIdeas } from './lib.mjs';

const want = process.argv[2];
const all = listProjects();
if (want && (!validName(want) || !all.includes(want))) {
  console.log(`No project called "${want}". Projects: ${all.join(', ') || 'none yet'}`);
  process.exit(1);
}

const quote = (s) => String(s).trim().split('\n').map((l) => '      ' + l).join('\n');
const note = (s) => { if (s && String(s).trim()) console.log('    note:\n' + quote(s)); };

if (!want) {
  const { ideas, inbox, choices, bad } = loadIdeas();
  console.log('IDEAS');
  for (const f of bad) console.log(`  WARNING: ${f} is damaged and cannot be read. Fix it.`);
  console.log(`  His own ideas (${inbox.length}):`);
  for (const i of inbox) console.log(`  - [${i.option || 'type not chosen'}] ${String(i.text).replace(/\n/g, '\n    ')}`);
  console.log(`  Ideas list (${ideas.length}):`);
  for (const i of ideas) {
    const c = Object.hasOwn(choices, i.id) ? choices[i.id] : null;
    const state = c?.state === 'keep' ? 'KEEP' : c?.state === 'drop' ? 'DROP' : 'not decided';
    console.log(`  - ${i.id} [${i.option}] ${i.title}: ${state}`);
    note(c?.note);
  }
}

const words = {
  script: { none: 'no words written yet', open: 'not decided', approved: 'APPROVED (matches the current words)',
    stale: 'APPROVAL OUT OF DATE: the words changed since he approved them. Ask him to approve again.',
    changes: 'CHANGES WANTED', redone: 'he asked for changes; the words have changed since. Waiting for him to look.' },
  frames: { none: 'no frames yet', open: 'not decided', approved: 'APPROVED (matches the current frames)',
    stale: 'APPROVAL OUT OF DATE: a frame was added or remade since he approved.', changes: 'CHANGES WANTED',
    redone: 'frames were remade since he asked for changes. Waiting for him to look.' },
  video: { none: 'no video yet', open: 'not decided', approved: 'APPROVED', changes: 'CHANGES WANTED',
    older: 'newest video not decided (his last answer was about an older render)' },
};
const frameWords = { ok: 'OK', change: 'CHANGE', redone: 'remade since his answer, not decided', open: 'not decided' };

for (const name of want ? [want] : all) {
  const p = loadProject(name);
  const d = p.decisions;
  console.log(`\nVIDEO ${p.name}: ${p.title}  [${p.option || 'type not set'}]`);
  for (const f of p.bad) console.log(`  WARNING: ${f} is damaged and cannot be read. Fix it.`);
  console.log(`  now: ${p.step > 8 ? 'posted' : `step ${p.step} of 8, ${STEPS[p.step - 1]}`}; next: ${p.next.who === 'you' ? 'he answers in the studio' : 'agent work'} (${p.next.text})`);

  console.log(p.sample ? '  script: sample text only, script not written yet (replace the words and the "sample story" logline)'
    : `  script: ${words.script[p.check.script]} (${p.wordCount} words, about ${Math.round(p.wordCount / WPM * 60)} s)`);
  note(d.script?.note);

  console.log(`  start frames: ${words.frames[p.check.frames.state]}`);
  note(d.frames?.note);
  for (const f of p.frames) {
    const s = p.check.frames.per[f.id];
    const n = d.frames?.perFrame?.[f.id]?.note;
    console.log(`    ${f.id}: ${frameWords[s]}`);
    if (n && n.trim()) console.log(quote(`note${s === 'redone' ? ' (about the old frame)' : ''}: ${n}`));
  }

  const top = p.versions[0];
  console.log(`  video: ${words.video[p.check.video]}${top ? ` (newest: out/${top.file})` : ''}`);
  if (d.video?.note) { if (d.video.file !== top?.file) console.log(`    old notes were about ${d.video.file}`); note(d.video.note); }
  console.log(`  posting title: ${d.posting?.title || 'not chosen'}`);
}
if (!want && !all.length) console.log('\nNo videos yet.');
