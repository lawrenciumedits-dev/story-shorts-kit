# ====================================================================================
# TOOLS: instruments, effects, ambience, music helpers, voice, ducking, master. Shared by every video.
# Do not put story things here: they go in sound.py.
# ====================================================================================
import json, re, subprocess, wave
from pathlib import Path
import numpy as np

V = Path(__file__).resolve().parent.parent
TMP = V / "tmp" / "sound"; TMP.mkdir(parents=True, exist_ok=True)
(V / "public").mkdir(exist_ok=True)
SR = 48000
T = json.loads((V / "data/timing.json").read_text(encoding="utf-8"))
C = json.loads((V / "data/cues.json").read_text(encoding="utf-8"))
FPS = T["fps"]
DUR = T["frames"] / FPS
N = int(round(DUR * SR))
SHOTS = {s["id"]: s for s in T["shots"]}
WORDS = [w for s in T["shots"] for w in s["words"]]
rng = np.random.default_rng(7)

def norm(w): return re.sub(r"[^a-z0-9'-]", "", w.lower())
def S(i): return SHOTS[i]["from"] / FPS
def E(i): return min(SHOTS[i]["to"] / FPS, DUR)

USED = set()
def cue(name):
    if name not in C: raise SystemExit(f"no cue '{name}' in data/cues.json: add it, or rewrite scripts/sound.py for this story")
    USED.add(name); c = C[name]
    if "word" not in c: return S(c["shot"]) + c.get("off", 0)
    hits = [w for w in SHOTS[c["shot"]]["words"] if norm(w["w"]) == c["word"].lower()]
    n = c.get("n", 0)
    if n >= len(hits): raise SystemExit(f"cue {name}: {c['shot']} has no word '{c['word']}': change that line in data/cues.json")
    return hits[n][c.get("edge", "a")] + c.get("off", 0)

# ---------------------------------------------------------------- basics
def tt(d): return np.arange(int(d * SR)) / SR
def noise(d): return rng.standard_normal(int(d * SR))
def db(x): return 10 ** (x / 20)
def hz(m): return 440 * 2 ** ((m - 69) / 12)

def filt(x, lo=None, hi=None, order=2):
    """zero-phase Butterworth-shaped high-pass (lo) / low-pass (hi)"""
    n = len(x); pad = 2048
    m = 1 << int(np.ceil(np.log2(n + 2 * pad)))
    X = np.fft.rfft(x, m, axis=0); f = np.fft.rfftfreq(m, 1 / SR); H = np.ones_like(f)
    if lo: H *= 1 / np.sqrt(1 + (lo / np.maximum(f, 1e-3)) ** (2 * order))
    if hi: H *= 1 / np.sqrt(1 + (f / hi) ** (2 * order))
    return np.fft.irfft(X * (H if x.ndim == 1 else H[:, None]), m, axis=0)[:n]

def env(x, a=0.004, r=0.02):
    n = len(x); na = min(n, max(1, int(a * SR))); nr = min(n, max(1, int(r * SR)))
    e = np.ones(n); e[:na] *= np.sin(np.linspace(0, np.pi / 2, na)) ** 2
    e[-nr:] *= np.cos(np.linspace(0, np.pi / 2, nr)) ** 2
    return x * e

def put(buf, t, x, gain=1.0, pan=0.0):
    """add mono or stereo x at time t; pan -1 left .. +1 right (equal power)"""
    i = int(round(t * SR))
    if x.ndim == 1:
        th = (pan + 1) * np.pi / 4
        x = np.stack([x * np.cos(th), x * np.sin(th)], 1) * np.sqrt(2)
    if i < 0: x = x[-i:]; i = 0
    n = min(len(x), len(buf) - i)
    if n > 0: buf[i:i + n] += x[:n] * gain

def make_ir(dur, decay, lp, seed):
    r = np.random.default_rng(seed)
    ir = r.standard_normal((int(dur * SR), 2)) * np.exp(-tt(dur) / decay)[:, None]
    ir = filt(ir, 180, lp, 1); ir[:int(.012 * SR)] = 0
    return ir / np.sqrt((ir ** 2).sum(0))

