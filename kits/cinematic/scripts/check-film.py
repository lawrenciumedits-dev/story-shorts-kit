#!/usr/bin/env python3
"""Numeric checks for the rendered film. Reads only; writes only contact sheets.
  check-film.py <video.mp4> [file|motion|flash|captions|sound|callouts|sheet|all] [--from N] [--out DIR]
--from N = film frame number of the video's first frame (partial renders)."""
import argparse, json, re, subprocess, sys, time
from pathlib import Path
import numpy as np

V = Path(__file__).resolve().parent.parent
T = json.loads((V / "data/timing.json").read_text(encoding="utf-8"))
FPS, FRAMES, SHOTS = T["fps"], T["frames"], T["shots"]

# thresholds (grey levels 0-255; motion is measured at 540 px wide)
FROZEN = 0.15        # mean abs difference to previous frame below this = same picture
BLOCK = 1.5          # an 8x8 block at 540 wide (= 16x16 at 1080) changed if its mean abs difference is above this
SHARE_MIN = 0.10     # a shot fails if its median share of changed blocks is below this
STALL_WARN, STALL_FAIL = 0.10, 0.05   # 2+ frames in a row with this small a share = the camera stalled (provisional)
CAP_BAND = (1330 / 1920, 1470 / 1920)
JUMP = 12.0          # mean brightness pop that comes back within 1-3 frames
FLICK = 2.0          # alternating mean brightness step, 4 or more in a row
LUFS = (-16.0, -14.0); PEAK = -1.0; OFFSET_MS = 40.0; LEN_S = 0.10
JERK, WHITE, LABEL_STEP = 1.0, 0.9, 1.5  # callouts: px/frame^2, share of the arrow line, px per frame

ap = argparse.ArgumentParser()
ap.add_argument("video"); ap.add_argument("part", nargs="?", default="all", choices=["file", "motion", "flash", "captions", "sound", "callouts", "sheet", "all"])
ap.add_argument("--from", dest="start", type=int, default=0); ap.add_argument("--out", default=str(V / "tmp/check"))
A = ap.parse_args()
FF = ["ffmpeg", "-v", "error", "-nostdin", "-threads", "2"]

def run(cmd, **kw):
    r = subprocess.run(cmd, capture_output=True, **kw)
    if r.returncode: raise RuntimeError(f"{cmd[0]} failed: {r.stderr[-800:]}")
    return r

_probe = None
def probe():
    global _probe
    if _probe is None:
        j = json.loads(run(["ffprobe", "-v", "error", "-count_packets", "-show_streams", "-show_format", "-of", "json", A.video]).stdout)
        v = next((s for s in j["streams"] if s["codec_type"] == "video"), None)
        a = next((s for s in j["streams"] if s["codec_type"] == "audio"), None)
        if not v: raise RuntimeError("no video stream")
        _probe = (v, a, j["format"], int(v["nb_read_packets"]))
    return _probe

def covered():
    """shots clipped to what the video holds: (id, first video index, end video index, shot dict)"""
    n = probe()[3]
    out = []
    for s in SHOTS:
        a, b = max(0, s["from"] - A.start), min(n, s["to"] - A.start)
        if b > a: out.append((s["id"], a, b, s))
    return out

def coverage():
    n = probe()[3]; c = covered(); last = A.start + n - 1
    if A.start == 0 and n == FRAMES: return f"FULL film, frames 0-{FRAMES - 1}"
    return f"PARTIAL, covers film frames {A.start}-{last}, shots {c[0][0]}-{c[-1][0]}" if c else "covers no film shot"

def stream(width, fmt="gray"):
    v = probe()[0]; h = int(round(width * v["height"] / v["width"] / 2)) * 2; ch = 3 if fmt == "rgb24" else 1
    p = subprocess.Popen(FF + ["-i", A.video, "-map", "0:v:0", "-vf", f"scale={width}:{h}:flags=area,format={fmt}", "-fps_mode", "passthrough", "-f", "rawvideo", "-"], stdout=subprocess.PIPE)
    size = width * h * ch
    while True:
        b = p.stdout.read(size)
        if len(b) < size: break
        yield np.frombuffer(b, np.uint8).reshape((h, width, ch) if ch > 1 else (h, width))
    if p.wait(): raise RuntimeError("ffmpeg decode failed")

