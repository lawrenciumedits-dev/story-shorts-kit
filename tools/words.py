"""public/voice.* -> public/voice-clean.wav (long pauses shortened, -16 LUFS) -> word times -> data/timing.json.
Works with any recording: your own voice or a computer voice. The original file is never changed.
  words [--voice FILE] [--model small.en] [--language en] [--speed 1.0] [--no-tighten] [--cap 0.35]
        [--heard words.json]  use a ready-made word list [{"w","a","b"}] instead of listening  [--clean-only]"""
import argparse, difflib, json, math, re, subprocess, sys
from pathlib import Path
import numpy as np
from story import FPS, script, quoted, write_timing, stop, read_json

SR = 48000
AUDIO = (".wav", ".mp3", ".m4a", ".aac", ".ogg", ".opus", ".flac", ".wma", ".mp4", ".mov", ".webm")
TAIL = 24  # frames held after the last word


def ff(args, data=None):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostdin" if data is None else "-y", *args], input=data, capture_output=True)
    if r.returncode: stop("ffmpeg failed: " + r.stderr.decode("utf-8", "replace").strip().split("\n")[-1])
    return r


def decode(path, speed=1.0):
    af = ["-af", f"atempo={speed}"] if speed != 1.0 else []
    return np.frombuffer(ff(["-v", "error", "-i", str(path), "-map", "0:a:0", "-ac", "1", "-ar", str(SR), *af, "-f", "f32le", "-"]).stdout, "<f4").astype(np.float64)