def reverb(x, wet, dur=1.1, decay=0.22, lp=4500):
    ir = make_ir(dur, decay, lp, 11)
    m = 1 << int(np.ceil(np.log2(len(x) + len(ir))))
    y = np.fft.irfft(np.fft.rfft(x, m, axis=0) * np.fft.rfft(ir, m, axis=0), m, axis=0)[:len(x)]
    return x + y * wet

# ---------------------------------------------------------------- instruments
def pluck(m, dur=1.2, bright=0.5, decay=0.996):
    """Karplus-Strong nylon / pizzicato, resampled to exact pitch"""
    f = hz(m); P = max(8, int(SR / f)); real = SR / (P + 0.5)
    n = int(dur * SR * f / real) + P + 4
    y = np.zeros(n)
    b = rng.uniform(-1, 1, P)
    for _ in range(int((1 - bright) * 8) + 1): b = 0.5 * (b + np.roll(b, 1))
    b -= np.roll(b, max(1, P // 5))          # pluck position
    y[:P] = b - b.mean()
    for s in range(P, n, P):
        e = min(s + P, n); a = y[s - P:e - P]
        prev = np.concatenate(([y[s - P - 1] if s > P else 0.0], a[:-1]))
        y[s:e] = decay * 0.5 * (a + prev)
    x = np.interp(np.arange(int(dur * SR)) * f / real, np.arange(n), y)
    x /= np.abs(x).max() + 1e-9
    return env(x, 0.002, min(0.12, dur / 3))

def bass(m, dur=0.6):
    f = hz(m); t = tt(dur); x = 0
    for k, a, d in ((1, 1, .55), (2, .5, .28), (3, .22, .18), (4, .1, .1), (5, .05, .07)):
        x = x + a * np.sin(2 * np.pi * f * k * t + rng.uniform(0, .4)) * np.exp(-t / d)
    for k in range(2, 12):            # extra partials between 200 and 600 Hz for small speakers
        if 200 <= f * k <= 620:
            x = x + .34 * np.sin(2 * np.pi * f * k * t + rng.uniform(0, .4)) * np.exp(-t / .22)
    x = np.tanh(x * .9) / .9
    th = filt(noise(dur) * np.exp(-t / 0.012), 80, 900)
    return env((x + .5 * th) * .6, 0.008, 0.08)

def reed(m, dur, kind="acc"):
    f = hz(m); t = tt(dur)
    vib = 1 + (0.004 if kind == "clar" else 0.0015) * np.sin(2 * np.pi * 5.1 * t) * np.clip((t - .25) * 3, 0, 1)
    ph = 2 * np.pi * np.cumsum(f * vib) / SR; x = 0
    for k in range(1, 9):
        if f * k > 6000: break
        if kind == "clar": a = (1 / k ** 1.6) * (1 if k % 2 else .08); x = x + a * np.sin(k * ph)
        else: x = x + (1 / k ** 1.4) * (np.sin(k * ph) + np.sin(k * ph * 1.004 + 1.3)) * .55
    breath = filt(noise(dur), 1200, 3500) * .012
    trem = 1 + (0 if kind == "clar" else .06) * np.sin(2 * np.pi * 4.4 * t)
    return env((x * trem + breath) * .5, 0.06 if kind == "clar" else 0.045, min(.16, dur / 3))

def celesta(m, dur=1.3):
    f = hz(m); t = tt(dur)
    x = (np.sin(2 * np.pi * f * t) * np.exp(-t / .5) + .28 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t / .16)
         + .08 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t / .06))
    x += filt(noise(dur) * np.exp(-t / .004), 2500, 8000) * .15
    return env(x * .7, 0.003, .15)

def pad(notes, dur, a=0.8, r=1.0):
    t = tt(dur); x = np.zeros((len(t), 2))
    for m in notes:
        for ch, det in ((0, -0.0022), (1, 0.0022), (0, .0009), (1, -.0009)):
            p = rng.uniform(0, 6.3); ph = 2 * np.pi * hz(m) * (1 + det) * t + p
            x[:, ch] += np.sin(ph) + .25 * np.sin(2 * ph) + .08 * np.sin(3 * ph)
    x /= 2.5 * len(notes)
    e = env(np.ones(len(t)), min(a, dur / 2), min(r, dur / 2))
    return x * e[:, None]