def runs(idx):
    out = []
    for i in idx:
        if out and i == out[-1][1] + 1: out[-1][1] = i
        else: out.append([i, i])
    return out

def where(i):
    g = A.start + i
    s = next((s["id"] for s in SHOTS if s["from"] <= g < s["to"]), "?")
    return f"{s} f{g} ({g / FPS:.2f}s)"

def bundle(entry):
    """bundle a snippet of the film's own TypeScript with its esbuild (in memory) and return what it prints"""
    js = ('const e=require("esbuild");const r=e.buildSync({stdin:{contents:' + json.dumps(entry) +
          ',resolveDir:process.cwd(),loader:"ts"},bundle:true,platform:"node",write:false,logLevel:"silent",loader:{".json":"json"}});'
          'new Function("require",r.outputFiles[0].text)(require);')
    return json.loads(run(["node", "-"], cwd=V, timeout=300, input=js.encode("utf-8")).stdout.decode("utf-8").strip().splitlines()[-1])

# ------------------------------------------------------------------ parts
def p_file():
    v, a, f, n = probe(); bad = []
    num, den = map(int, v["avg_frame_rate"].split("/")); fps = num / den
    w, h = v["width"], v["height"]
    print(f"  {coverage()}")
    print(f"  video {v['codec_name']} {w}x{h} {fps:.3f} fps, {n} frames (timing.json {FRAMES}), pix_fmt {v.get('pix_fmt')}")
    tags = {k: v.get(k) for k in ("color_range", "color_space", "color_transfer", "color_primaries")}
    print(f"  colour {tags}")
    print(f"  audio {a['codec_name']} {a['sample_rate']} Hz {a['channels']} ch {float(a.get('duration', 0)):.3f}s" if a else "  audio NONE")
    print(f"  size {int(f['size']) / 1e6:.2f} MB, {float(f['duration']):.3f}s, {int(f.get('bit_rate', 0)) / 1e6:.2f} Mb/s")
    if abs(w / h - 9 / 16) > 0.002: bad.append("not 9:16")
    if (w, h) != (1080, 1920): print("  note: not the final 1080x1920 size")
    if abs(fps - FPS) > 0.001: bad.append("fps")
    if A.start + n > FRAMES: bad.append("more frames than timing.json")
    if v["codec_name"] != "h264": bad.append("codec")
    if v.get("pix_fmt") != "yuv420p": bad.append(f"pix_fmt {v.get('pix_fmt')}")
    if tags["color_range"] != "tv" or tags["color_space"] != "bt709" or any(tags[k] not in (None, "bt709") for k in ("color_transfer", "color_primaries")): bad.append("colour tags not bt709/tv")
    if not (tags["color_transfer"] and tags["color_primaries"]): print("  note: colour transfer and primaries are untagged, though film.mjs asks for bt709")
    if not a: bad.append("no audio")
    elif a["codec_name"] != "aac" or a["sample_rate"] != "48000": bad.append("audio not aac 48 kHz")
    return bad