def levels(x, hop=SR // 100):
    n = len(x) // hop
    return 20 * np.log10(np.sqrt((x[: n * hop].reshape(n, hop) ** 2).mean(1)) + 1e-7)


def quiet_line(lv):
    """the level under which a 10 ms piece counts as silence: follows this recording's own noise and voice"""
    floor, voice = np.percentile(lv, 5), np.percentile(lv, 90)
    return max(min(floor + 10, voice - 12), voice - 35)


def runs(mask):
    edges = np.flatnonzero(np.diff(np.r_[0, mask.astype(np.int8), 0]))
    return list(zip(edges[::2], edges[1::2]))


def tighten(x, cap):
    """shorten pauses longer than cap seconds (a long pause stays a little longer), trim the ends"""
    hop = SR // 100
    lv = levels(x, hop)
    if not len(lv): stop("The voice file is empty.")
    cuts, removed = [], 0.0
    for a, b in runs(lv < quiet_line(lv)):
        start, end, length = a * hop, len(x) if b >= len(lv) else b * hop, (b - a) / 100
        if a == 0: cut = (0, max(0, end - int(0.08 * SR)))
        elif b >= len(lv): cut = (min(len(x), start + int(0.25 * SR)), len(x))
        else:
            if length <= cap: continue
            keep = cap + min(0.2, (length - cap) * 0.2)
            mid, half = (start + end) // 2, int((length - keep) * SR / 2)
            cut = (mid - half, mid + half)
        if cut[1] - cut[0] > int(0.02 * SR): cuts.append(cut); removed += (cut[1] - cut[0]) / SR
    pieces, p, f = [], 0, int(0.008 * SR)
    for a, b in cuts + [(len(x), len(x))]:
        if a > p:
            seg = x[p:a].copy()
            if len(seg) > 2 * f: seg[:f] *= np.linspace(0, 1, f); seg[-f:] *= np.linspace(1, 0, f)
            pieces.append(seg)
        p = b
    return np.concatenate(pieces), len(cuts), removed


def loudness(x, out):
    """two passes of ffmpeg loudnorm to -16 LUFS, true peak -1.5 dB"""
    raw = x.astype("<f4").tobytes()
    src = ["-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "pipe:0"]
    base = "loudnorm=I=-16:TP=-1.5:LRA=11"
    r = subprocess.run(["ffmpeg", "-hide_banner", *src, "-af", base + ":print_format=json", "-f", "null", "-"], input=raw, capture_output=True)
    m = re.findall(r"\{[^{}]*\"input_i\"[^{}]*\}", r.stderr.decode("utf-8", "replace"))
    filt = base
    if m:
        j = json.loads(m[-1])
        if all(math.isfinite(float(j[k])) for k in ("input_i", "input_tp", "input_lra", "input_thresh", "target_offset")):
            filt += f":measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true"
    ff(["-v", "error", *src, "-af", filt, "-ar", str(SR), "-ac", "1", "-c:a", "pcm_s16le", str(out)], raw)


def listen(path, model, language):
    try:
        from faster_whisper import WhisperModel
    except ImportError:
        stop("faster-whisper is not installed. Run: node tools/setup.mjs")
    print(f"Listening to the voice (model {model}; the first time it downloads about 500 MB)...")
    m = WhisperModel(model, device="cpu", compute_type="int8")
    segments, _ = m.transcribe(str(path), language=language, word_timestamps=True, condition_on_previous_text=False, beam_size=5)
    return [{"w": w.word.strip(), "a": float(w.start), "b": float(w.end)} for s in segments for w in (s.words or []) if w.word.strip()]


ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = [None, None, "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"]


def number(n):
    if n < 20: return [ONES[n]]
    if n < 100: return [TENS[n // 10]] + ([ONES[n % 10]] if n % 10 else [])
    if n < 1000: return [ONES[n // 100], "hundred"] + (number(n % 100) if n % 100 else [])
    if 1100 <= n < 2000: return number(n // 100) + (number(n % 100) if n % 100 else ["hundred"])
    if n < 1000000: return number(n // 1000) + ["thousand"] + (number(n % 1000) if n % 1000 else [])
    return [str(n)]


def tokens(word):
    """one written word -> the small pieces that are compared (numbers spelled out, hyphens split)"""
    w = word.lower().replace("\u2019", "").replace("'", "")
    w = re.sub(r"(?<=\d),(?=\d)", "", w)
    out = []
    for part in re.findall(r"\d+|[^\W\d_]+", w):
        out += number(int(part)) if part.isdigit() else [part]
    return out


def align(script_words, heard, start, end):
    """(a, b) for every script word. Matching pieces give real times, the rest are filled in between."""
    S = [(t, i) for i, w in enumerate(script_words) for t in (tokens(w) or [""])]
    H = [(t, h) for h in heard for t in (tokens(h["w"]) or [""])]
    spans = [[] for _ in script_words]
    exact = set()
    notes = []
    sm = difflib.SequenceMatcher(a=[t for t, _ in S], b=[t for t, _ in H], autojunk=False)
    for op, a0, a1, b0, b1 in sm.get_opcodes():
        if op == "equal":
            for k in range(a1 - a0):
                t, i = S[a0 + k]; h = H[b0 + k][1]
                spans[i].append((h["a"], h["b"])); exact.add(a0 + k)
        elif op == "replace":
            t0, t1 = H[b0][1]["a"], H[b1 - 1][1]["b"]
            size = [len(t) + 1 for t, _ in S[a0:a1]]; at = t0
            for (t, i), n in zip(S[a0:a1], size):
                nxt = at + (t1 - t0) * n / sum(size); spans[i].append((at, nxt)); at = nxt
        if op != "equal":
            want = " ".join(script_words[i] for i in sorted({i for _, i in S[a0:a1]}))
            got = " ".join(dict.fromkeys(h["w"] for _, h in H[b0:b1]))
            notes.append({"replace": f"script \"{want}\"  heard \"{got}\"", "delete": f"script \"{want}\"  not heard (time guessed)", "insert": f"heard extra \"{got}\""}[op])
    times = [[min(a for a, _ in s), max(b for _, b in s)] if s else None for s in spans]
    i = 0
    while i < len(times):
        if times[i]: i += 1; continue
        j = i
        while j < len(times) and not times[j]: j += 1
        lo = times[i - 1][1] if i else start
        hi = times[j][0] if j < len(times) else end
        if hi - lo < 0.12 * (j - i) and i:  # no room: borrow the back half of the word before
            lo = (times[i - 1][0] + times[i - 1][1]) / 2; times[i - 1][1] = lo
        hi = max(hi, lo + 0.08 * (j - i))
        size = [len(script_words[k]) + 1 for k in range(i, j)]; at = lo
        for k, n in zip(range(i, j), size):
            nxt = at + (hi - lo) * n / sum(size); times[k] = [at, nxt]; at = nxt
        i = j
    prev = -0.04
    for k, t in enumerate(times):
        t[0] = max(t[0], prev + 0.04)
        nxt = times[k + 1][0] if k + 1 < len(times) else t[1]
        t[1] = max(t[0] + 0.04, min(t[1], max(nxt, t[0] + 0.04)))
        prev = t[0]
    return times, len(exact) / len(S), notes


def main(root, argv=None):
    ap = argparse.ArgumentParser(prog="words", description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--voice"); ap.add_argument("--model", default="small.en"); ap.add_argument("--language")
    ap.add_argument("--speed", type=float, default=1.0); ap.add_argument("--cap", type=float, default=0.35)
    ap.add_argument("--no-tighten", action="store_true"); ap.add_argument("--heard"); ap.add_argument("--clean-only", action="store_true")
    A = ap.parse_args(argv)
    root = Path(root); public = root / "public"
    shots = script(root)
    if A.voice:
        src = Path(A.voice).resolve()
        if not src.exists(): stop(f"There is no file {A.voice}")
    else:
        found = sorted((p for p in public.glob("*") if p.stem.lower() == "voice" and p.suffix.lower() in AUDIO), key=lambda p: p.stat().st_mtime)
        if not found: stop("No voice yet. Put your recording in the project's public folder and name it voice (voice.wav, voice.mp3 or voice.m4a).")
        src = found[-1]
    clean = public / "voice-clean.wav"
    if src.resolve() == clean.resolve(): stop("voice-clean.wav is made by this step. Give the original recording.")
    x = decode(src, A.speed)
    before = len(x) / SR
    if before < 0.5: stop("The voice file is shorter than half a second.")
    if A.no_tighten: n, removed = 0, 0.0
    else: x, n, removed = tighten(x, A.cap)
    public.mkdir(exist_ok=True)
    loudness(x, clean)
    print(f"Voice: {src.name}, {before:.1f} s, shortened {n} pause(s) by {removed:.1f} s, loudness -16 LUFS -> public/voice-clean.wav")
    if A.clean_only: return
    heard = read_json(A.heard) if A.heard else listen(clean, A.model, A.language or ("en" if A.model.endswith(".en") else None))
    if not heard: stop("No words were heard in the voice file.")
    y = decode(clean)
    dur = len(y) / SR
    lv = levels(y); loud = np.flatnonzero(lv >= quiet_line(lv))
    start, end = (loud[0] / 100, min(dur, (loud[-1] + 1) / 100)) if len(loud) else (0.0, dur)
    per_shot = quoted(shots)
    flat = [w for words in per_shot for w, _ in words]
    times, rate, notes = align(flat, heard, start, end)
    if notes:
        print("Where the voice and the script differ:")
        for line in notes[:30]: print("  " + line)
        if len(notes) > 30: print(f"  ... and {len(notes) - 30} more")
    if rate < 0.5: print(f"WARNING: only {rate:.0%} of the script was recognised. Is this the right recording for this script? The word times are mostly guesses.")
    out, k = [], 0
    for s, words in zip(shots, per_shot):
        got = []
        for w, q in words:
            a, b = times[k]; k += 1
            got.append({"w": w, "a": round(a, 3), "b": round(b, 3), **({"q": q} if q else {})})
        out.append({"id": s["id"], "words": got})
    frames = max(math.ceil(dur * FPS - 1e-6), math.ceil(times[-1][1] * FPS)) + TAIL
    starts = [0]
    for o in out[1:]: starts.append(max(starts[-1] + 3, round((o["words"][0]["a"] - 0.05) * FPS)))
    starts.append(max(frames, starts[-1] + 3)); frames = starts[-1]
    for i, o in enumerate(out): o["from"], o["to"] = starts[i], starts[i + 1]
    hop = SR // FPS
    env = [float(np.sqrt((y[f * hop:(f + 1) * hop] ** 2).mean())) if f * hop < len(y) else 0.0 for f in range(frames)]
    top = sorted(env)[int(len(env) * 0.95)] or 1.0
    write_timing(root, {"fps": FPS, "dur": round(frames / FPS, 3), "frames": frames, "voice": "voice-clean.wav", "shots": out, "env": [round(min(1.0, (v / top) ** 0.7), 2) for v in env]})
    print(f"ok {len(flat)} words timed ({rate:.0%} matched), {len(out)} shots, {frames / FPS:.1f} s")
    print("Now run: sound, film, finish, check.")