def brush(dur=0.22, soft=True):
    x = filt(noise(dur), 1800 if soft else 2600, 7500)
    t = tt(dur); e = np.minimum(t / (.05 if soft else .004), 1) * np.exp(-t / (dur * .35))
    return env(x * e * .3, 0.003, .03)

def ring_modes(d, modes):
    t = tt(d)
    return sum(a * np.sin(2 * np.pi * f * t + rng.uniform(0, 1)) * np.exp(-t / dc) for f, a, dc in modes)

def mixat(d, *items):
    x = np.zeros(int(d * SR))
    for t, y, g in items:
        i = int(t * SR); m = min(len(y), len(x) - i)
        if m > 0: x[i:i + m] += y[:m] * g
    return x

ta = np.arange(N) / SR
def curve(*pts): return np.interp(ta, *zip(*pts))
def window(t0, t1, fade=.09):
    """equal-power window: neighbours crossfade over `fade` seconds centred on the cut"""
    u = np.clip((ta - (t0 - fade / 2)) / fade, 0, 1); d = np.clip(((t1 + fade / 2) - ta) / fade, 0, 1)
    return np.sin(u * np.pi / 2) * np.sin(d * np.pi / 2)
def word(shot, w, edge="a"):
    hits = [x for x in SHOTS[shot]["words"] if norm(x["w"]) == w]
    if not hits: raise SystemExit(f"{shot} has no word '{w}': change scripts/sound.py")
    return hits[0][edge]

# ---------------------------------------------------------------- ambience
def wind(d, lo=90, hi=700, gust=.35):
    out = []
    for _ in range(2):
        x = filt(noise(d), lo, hi); t = tt(d)[:len(x)]
        x = x * (1 + gust * np.sin(2 * np.pi * rng.uniform(.18, .4) * t + rng.uniform(0, 6)) + gust * .5 * np.sin(2 * np.pi * rng.uniform(.7, 1.1) * t))
        out.append(x)
    return np.stack(out, 1)

amb = np.zeros((N, 2)); music = np.zeros((N, 2)); _done = np.zeros((N, 2))
def bed_amb(x, t0, t1, level, fade=.1):
    """put a stereo ambience (make it len t1 - t0 + .2) between t0 and t1 at `level` dB against the voice"""
    w = window(t0, t1, fade); full = np.zeros((N, 2))
    i = int(round(max(0, t0 - fade / 2) * SR)); m = min(len(x), N - i); full[i:i + m] = x[:m]
    core = (ta >= t0) & (ta < t1)
    full *= db(-18.0 + level) / max(np.sqrt((full[core] ** 2).mean()), 1e-9)
    amb.__iadd__(full * w[:, None])
def span(t0, t1): return t1 - t0 + .2

def chirp(f0, f1, d):
    t = tt(d); f = f0 + (f1 - f0) * (t / d) + 220 * np.sin(2 * np.pi * 38 * t)
    return env(np.sin(2 * np.pi * np.cumsum(f) / SR), .008, d * .5)
def birdcall(base=3600, n=3):
    items = []; s = 0
    for _ in range(n):
        d = rng.uniform(.05, .09); f = base * rng.uniform(.9, 1.15)
        items.append((s, chirp(f, f * rng.uniform(.75, 1.35), d), rng.uniform(.6, 1))); s += d + rng.uniform(.025, .06)
    return mixat(s + .1, *items)

# ---------------------------------------------------------------- effects
def click(d=.02, lo=1500, hi=7000, dec=.004):
    return env(filt(noise(d) * np.exp(-tt(d) / dec), lo, hi), .0005, .004)
def tone(f, d, dec, f1=None, a=.002):
    t = tt(d); fr = f * ((f1 or f) / f) ** (t / d)
    return env(np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t / dec), a, min(.04, d / 3))