def p_motion():
    diffs, share, prev = [np.nan], [np.nan], None
    for fr in stream(540):
        cur = fr.astype(np.int16)
        if prev is not None:
            d = np.abs(cur - prev); h = d.shape[0]
            hh, ww = h // 8, d.shape[1] // 8
            blk = d[:hh * 8, :ww * 8].reshape(hh, 8, ww, 8).mean((1, 3))
            top = np.arange(hh) * 8
            keep = ~((top + 8 > CAP_BAND[0] * h) & (top < CAP_BAND[1] * h))
            share.append(float((blk[keep] > BLOCK).mean()))
            diffs.append(float(blk[keep].mean()))          # caption band left out, so a new caption cannot hide a freeze
        prev = cur
    d, s = np.array(diffs), np.array(share); bad, frozen = [], []
    print(f"  {coverage()}")
    print("  shot  min diff (frame)  median diff  blocks changed median / min   frozen")
    for sid, a, b, _ in covered():
        x, y = d[a + 1:b], s[a + 1:b]          # the cut frame itself is left out
        if not len(x): continue
        low = [a + 1 + int(i) for i in np.flatnonzero(x < FROZEN)]; frozen += low
        k = int(np.argmin(x))
        print(f"  {sid}   {x[k]:7.3f} (f{A.start + a + 1 + k})   {np.median(x):7.2f}       {100 * np.median(y):5.1f}% / {100 * y.min():5.1f}%          {len(low)}")
        if np.median(y) < SHARE_MIN: bad.append(f"{sid}: motion only on {100 * np.median(y):.0f}% of blocks")
    for a, b in runs(frozen):
        print(f"  FROZEN {b - a + 2} identical frames: {where(a - 1)} .. f{A.start + b}")
    for limit, label in ((STALL_FAIL, "STALL"), (STALL_WARN, "warn: little moves")):
        cuts = {a for _, a, _, _ in covered()}
        idx = [i for i in range(1, len(s)) if i not in cuts and s[i] < limit and d[i] >= FROZEN and (limit == STALL_FAIL or s[i] >= STALL_FAIL)]
        hits = [(a, b) for a, b in runs(idx) if b > a]
        for a, b in hits:
            print(f"  {label}: {where(a)} .. f{A.start + b}, {100 * s[a:b + 1].max():.1f}% of blocks or less changed")
        if hits and limit == STALL_FAIL: bad.append(f"{len(hits)} camera stalls")
    if frozen: bad.append(f"{len(frozen)} frozen frame steps in {len(runs(frozen))} runs")
    return bad

def intended():
    """film frames where the film itself draws a white flash or the TV lens (asked from the shot code)"""
    try:
        r = bundle('import {SHOTS} from "./src/film/shots"; import T from "./data/timing.json";'
                   'const o:any={flash:[],lens:[]}; for(const s of SHOTS){const t=(T as any).shots.find((x:any)=>x.id===s.id);'
                   'for(let f=0;f<t.to-t.from;f++){const st=s.state(f/30); if((st.flash||0)>0.02)o.flash.push(t.from+f); if(st.iris!==undefined&&st.iris<1)o.lens.push(t.from+f);}}'
                   'console.log(JSON.stringify(o));')
        return set(r["flash"]), set(r["lens"])
    except Exception as e:
        print(f"  note: could not ask the shot code for intended flashes ({str(e)[-200:]})"); return None

def p_flash():
    mean, lo, hi, step, prev = [], [], [], [], None
    for fr in stream(270):
        mean.append(float(fr.mean())); p = np.percentile(fr, (2, 98)); lo.append(p[0]); hi.append(p[1])
        step.append(0.0 if prev is None else float(np.abs(fr.astype(np.int16) - prev).mean())); prev = fr.astype(np.int16)
    m = np.array(mean); n = len(m); it = intended()
    fl, lens = it if it else (set(), set())
    found = {}                                                     # frame index -> what
    def add(i, what): found.setdefault(i, what)
    for i in range(n):
        if m[i] < 20 and hi[i] < 60: add(i, f"near-black (mean {m[i]:.0f}, p98 {hi[i]:.0f})")
        if m[i] > 235 and lo[i] > 180: add(i, f"near-white (mean {m[i]:.0f})")
    for L in (1, 2, 3):
        for i in range(1, n - L):
            seg, l, r = m[i:i + L], m[i - 1], m[i + L]
            up, down = seg.min() - max(l, r), min(l, r) - seg.max()
            if up > JUMP or down > JUMP:
                for k in range(i, i + L): add(k, f"{L}-frame {'bright' if up > JUMP else 'dark'} pop of {max(up, down):.0f} levels")
    for sid, a, b, _ in covered():                                  # shot edges against the same shot
        if b - a < 8: continue
        for L in (1, 2, 3):
            for seg, ref, ref2 in ((range(a, a + L), a + L, a + L + 2), (range(b - L, b), b - L - 1, b - L - 3)):
                v = m[list(seg)] - m[ref]
                if (v.min() > JUMP or v.max() < -JUMP) and abs(m[ref] - m[ref2]) < JUMP / 3:
                    for k in seg: add(k, f"shot edge {L} frames {'brighter' if v[0] > 0 else 'darker'} by {np.abs(v).min():.0f}")
        d = np.diff(m[a:b]); alt = [int(j) for j in range(len(d) - 1) if d[j] * d[j + 1] < 0 and min(abs(d[j]), abs(d[j + 1])) > FLICK]
        for x, y in runs(alt):
            if y - x >= 2:
                for k in range(a + x, a + y + 3): add(k, "flicker (alternating brightness)")
        if a + 2 < b and step[a + 1] > max(6.0, 4 * step[a + 2]):
            print(f"  WARN odd first frame of {sid}: f{A.start + a} differs {step[a + 1]:.1f} from the next, the next pair {step[a + 2]:.1f}")
    real, ok = [], []
    for i in sorted(found):
        g = A.start + i
        # allow 3 frames around a drawn flash / lens change
        tag = "intended white flash" if any(g + k in fl for k in range(-1, 2)) else "TV lens" if any(g + k in lens for k in range(-3, 4)) else None
        (ok if tag else real).append((i, f"{tag}; {found[i]}" if tag else found[i]))
    if it:
        txt = lambda st: ", ".join(f"f{a}-{b} ({where(a - A.start).split()[0]})" for a, b in runs(sorted(st))) or "none"
        print(f"  drawn by the film itself (all shots): white flash {txt(fl)}; TV lens {txt(lens)}")
    print(f"  {coverage()}")
    print(f"  {n} frames, mean brightness {m.min():.1f} .. {m.max():.1f}; darkest {where(int(m.argmin()))}, brightest {where(int(m.argmax()))}")
    for label, lst in (("intended", ok), ("PROBLEM", real)):
        for a, b in runs([i for i, _ in lst]):
            print(f"  {label}: {where(a)}" + (f" .. f{A.start + b}" if b > a else "") + f"  {dict(lst)[a]}")
    return [f"{len(runs([i for i, _ in real]))} flash/black/white/flicker spots ({len(real)} frames)"] if real else []

