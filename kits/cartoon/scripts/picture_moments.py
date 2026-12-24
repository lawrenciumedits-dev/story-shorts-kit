"""Moments read straight out of the film's own TypeScript, so the sound follows the picture. Times = seconds from the start of their shot.
Per shot: feet [[t, actor, x] each time a foot lands], appear {actor: t}, at {name: t} (your own, in the marked spot)."""
import json, subprocess, sys
from pathlib import Path
V = Path(__file__).resolve().parent.parent
TS = r'''
import { ACTED } from "./src/film/shots/acted"; import { TIMES, FPS } from "./src/film/timing";
const out: any = {};
for (const s of TIMES) {
  const shot = ACTED.find((x) => x.id === s.id)!, dur = (s.to - s.from) / FPS, o: any = (out[s.id] = { feet: [], appear: {}, at: {} });
  const feet: any = {}, once = (k: string, ok: boolean, t: number) => { if (ok && o.at[k] === undefined) o.at[k] = t; };
  for (let n = 0; n <= Math.floor((dur - 1 / 600) * 600); n++) {
    const t = +(n / 600).toFixed(4), st: any = shot.state(t), w: any = st.world;
    for (const a of st.actors) { const p = a.pose;
      if (o.appear[a.id] === undefined) o.appear[a.id] = t;
      if (p.feet) p.feet.forEach((f: any, i: number) => { const k = a.id + i, was = feet[k]; if (was !== undefined && was < -1e-9 && f[1] > -1e-9) o.feet.push([t, a.id, a.x]); feet[k] = f[1]; }); }
    // ======== STORY moments: something in the world or a pose passing a value ========
    once("door", (w.sample?.door ?? 0) > 0.01, t);
    // =================================================================================
  }
}
console.log(JSON.stringify(out));
'''
def picture():
    js = ('const e=require(require.resolve("esbuild",{paths:[require.resolve("@remotion/bundler",{paths:[process.cwd()]})]}));const r=e.buildSync({stdin:{contents:' + json.dumps(TS) +
          ',resolveDir:process.cwd(),loader:"ts"},bundle:true,platform:"node",write:false,logLevel:"silent",loader:{".json":"json"}});'
          'new Function("require",r.outputFiles[0].text)(require);')
    r = subprocess.run(["node", "-"], input=js, cwd=V, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=300)
    if r.returncode:
        why = next((l.strip() for l in r.stderr.splitlines() if l.lstrip().startswith("Error:")), "")
        sys.exit(r.stderr[-1500:] + "\ncould not read the picture. " + (why or "See the lines above."))
    return json.loads(r.stdout.strip().splitlines()[-1])