def sweep_noise(d, f0, f1, width=0.9):
    n = int(d * SR); out = np.zeros(n + 2048); w = np.hanning(1024); f = np.fft.rfftfreq(1024, 1 / SR)
    for s in range(0, n, 256):
        fc = f0 * (f1 / f0) ** (s / n)
        H = np.exp(-0.5 * (np.log2(np.maximum(f, 20) / fc) / width) ** 2)
        out[s:s + 1024] += np.fft.irfft(np.fft.rfft(rng.standard_normal(1024) * w) * H) * w
    out = out[:n]
    return out / (np.abs(out).max() + 1e-9)
def whoosh(d, f0, f1, top=.55):
    x = sweep_noise(d, f0, f1); u = tt(d)[:len(x)] / d
    e = np.where(u < top, np.sin(np.clip(u / top, 0, 1) * np.pi / 2) ** 2, np.cos(np.clip((u - top) / (1 - top), 0, 1) * np.pi / 2) ** 2)
    return env(x * e, .012, .05)
def thud(f, d=.22, dec=.05, body=.6):
    return mixat(d, (0, tone(f, d, dec, f * .6, .004), 1), (0, env(filt(noise(d * .6), 150, 1400) * np.exp(-tt(d * .6) / .025), .004, .02), body))

def fx_pop(): return mixat(.16, (0, tone(360, .09, .028, 880, .004), 1), (0, click(.012, 1500, 5000, .002), .18))
def fx_swish(d=.28, a=900, b=2600): return env(filt(sweep_noise(d, a, b, .8), 400, 6000), .07, .12)
def fx_steps(n=4, gap=.36):
    return mixat(n * gap, *[(i * gap, thud(130 if i % 2 else 115, .14, .03, .8), 1) for i in range(n)])

def fx_rattle():
    d = .62
    items = []; s = .02
    while s < d - .06:
        items.append((s, env(ring_modes(.05, [(rng.uniform(600, 900), 1, .01), (rng.uniform(1500, 2300), .6, .007), (3400, .25, .004)]), .001, .008), rng.uniform(.35, 1) * np.sin(np.pi * s / d)))
        s += rng.uniform(.028, .055)
    t = tt(d); f = 190 + 70 * np.sin(2 * np.pi * 4.5 * t)
    wob = env(sum(np.sin(k * 2 * np.pi * np.cumsum(f) / SR) / k for k in (1, 2, 3, 4)), .08, .15)
    return mixat(d, *items, (0, wob, .3))
def fx_creak():
    d = .75; n = int(d * SR); x = np.zeros(n); i = 0
    while i < n:
        u = i / n; x[i] = (.5 + rng.random() * .5) * (.5 + .5 * np.sin(np.pi * u))
        i += max(30, int(SR / (32 + 55 * np.sin(np.pi * u)) * (1 + rng.uniform(-.15, .15))))
    k = ring_modes(.05, [(430, 1, .012), (1120, .6, .007), (2150, .3, .004)])
    y = np.convolve(x, k)[:n]
    return env(y + filt(noise(d), 300, 1500)[:n] * .03, .02, d * .25)
def fx_smash():
    hit = mixat(.2, (0, click(.1, 800, 9000, .014), 1), (0, thud(210, .14, .022, .4), .6))
    body = env(ring_modes(.25, [(1350, 1, .04), (2260, .7, .03), (3420, .5, .025), (5100, .3, .015)]), .001, .03)
    shards = [(rng.uniform(.03, .42), env(ring_modes(.14, [(rng.uniform(2200, 6800), 1, .022), (rng.uniform(3000, 8000), .5, .012)]), .001, .02), rng.uniform(.12, .5)) for _ in range(16)]
    splash = env(filt(noise(.45), 450, 3800) * np.exp(-tt(.45) / .1), .02, .12)
    drips = [(.2 + rng.uniform(0, .3), tone(rng.uniform(500, 1100), .05, .018, rng.uniform(1600, 2400)), rng.uniform(.12, .25)) for _ in range(5)]
    return mixat(.75, (0, hit, 1), (0, body, .8), (.03, splash, .5), *shards, *drips)