NOTE = {}
def p_captions():
    script = json.loads((V / "data/script.json").read_text(encoding="utf-8"))
    caps = bundle('import {chunks} from "./src/film/layout"; import T from "./data/timing.json";'
                  'console.log(JSON.stringify((T as any).shots.map((s:any)=>chunks({id:s.id} as any))));')
    bad, clipped, total, words, sizes = [], [], 0, 0, {}
    lead = []; short = []; prev_end = 0; durs = []
    if [s["id"] for s in SHOTS] != [s["id"] for s in script]: bad.append("shot ids differ between script.json and timing.json")
    frame = lambda sec: sec * FPS
    for sc, sh, cl in zip(script, SHOTS, caps):
        sid, want = sc["id"], sc["text"].split()
        got = [t for c in cl for t in c["text"].split(" ")]
        show = [re.sub(r'["\u201c\u201d,.]', "", w) for w in want]   # v2: captions show no quotation marks, commas or full stops
        if got != show: bad.append(f"{sid}: captions {got} != script {show}")
        if [w["w"] for w in sh["words"]] != want: bad.append(f"{sid}: timing words differ from script")
        k = 0
        for c in cl:
            toks = c["text"].split(" "); ws = sh["words"][k:k + len(toks)]; k += len(toks)
            f0, f1 = sh["from"] + c["from"], sh["from"] + c["to"]; total += 1; words += len(toks); sizes[len(toks)] = sizes.get(len(toks), 0) + 1
            if not 1 <= len(toks) <= 3: bad.append(f"{sid} '{c['text']}': {len(toks)} words")
            if f1 <= f0: bad.append(f"{sid} '{c['text']}': never on screen ({f0}-{f1})"); continue
            if f0 < prev_end: bad.append(f"{sid} '{c['text']}': overlaps the one before by {prev_end - f0} frames")
            prev_end = f1
            durs.append(((f1 - f0) / FPS, sid, c["text"]))
            if (f1 - f0) / FPS < 0.2: bad.append(f"{sid} '{c['text']}': on screen only {(f1 - f0) / FPS:.2f} s")
            if not ws: continue
            d = f0 - frame(ws[0]["a"]); lead.append(d)
            if abs(d) > 1.5 + 1e-6: bad.append(f"{sid} '{c['text']}': appears {d:+.1f} frames from the first word's start")
            elif abs(d) > 1: short.append(f"{sid} '{c['text']}' starts {d:+.2f} f")
            for i, w in enumerate(ws):
                if f0 > frame(w["a"]) + 1 and i: bad.append(f"{sid} '{w['w']}': not on screen at its start")
                miss = frame(w["b"]) - f1                     # f1 is the first frame WITHOUT the caption
                if miss > 1:
                    (clipped if c["to"] == sh["to"] - sh["from"] and miss <= 2 else bad).append(f"{sid} '{w['w']}' gone {miss:.2f} f before the word ends")
    print(f"  script words {sum(len(s['text'].split()) for s in script)}, shown {words}, in {total} captions (words per caption: {dict(sorted(sizes.items()))})")
    if durs: print("  shortest caption %.2f s (%s '%s'); under 0.2 s: %d" % (min(durs) + (sum(d[0] < 0.2 for d in durs),)))
    if lead: print(f"  caption start minus first-word start: {min(lead):+.2f} .. {max(lead):+.2f} frames")
    if short: print(f"  within 1.5 f but over 1 f ({len(short)}, rounding of the cut): " + "; ".join(short))
    if clipped: print(f"  clipped by the cut by 1-2 frames ({len(clipped)}, not failed): " + "; ".join(clipped))
    if clipped:
        g = [float(re.search(r"gone ([\d.]+)", c)[1]) for c in clipped]
        NOTE["captions"] = f" ({len(clipped)} last words clipped {min(g):.1f}-{max(g):.1f} f by the cut)"
    for b in bad: print("  " + b)
    return [f"{len(bad)} caption problems"] if bad else []

def pcm(path, ss=None, t=None, sr=8000):
    cmd = FF + (["-ss", f"{ss}"] if ss else []) + (["-t", f"{t}"] if t else []) + ["-i", str(path), "-map", "0:a:0", "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"]
    return np.frombuffer(run(cmd).stdout, "<f4").astype(float)

def loud(path, ss=None, t=None):
    cmd = ["ffmpeg", "-hide_banner", "-nostats", "-nostdin", "-threads", "2"] + (["-ss", f"{ss}"] if ss else []) + (["-t", f"{t}"] if t else []) + ["-i", str(path), "-map", "0:a:0", "-af", "ebur128=peak=true", "-f", "null", "-"]
    o = run(cmd).stderr.decode().split("Summary:")[-1]
    g = lambda k: float(re.search(k + r":\s+(-?[\d.]+|-inf)", o)[1])
    return g("I"), g("Peak")

def p_sound():
    v, a, f, n = probe()
    if not a: return ["no audio stream"]
    bad = []; vdur = n / FPS; partial = not (A.start == 0 and n == FRAMES); ss = A.start / FPS
    adur = float(a.get("duration") or f["duration"])
    I, tp = loud(A.video)
    print(f"  {coverage()}")
    print(f"  loudness {I} LUFS (target {LUFS[0]} to {LUFS[1]}), true peak {tp} dBTP (limit {PEAK})")
    print(f"  audio {adur:.3f}s vs picture {vdur:.3f}s (difference {1000 * (adur - vdur):+.0f} ms)")
    if abs(adur - vdur) > LEN_S: bad.append("audio and picture length differ")
    if tp > PEAK: bad.append("true peak too high")
    x = pcm(A.video); sr = 8000; lag_start = float(a.get("start_time", 0)) - float(v.get("start_time", 0))
    best = None
    for name in ("mix.wav", "voice-only.wav"):
        ref_path = V / "public" / name
        if not ref_path.exists(): continue
        y = pcm(ref_path, ss, vdur)
        N = 1 << int(np.ceil(np.log2(len(x) + len(y))))
        cc = np.fft.irfft(np.fft.rfft(x, N) * np.conj(np.fft.rfft(y, N)), N)
        maxlag = 2 * sr; lags = np.r_[0:maxlag, -maxlag:0]; vals = np.r_[cc[:maxlag], cc[-maxlag:]]
        lag = int(lags[np.argmax(vals)])
        xx, yy = (x[lag:], y) if lag >= 0 else (x, y[-lag:]); L = min(len(xx), len(yy))
        r = float(np.dot(xx[:L], yy[:L]) / (np.linalg.norm(xx[:L]) * np.linalg.norm(yy[:L]) + 1e-12))
        ms = 1000 * (lag / sr + lag_start)
        print(f"  vs public/{name}: offset {ms:+.1f} ms (positive = video's sound is late), match {r:.3f}")
        if best is None or r > best[2] + 0.005: best = (name, ms, r)
    if best is None: return bad + ["no reference wav in public/"]
    name, ms, r = best
    if r < 0.9: bad.append(f"audio does not match public/ wavs (best {r:.2f})")
    elif abs(ms) > OFFSET_MS: bad.append(f"sound off by {ms:+.0f} ms")
    if r >= 0.9: print(f"  sound track = public/{name}")
    if r >= 0.9 and 41 < ms < 44: print("  note: 42.7 ms = 2048 samples, the AAC encoder delay left in by the render; re-muxing the wav with ffmpeg (-c:v copy -c:a aac) removes it")
    if partial:
        ri, _ = loud(V / "public" / name, ss, vdur)
        print(f"  same stretch of {name}: {ri} LUFS (partial render: compared with this, not with the target)")
        if abs(I - ri) > 1.0: bad.append("loudness differs from the source stretch by over 1 LU")
    elif not LUFS[0] <= I <= LUFS[1]: bad.append("loudness outside target")
    return bad