def fx_jingle():
    def n(m, d): return env(reed(m, d, "clar") + .6 * ring_modes(d, [(hz(m), 1, .2), (hz(m + 12), .3, .1)]), .006, .05)
    x = mixat(.52, (0, n(72, .1), .9), (.1, n(72, .07), .7), (.18, n(79, .1), .9), (.29, n(76, .22), 1))
    return filt(np.tanh(x * 1.3), 550, 4200, 3)
def fx_lock(f):
    bolt = env(ring_modes(.5, [(f, 1, .09), (f * 2.76, .6, .07), (f * 5.4, .35, .045), (f * 8.9, .18, .025)]), .001, .08)
    return mixat(.55, (0, click(.03, 900, 5000, .004), .5), (.035, bolt, .8), (.035, thud(95, .25, .05, .7), 1.1), (.035, click(.05, 500, 3500, .009), .7))
def fx_boots():
    def one(): return mixat(.2, (0, thud(105, .18, .035, .9), 1.1), (0, click(.05, 400, 3000, .009), .8), (.028, click(.03, 1500, 4500, .005), .25))
    return mixat(.95, (0, one(), 1), (.34, one(), .95), (.68, one(), 1))
def fx_flash():
    d = .3; t = tt(d)
    poof = env(filt(noise(d), 180, 1800) * np.minimum(t / .03, 1) * np.exp(-t / .075), .025, .08)
    def leaf(): return filt(mixat(.07, (0, click(.03, 900, 3500, .005), 1), (.014, env(ring_modes(.045, [(1700, 1, .009), (2900, .4, .006)]), .003, .008), .45)), None, 4500)
    return mixat(.66, (0, poof, 1.3), (0, tone(150, .18, .05, 80, .02), .3), (.17, leaf(), .5), (.27, leaf(), .4))
def clock(tock=False):
    f = 1750 if tock else 2150
    return mixat(.09, (0, env(ring_modes(.08, [(f, 1, .009), (920, .6, .012), (4300, .3, .004)]), .001, .012), 1))

# ---------------------------------------------------------------- music: write a tune as a function that calls play(), then section(fn, t0, t1)
def hum(t): return t + rng.normal(0, 0.005)
def vel(v): return v * rng.uniform(.85, 1.12)
def play(inst, t, m, g, pan, d=None):
    if inst == "gtr": x = pluck(m, d or 1.0, bright=.45); g *= .55
    elif inst == "pizz": x = pluck(m, d or .45, bright=.35, decay=.975); g *= .75
    elif inst == "bass": x = bass(m, d or .55); g *= .8
    else: x = reed(m, d, "clar"); g *= .16
    put(music, max(0, hum(t)), x, vel(g), pan)
def sweep_brush(t, b, i, g=1.0):
    put(music, t, brush(b * .7, True), (.3 if i % 2 else .16) * g, .28)
    if i % 2: put(music, t + b * .66, brush(.09, False), .08 * g, .32)
def section(fn, t0, t1, g=1.0, fade=.05, wet=.22):
    """render one section alone (room included) and cut it to t0..t1, so nothing leaks past a stop"""
    music[:] = 0; fn()
    x = reverb(filt(music, 45, 9000, 2), wet)
    w = np.interp(ta, [t0 - .015, t0, max(t0 + .001, t1 - fade), t1], [0, 1, 1, 0], left=0, right=0)
    _done.__iadd__(x * (w * g)[:, None])

# ---------------------------------------------------------------- voice
def placeholder_voice():
    """no voice yet: soft beeps on every word, rebuilt on every run, so the chain works before the voice is read"""
    x = np.zeros(N)
    for i, w in enumerate(WORDS):
        d = max(.06, w["b"] - w["a"])
        put_ = env(np.sin(2 * np.pi * (170 + 25 * (i % 4)) * tt(d)) + .4 * np.sin(2 * np.pi * (340 + 50 * (i % 4)) * tt(d)), .02, .04) * .2
        a = int(w["a"] * SR); m = min(len(put_), N - a); x[a:a + m] += put_[:m]
    with wave.open(str(TMP / "placeholder-voice.wav"), "wb") as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((x * 32767).astype("<i2").tobytes())
    print("NOTE: there is no voice yet: using a beep PLACEHOLDER (not a voice)")
    return TMP / "placeholder-voice.wav"