def p_callouts():
    """Arrows and pop-up labels must be one steady piece (never "jittery and changing position every frame").
    planned: its jerk (px/frame^2) minus the jerk of a still point seen by the same camera. drawn: in every frame of the video the
    arrow's line must be white where it should be, and the yellow label must stay put on the piece."""
    r = run(["node", "scripts/callout-track.mjs"], cwd=V, timeout=300).stdout.decode("utf-8")
    C, bad, n = json.loads(r[r.index("JSON") + 4:]), [], probe()[3]
    def jerk(P): return max([float(np.hypot(P[i + 1]["x"] - 2 * P[i]["x"] + P[i - 1]["x"], P[i + 1]["y"] - 2 * P[i]["y"] + P[i - 1]["y"])) for i in range(1, len(P) - 1)] or [0.0])
    want = {}
    for c in C:
        name = f"{c['shot']} {c['text']}"
        if "at" not in c: bad.append(f"{name}: never shown"); continue
        c["own"] = max(0.0, jerk(c["at"]) - jerk(c["cam"])); c["white"], c["mid"] = [], []
        for who, k in c["touch"].items(): bad.append(f"{name}: arrow touches {who} ({k} frames)")
        if c["own"] > JERK: bad.append(f"{name}: planned jerk {c['own']:.1f} px")
        settled = c["from"] + (0 if c["cont"] else (13 if c["arrow"] else 6))
        for g in range(settled, c["to"]):
            if A.start <= g < A.start + n: want.setdefault(g - A.start, []).append(c)
    for i, fr in enumerate(stream(1080, "rgb24")):
        for c in want.get(i, []):
            o = c["at"][A.start + i - c["from"]]; H, W = fr.shape[:2]
            if c["arrow"]:
                q = [(int(round(o["y"] + p["y"])), int(round(o["x"] + p["x"]))) for p in c["path"][3:23]]
                c["white"].append(float(np.mean([fr[max(0, min(H - 1, y)), max(0, min(W - 1, x))].min() > 200 for y, x in q])))
            b = c["box"]; x0, y0 = int(round(o["x"] + b["x"])) - 12, int(round(o["y"] + b["y"])) - 12
            cr = fr[max(0, y0):int(y0 + b["h"] + 24), max(0, x0):int(x0 + b["w"] + 24)].astype(int)
            m = (cr[..., 0] > 235) & (abs(cr[..., 1] - 210) < 16) & (abs(cr[..., 2] - 60) < 30); ys, xs = np.nonzero(m)
            if len(xs) > 400: c["mid"].append((xs.mean() + max(0, x0) - o["x"], ys.mean() + max(0, y0) - o["y"]))
    print("  callout                      frames  own jerk  arrow white (worst frame)  label step on the piece (max px)")
    for c in C:
        if "at" not in c or not (c["white"] or c["mid"]): continue
        m = np.array(c["mid"]); step = float(np.abs(np.diff(m, axis=0)).max()) if len(m) > 1 else 0.0; w = min(c["white"], default=1.0); name = f"{c['shot']} {c['text']}"
        print(f"  {name:28} {len(c['at']):5}  {c['own']:7.2f}   {100 * w:6.0f}%                    {step:6.2f}")
        if w < WHITE: bad.append(f"{name}: arrow leaves its line ({sum(x < WHITE for x in c['white'])} of {len(c['white'])} frames)")
        if step > LABEL_STEP: bad.append(f"{name}: label jumps {step:.1f} px on the piece")
        if c["arrow"] is False and not len(m): bad.append(f"{name}: label not found")
    return bad

def p_sheet():
    out = Path(A.out); out.mkdir(parents=True, exist_ok=True)
    W = 230; v = probe()[0]; H = int(round(W * v["height"] / v["width"] / 2)) * 2
    picks = []                                                     # (shot id, video index)
    for sid, a, b, _ in covered():
        picks += [(sid, a + min(b - a - 1, int((b - a) * q))) for q in (0.1, 0.4, 0.7)] + [(sid, b - 1)]
    need = {i for _, i in picks}
    if not need: return ["no film shots covered"]
    def add(t): return t[0] if len(t) == 1 else f"({add(t[:len(t) // 2])}+{add(t[len(t) // 2:])})"   # nested: ffmpeg rejects a flat sum of 120 terms
    sel = add([f"eq(n\\,{i})" for i in sorted(need)])
    raw = run(FF + ["-i", A.video, "-map", "0:v:0", "-vf", f"select='{sel}',scale={W}:{H}:flags=area,format=rgb24", "-fps_mode", "passthrough", "-f", "rawvideo", "-"]).stdout
    fr = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)
    if len(fr) != len(need): return [f"got {len(fr)} of {len(need)} frames"]
    got = dict(zip(sorted(need), fr))
    try:
        from PIL import Image, ImageDraw
    except ImportError:
        Image = None
    for old in out.glob("sheet-*.jpg"): old.unlink()
    g, mid = 4, 16                                                 # gap between frames, between the two shots of a row
    sw, sh = 8 * W + 7 * g + mid, 5 * H + 4 * g
    for page in range(0, len(picks), 40):
        chunk = picks[page:page + 40]; rows = (len(chunk) + 7) // 8
        img = np.full((rows * H + (rows - 1) * g, sw, 3), 255, np.uint8)
        pos = []
        for k, (sid, i) in enumerate(chunk):
            r, c = divmod(k, 8); x, y = c * (W + g) + (mid if c >= 4 else 0), r * (H + g)
            img[y:y + H, x:x + W] = got[i]; pos.append((x, y, sid, i))
        if Image:
            pim = Image.fromarray(img); dr = ImageDraw.Draw(pim)
            for x, y, sid, i in pos:
                dr.rectangle([x, y, x + 110, y + 16], fill=(0, 0, 0)); dr.text((x + 3, y + 3), f"{sid} {(A.start + i) / FPS:.2f}s", fill=(255, 255, 255))
            img = np.asarray(pim)
        path = out / f"sheet-{page // 40 + 1}.jpg"
        run(FF + ["-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{img.shape[1]}x{img.shape[0]}", "-i", "-", "-frames:v", "1", "-q:v", "3", str(path)], input=img.tobytes())
        print(f"  {path}")
        if not Image:
            print("  no labels (no PIL); order, left to right, 2 shots per row, times in s:")
            for r in range(0, len(chunk), 8):
                print("   " + "  |  ".join(f"{chunk[j][0]} " + " ".join(f"{(A.start + i) / FPS:.2f}" for _, i in chunk[j:j + 4]) for j in range(r, min(r + 8, len(chunk)), 4)))
    print(f"  {len(picks) // 4} shots; {coverage()}")
    return []

PARTS = {"file": p_file, "motion": p_motion, "flash": p_flash, "captions": p_captions, "sound": p_sound, "callouts": p_callouts, "sheet": p_sheet}
failed = False
for name in (PARTS if A.part == "all" else [A.part]):
    t0 = time.time(); print(f"== {name}", flush=True)
    try: bad = PARTS[name]()
    except Exception as e: bad = [f"could not run: {e}"]
    failed |= bool(bad)
    print(f"{'FAIL' if bad else 'PASS'} {name}" + (": " + "; ".join(bad) if bad else "") + (" (sheets written; look at them)" if name == "sheet" and not bad else "") + NOTE.get(name, "") + f"  [{time.time() - t0:.1f} s]", flush=True)
sys.exit(1 if failed else 0)