def load_voice():
    p = V / "public" / T["voice"]
    if not p.exists(): p = placeholder_voice()
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    voice = np.zeros(N); v = np.frombuffer(raw, "<f4").astype(float)[:N]; voice[:len(v)] = v
    speech = np.zeros(N, bool)
    for w in WORDS: speech[int(w["a"] * SR):int(w["b"] * SR)] = True
    return voice, speech

TARGET_V = -18.0                                   # speech RMS in each channel before final gain
# gentle peak limiter for the voice only (catches a few peaks, no pumping)
def limit(x, ceil, rel=0.08):
    a = np.abs(x) if x.ndim == 1 else np.abs(x).max(1)
    hop = 48; m = int(np.ceil(len(a) / hop))
    pk = np.pad(a, (0, m * hop - len(a))).reshape(m, hop).max(1)
    need = np.minimum(1, ceil / np.maximum(pk, 1e-9))
    pads = np.pad(need, (5, 5), constant_values=1)
    need = np.lib.stride_tricks.sliding_window_view(pads, 11).min(1)
    g = np.empty(m); cur = 1.0; k = np.exp(-hop / (rel * SR))
    for i in range(m):
        cur = need[i] if need[i] < cur else 1 - (1 - cur) * k
        cur = min(cur, need[i]); g[i] = cur
    g = np.minimum(np.interp(np.arange(len(a)), np.arange(m) * hop + hop / 2, g), 1)
    g = np.minimum(g, np.minimum(1, ceil / np.maximum(a, 1e-9)))
    return x * (g if x.ndim == 1 else g[:, None])

def write(path, x):
    y = (np.clip(x, -1, 1 - 2 ** -23) * 2 ** 23).astype("<i4")
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2); w.setsampwidth(3); w.setframerate(SR)
        w.writeframes(y.reshape(-1, 1).view(np.uint8).reshape(-1, 4)[:, :3].tobytes())

def lufs(path):
    out = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-af", "ebur128=peak=true", "-f", "null", "-"],
                         capture_output=True, text=True, encoding="utf-8", errors="replace").stderr.split("Summary:")[-1]
    return float(re.search(r"I:\s+(-?[\d.]+) LUFS", out)[1]), float(re.search(r"Peak:\s+(-?[\d.]+) dBFS", out)[1])

# ---------------------------------------------------------------- finish: place effects, duck, master, write
def finish(FX, music_db=-12.0, amb_duck=-3.0):
    """FX = {cue name: (maker, peak dBFS ceiling, pan, reverb send[, "soft" for label pops])}"""
    voice, speech = load_voice()
    voice *= db(TARGET_V) / max(np.sqrt((voice[speech] ** 2).mean()), 1e-9)
    voice = limit(voice, db(-3.0))
    # duck the beds under the words
    voiced = speech.astype(float)
    for a, b in zip(WORDS, WORDS[1:]):
        if b["a"] - a["b"] < 0.3: voiced[int(a["b"] * SR):int(b["a"] * SR)] = 1
    hop = 240; tgt = voiced[::hop]; lead = int(.08 * SR / hop); tgt = np.concatenate((tgt[lead:], np.zeros(lead)))
    dk = np.zeros(len(tgt)); cur = tgt[0]; ka, kr = 1 - np.exp(-hop / (SR * .08 / 2.2)), 1 - np.exp(-hop / (SR * .28 / 2.2))
    for i, x in enumerate(tgt):
        cur += (x - cur) * (ka if x > cur else kr); dk[i] = cur
    duck = np.interp(np.arange(N), np.arange(len(dk)) * hop, dk)
    mus = _done.copy(); playing = np.abs(mus).max(1) > 1e-4
    if playing.any(): mus *= db(TARGET_V + music_db) / np.sqrt((mus[playing] ** 2).mean())
    m2 = 1 << int(np.ceil(np.log2(N + 4096))); f = np.fft.rfftfreq(m2, 1 / SR)
    dip = db(-4.0 * np.exp(-0.5 * (np.log2(np.maximum(f, 20) / 2450) / 0.6) ** 2))     # room for the words
    mus = np.fft.irfft(np.fft.rfft(mus, m2, axis=0) * dip[:, None], m2, axis=0)[:N]
    mus *= db(-6.0 * duck)[:, None]
    bedamb = amb * db(amb_duck * duck)[:, None]
    # per shot: music + air together stay at least 13 dB under the voice inside the words
    trim = [(0.0, 0.0)]; last = 0.0
    for sh in T["shots"]:
        a, b = S(sh["id"]), E(sh["id"]); i, j = int(a * SR), int(b * SR); m = speech[i:j]
        if not m.any(): continue
        ratio = 10 * np.log10((voice[i:j][m] ** 2).mean() / max(((mus[i:j] + bedamb[i:j])[m] ** 2).mean(), 1e-12))
        last = -max(0.0, 13.0 - ratio); trim += [(a + .06, last), (b - .06, last)]
    tg = db(np.interp(ta, *zip(*trim)))[:, None]; mus *= tg; bedamb *= tg
    fxbus = np.zeros((N, 2)); placed = {}
    for name, (maker, peak, pan, send, *opt) in FX.items():
        soft = "soft" in opt   # label pops: quiet, well under the words
        t = cue(name); x = maker(); x = x / (np.abs(x).max() + 1e-9)
        loud = np.flatnonzero(np.abs(x) > 0.35) + int(t * SR); loud = loud[(loud >= 0) & (loud < N)]
        over = bool(loud.size and speech[loud].mean() > 0.05)   # on top of words: keep well under the voice
        i, j = max(0, int((t - 1.5) * SR)), min(N, int((t + len(x) / SR + 1.5) * SR)); s = speech[i:j]
        vl = 20 * np.log10(np.sqrt((voice[i:j][s] ** 2).mean())) if s.sum() > SR * .1 else TARGET_V
        peak = min(peak + (0.0 if soft else 4.0), vl - (5.0 if soft and over else 1.0 if over else -3.0))
        buf = np.zeros((int(len(x) + .8 * SR), 2)); put(buf, 0, x, 1, pan)
        if send: buf = reverb(buf, send * .35, .9, .18, 5000)
        buf *= db(peak) / np.abs(buf).max(); buf[-1200:] *= np.linspace(1, 0, 1200)[:, None]
        put(fxbus, t, buf); placed[name] = {"t": t, "over_speech": over, "len": len(buf) / SR}
    missing = sorted({k for k, v in C.items() if k != "_" and "fx" in v} - USED)
    if missing: raise SystemExit("cue not used: " + ", ".join(missing))
    voice2 = np.stack([voice, voice], 1); effects = fxbus + bedamb; bed = mus + effects
    end = np.ones(N); n = int(.025 * SR); end[-n:] = np.linspace(1, 0, n); end = end[:, None]
    bed *= end; mus *= end; effects *= end; voice2 *= end
    gain = 1.0
    for _ in range(5):
        pre = (voice2 + bed) * gain; post = limit(pre, db(-1.8))
        write(V / "public/mix.wav", post); I, TP = lufs(V / "public/mix.wav")
        if abs(I + 14.8) < 0.15: break
        gain *= db(-14.8 - I)
    lg = np.where(np.abs(pre).max(1) > 1e-9, np.abs(post).max(1) / np.maximum(np.abs(pre).max(1), 1e-9), 1.0)[:, None]
    write(V / "public/bed.wav", bed * gain * lg); write(V / "public/voice-only.wav", voice2 * gain * lg)
    write(TMP / "music.wav", mus * gain * lg); write(TMP / "fx.wav", effects * gain * lg)
    (TMP / "placed.json").write_text(json.dumps(placed))
    print(f"mix.wav {N / SR:.3f}s  I={I} LUFS  TP={TP} dBTP  master gain {20 * np.log10(gain):+.2f} dB  {len(placed)} one-shot effects, {len(USED)} cues used")
