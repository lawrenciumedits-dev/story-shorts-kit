#!/usr/bin/env python3
"""SOUND TOOLS: instruments, effects and mixing. No story in this file: sound.py (the story part) imports it.
All sound is made by code. `Film(folder)` reads that folder's data/timing.json + data/cues.json; nothing is read at import."""
import json, re, subprocess, wave
from pathlib import Path
import numpy as np

SR = 48000
TARGET_V = -18.0                      # the voice's average level; every effect level is "dB against the voice"
rng = np.random.default_rng(7)

def norm(w): return re.sub(r"[^a-z0-9'-]", "", w.lower())
# ---------------------------------------------------------------- basics
def tt(d): return np.arange(int(d * SR)) / SR
def noise(d): return rng.standard_normal(int(d * SR))
def db(x): return 10 ** (x / 20)
def hz(m): return 440 * 2 ** ((m - 69) / 12)

def filt(x, lo=None, hi=None, order=2):
    """zero-phase Butterworth-shaped high-pass (lo) / low-pass (hi)"""
    n = len(x); pad_ = 2048
    m = 1 << int(np.ceil(np.log2(n + 2 * pad_)))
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
    b -= np.roll(b, max(1, P // 5))
    y[:P] = b - b.mean()
    for s in range(P, n, P):
        e = min(s + P, n); a = y[s - P:e - P]
        prev = np.concatenate(([y[s - P - 1] if s > P else 0.0], a[:-1]))
        y[s:e] = decay * 0.5 * (a + prev)
    x = np.interp(np.arange(int(dur * SR)) * f / real, np.arange(n), y)
    x /= np.abs(x).max() + 1e-9
    return env(x, 0.002, min(0.12, dur / 3))

def celesta(m, dur=1.3):
    f = hz(m); t = tt(dur)
    x = (np.sin(2 * np.pi * f * t) * np.exp(-t / .5) + .28 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t / .16)
         + .08 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t / .06))
    x += filt(noise(dur) * np.exp(-t / .004), 2500, 8000) * .15
    return env(x * .7, 0.003, .15)

def brass(m, d, soft=False):
    """cornet (bright) or, soft, a horn: two slightly detuned saws with a breathy attack and a late vibrato"""
    f = hz(m); t = tt(d); x = 0
    vib = 1 + .004 * np.sin(2 * np.pi * 5.2 * t) * np.clip((t - .15) / .2, 0, 1)
    for det in (-.0025, .0025):
        ph = 2 * np.pi * np.cumsum(f * (1 + det) * vib) / SR
        x = x + sum(np.sin(k * ph) / k ** (1.7 if soft else 1.1) for k in range(1, 10) if f * k < 6000)
    x = filt(x, None, 1400 if soft else 3200, 1)
    return env(x * .3 * (.75 + .25 * np.exp(-t / .12)), .05 if soft else .022, .09)

def tuba(m, d=.45):
    f = hz(m); t = tt(d)
    x = sum(a * np.sin(2 * np.pi * f * k * t) for k, a in ((1, 1), (2, .6), (3, .34), (4, .18), (5, .09), (6, .05)))
    return env(x * np.exp(-t / .35) * .6, .018, .1)

def sleigh(d=.16):
    t = tt(d)
    x = sum(np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) for f in (4180, 5320, 6440, 7310))
    x = x * .25 + filt(noise(d), 5000, 9000) * .5
    return env(x * np.exp(-t / .045), .002, .03)

def pad(notes, dur, a=0.8, r=1.0):
    t = tt(dur); x = np.zeros((len(t), 2))
    for m in notes:
        for ch, det in ((0, -0.0022), (1, 0.0022), (0, .0009), (1, -.0009)):
            p = rng.uniform(0, 6.3); ph = 2 * np.pi * hz(m) * (1 + det) * t + p
            x[:, ch] += np.sin(ph) + .25 * np.sin(2 * ph) + .08 * np.sin(3 * ph)
    x /= 2.5 * len(notes)
    return x * env(np.ones(len(t)), min(a, dur / 2), min(r, dur / 2))[:, None]

# ---------------------------------------------------------------- noise tools
def sweep_noise(d, f0, f1, width=0.9):
    n = int(d * SR); out = np.zeros(n + 2048); w = np.hanning(1024); f = np.fft.rfftfreq(1024, 1 / SR)
    for s in range(0, n, 256):
        fc = f0 * (f1 / f0) ** (s / n)
        H = np.exp(-0.5 * (np.log2(np.maximum(f, 20) / fc) / width) ** 2)
        out[s:s + 1024] += np.fft.irfft(np.fft.rfft(rng.standard_normal(1024) * w) * H) * w
    out = out[:n]
    return out / (np.abs(out).max() + 1e-9)

def click(d=.02, lo=1500, hi=7000, dec=.004):
    return env(filt(noise(d) * np.exp(-tt(d) / dec), lo, hi), .0005, .004)
def ring_modes(d, modes):
    t = tt(d)
    return sum(a * np.sin(2 * np.pi * f * t + rng.uniform(0, 1)) * np.exp(-t / dc) for f, a, dc in modes)
def mixat(d, *items):
    x = np.zeros(int(d * SR))
    for t, y, g in items:
        i = int(t * SR); m = min(len(y), len(x) - i)
        if m > 0: x[i:i + m] += y[:m] * g
    return x
def wood(f, dur=.09): return env(ring_modes(dur, [(f, 1, .022), (f * 2.41, .28, .009), (f * 3.9, .1, .004)]), .0008, .02)
def thud(f=90, d=.14, dirt=.5):
    t = tt(d)
    low = np.sin(2 * np.pi * np.cumsum(f * (1 + .7 * np.exp(-t / .012))) / SR) * np.exp(-t / .035)
    return env(low + filt(noise(d), 200, 2600) * np.exp(-t / .016) * dirt, .002, .03)
def glide(f0, f1, d, harm=1, vib=0.0, rate=6.0):
    t = tt(d); f = f0 * (f1 / f0) ** (t / d) * (1 + vib * np.sin(2 * np.pi * rate * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    return sum(np.sin(k * ph) / k for k in range(1, harm + 1))

def reed(m, d):
    """a warm clarinet-like reed, soft attack"""
    f = hz(m); t = tt(d)
    vib = 1 + .0035 * np.sin(2 * np.pi * 4.8 * t) * np.clip((t - .18) / .25, 0, 1)
    ph = 2 * np.pi * np.cumsum(f * vib) / SR
    x = sum(a * np.sin(k * ph) for k, a in ((1, 1), (2, .08), (3, .34), (5, .12), (7, .045)) if f * k < 7000)
    x += filt(noise(d), f * 2, f * 6) * .012
    return env(x * .55 * (.8 + .2 * np.exp(-t / .2)), min(.05, d / 4), min(.11, d / 3))
def mallet(m, d):
    """a soft wooden mallet with a little hum under it, so it sings on long notes"""
    f = hz(m); t = tt(d)
    x = (np.sin(2 * np.pi * f * t) * np.exp(-t / .55) + .22 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t / .22)
         + .12 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t / .07) + .2 * np.sin(2 * np.pi * f * t) * np.exp(-t / 2.0))
    return env(x * .7, .012, min(.12, d / 3))

# ---------------------------------------------------------------- effects
def swell(d): return np.sin(np.pi * np.linspace(0, 1, int(d * SR))) ** 1.4
def air(d, peak, f0, f1):
    x = sweep_noise(d, f0, f1); t = tt(d)[:len(x)]
    e = np.where(t < peak, .15 + .85 * np.clip(t / peak, 0, 1) ** 1.6, np.exp(-np.maximum(t - peak, 0) / ((d - peak) / 3)))
    return env(x * e, .05, .2)
def whoosh(d, f0, f1): x = sweep_noise(d, f0, f1); return env(x * swell(d)[:len(x)], .02, .05)
def chime(m, d=.9): return celesta(m, d)
def pop_(f=520): d = .09; return env(glide(f, f * 2.1, d) * np.exp(-tt(d) / .03), .003, .02)
def upslide(f0, f1, d=.3): return env(glide(f0, f1, d, 2) * np.sin(np.pi * np.linspace(.08, .95, int(d * SR))), .03, .08)
def step_wood(f=260): return mixat(.16, (0, wood(f, .1), .8), (0, thud(105, .12, .3), .8))
def step_soft(f=120): return mixat(.14, (0, thud(f, .11, .35), 1))
def steam(d=.5): return env(filt(noise(d), 2500, 7500) * swell(d), .05, .15)
def creak(d=.7, f0=190, f1=260, rate=28):
    t = tt(d); f = f0 + (f1 - f0) * t / d + 12 * np.sin(2 * np.pi * 5 * t)
    ph = 2 * np.pi * np.cumsum(f) / SR; x = sum(np.sin(k * ph) / k for k in range(2, 14))
    grain = np.clip(np.sin(2 * np.pi * np.cumsum(rate + 20 * t / d) / SR), 0, 1) ** 3
    return env(filt(x, 500, 2200) * (.25 + grain) * swell(d), .02, .1)
def horns(notes, d, soft=True):
    return sum(brass(m, d, soft) for m in notes)

def cheer(d=1.5):
    y = np.zeros(int(d * SR))
    for _ in range(26):
        ln = rng.uniform(.5, 1.0); f0 = rng.uniform(240, 460)
        g_ = glide(f0, f0 * rng.uniform(1.15, 1.45), ln, 9, .03, rng.uniform(4, 7))
        g_ = filt(g_, 500, 2300) * swell(ln)[:len(g_)]
        i = int(rng.uniform(0, .25) * SR); m = min(len(g_), len(y) - i); y[i:i + m] += g_[:m] * rng.uniform(.4, 1)
    y += filt(noise(d), 800, 3500) * np.clip(tt(d) / .15, 0, 1) * np.exp(-tt(d) / .5) * np.abs(y).max() * .25
    return env(y * np.exp(-np.maximum(tt(d) - .5, 0) / .45), .06, .2)
def snap(): return mixat(.25, (0, click(.03, 1800, 9000, .006), 1), (.012, whoosh(.16, 3000, 800), .5), (0, pop_(900), .25))
def far_boom():
    d = 1.3; t = tt(d)
    return env(filt(np.sin(2 * np.pi * np.cumsum(46 + 30 * np.exp(-t / .08)) / SR) * np.exp(-t / .35) + filt(noise(d), 40, 260) * np.exp(-t / .3) * 1.4, 30, 240), .03, .3)
def dust(d=.9):
    x = filt(noise(d), 2500, 6500) * np.exp(-tt(d) / .35) * .2
    for t0 in rng.uniform(.02, d - .1, 45): i = int(t0 * SR); c_ = click(.012, 1500, 6000, .002); x[i:i + len(c_)] += c_ * rng.uniform(.1, .5) * (1 - t0 / d)
    return env(x, .08, .2)
def crack():
    return mixat(.8, (0, click(.04, 500, 9000, .008), 1), (.004, wood(230, .3), 1), (.0, thud(75, .35, .5), .9), (.035, click(.03, 900, 6000, .007), .7), (.075, wood(540, .12), .5), (.12, click(.02, 1200, 5000), .35))
def shop_bell(): return ring_modes(1.1, [(2093, 1, .35), (3136, .5, .22), (4699, .2, .1), (2105, .5, .3)])
def click_together(): return mixat(.35, (0, click(.02, 1800, 8000, .004), 1), (.0, wood(820, .12), .9), (.0, thud(160, .1, .2), .6), (.015, chime(89, .3), .22))
def crowd_raw(d):
    n = int(d * SR); x = np.zeros((n, 2))
    for ch in (0, 1):
        for lo, hi, rate in ((300, 700, 3.0), (600, 1300, 4.5), (1300, 2800, 6.0)):
            w = filt(noise(d), None, rate, 1); w = np.clip(1 + .6 * w / (w.std() * 2 + 1e-9), .2, None)
            x[:, ch] += filt(noise(d), lo, hi) * w[:n]
    x /= np.sqrt((x ** 2).mean())
    voices = np.zeros((n, 2))
    for _ in range(int(d * 30)):
        ln = rng.uniform(.25, .8); f0 = rng.uniform(140, 420)
        g_ = glide(f0, f0 * rng.uniform(.85, 1.2), ln, 12, .03, rng.uniform(4, 7))
        form = rng.choice([520, 700, 850])
        y = filt(g_, form * .75, form * 1.35) + .4 * filt(g_, 1700, 2600)
        y *= np.sin(np.pi * np.linspace(0, 1, len(y))) ** 1.5
        put(voices, rng.uniform(0, d - ln), y, rng.uniform(.4, 1), rng.uniform(-.8, .8))
    voices /= np.sqrt((voices ** 2).mean())
    z = filt(x * .65 + voices * .85, 180, 4200)
    return z / np.sqrt((z ** 2).mean())
# ---------------------------------------------------------------- backgrounds
def wind_(d, lo, hi, gust):
    x = np.stack([filt(noise(d), lo, hi, 1) for _ in range(2)], 1)
    w = filt(noise(d), None, 1.0, 1); w /= np.abs(w).max() + 1e-9
    x *= (1 + gust * w)[:, None]
    return x / np.sqrt((x ** 2).mean())
def chirp():
    f = rng.uniform(2600, 3600); items = []
    for k in range(int(rng.integers(2, 4))):
        d = rng.uniform(.04, .08)
        items.append((k * .09, env(glide(f * rng.uniform(.85, 1), f * rng.uniform(1.05, 1.3), d), .008, .02), rng.uniform(.6, 1)))
    return mixat(.4, *items)
def water_raw(d):
    x = np.stack([filt(noise(d), 250, 1700, 1) for _ in range(2)], 1)
    for ch in (0, 1):
        w = filt(noise(d), None, 9, 1); x[:, ch] *= np.clip(1 + .55 * w / (w.std() + 1e-9), .15, None)
        for _ in range(int(d * 14)):
            ln = rng.uniform(.03, .08); f = rng.uniform(450, 1300); i = int(rng.uniform(0, d - ln) * SR)
            y = env(glide(f, f * 1.6, ln), .008, .02) * x[:, ch].std() * rng.uniform(.5, 1.6); x[i:i + len(y), ch] += y
    return x / np.sqrt((x ** 2).mean())
def limit(x, ceil, rel=0.08):
    a = np.abs(x) if x.ndim == 1 else np.abs(x).max(1)
    hop = 48; m = int(np.ceil(len(a) / hop))
    pk = np.pad(a, (0, m * hop - len(a))).reshape(m, hop).max(1)
    need = np.minimum(1, ceil / np.maximum(pk, 1e-9))
    need = np.lib.stride_tricks.sliding_window_view(np.pad(need, (5, 5), constant_values=1), 11).min(1)
    g = np.empty(m); cur = 1.0; k = np.exp(-hop / (rel * SR))
    for i in range(m):
        cur = need[i] if need[i] < cur else 1 - (1 - cur) * k
        cur = min(cur, need[i]); g[i] = cur
    g = np.minimum(np.interp(np.arange(len(a)), np.arange(m) * hop + hop / 2, g), 1)
    g = np.minimum(g, np.minimum(1, ceil / np.maximum(a, 1e-9)))
    return x * (g if x.ndim == 1 else g[:, None])

# ---------------------------------------------------------------- files
def write(path, x):
    y = (np.clip(x, -1, 1 - 2 ** -23) * 2 ** 23).astype("<i4")
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2); w.setsampwidth(3); w.setframerate(SR)
        w.writeframes(y.reshape(-1, 1).view(np.uint8).reshape(-1, 4)[:, :3].tobytes())
def lufs(path):
    out = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True, encoding="utf-8", errors="replace").stderr.split("Summary:")[-1]
    return float(re.search(r"I:\s+(-?[\d.]+)", out)[1]), float(re.search(r"Peak:\s+(-?[\d.]+) dBFS", out)[1])

# ---------------------------------------------------------------- one film's mix
class Film:
    """S(shot) / E(shot) = its start / end, word(shot, w) and cue(name) = moments, all in seconds of the film.
    note() + close() make music section by section, fx() places a hit, air() lays a place's background, master() mixes and writes."""
    def __init__(self, folder):
        self.V = V = Path(folder)
        self.T = T = json.loads((V / "data/timing.json").read_text(encoding="utf-8"))
        self.C = json.loads((V / "data/cues.json").read_text(encoding="utf-8"))
        self.FPS = T["fps"]; self.DUR = T["frames"] / T["fps"]; self.N = int(round(self.DUR * SR))
        self.SHOTS = {s["id"]: s for s in T["shots"]}
        self.TMP = V / "tmp" / "sound"; self.TMP.mkdir(parents=True, exist_ok=True); (V / "public").mkdir(exist_ok=True)
        self.ta = np.arange(self.N) / SR
        self.fxbus, self.amb, self.music, self.sec = self.bus(), self.bus(), self.bus(), self.bus()
        self.placed, self.expect, self.notes = {}, {}, []
    def bus(self): return np.zeros((self.N, 2))
    def S(self, i): return self.SHOTS[i]["from"] / self.FPS
    def E(self, i): return min(self.SHOTS[i]["to"] / self.FPS, self.DUR)
    def word(self, i, w, n=0, edge="a"):
        hits = [x for x in self.SHOTS[i]["words"] if norm(x["w"]) == w.lower()]
        if n >= len(hits): raise SystemExit(f"{i} has no word '{w}': change data/cues.json or scripts/sound.py")
        return hits[n][edge]
    def cue(self, name):
        if name not in self.C: raise SystemExit(f"no cue '{name}' in data/cues.json: add it, or rewrite scripts/sound.py for this story")
        c = self.C[name]
        return (self.word(c["shot"], c["word"], c.get("n", 0), c.get("edge", "a")) if "word" in c else self.S(c["shot"])) + c.get("off", 0)

    def fx(self, name, t, x, rel, pan=0.0, send=.1, room=(.7, .14, 5000), on=None):
        """a single hit at time t, peak `rel` dB against the voice. on = the picture moment it must land on (checked by sound-check.py)"""
        x = x / (np.abs(x).max() + 1e-9)
        b_ = np.zeros((int(len(x) + .5 * SR), 2)); put(b_, 0, x, 1, pan)
        if send: b_ = reverb(b_, send * .35, *room)
        b_ *= db(TARGET_V + rel) / np.abs(b_).max(); b_[-2400:] *= np.linspace(1, 0, 2400)[:, None]
        put(self.fxbus, t, b_); self.placed[name] = t
        if on is not None: self.expect[name] = on
    def air(self, t0, t1, x, level, fade=.12):
        """a stereo background (wind_, water_raw, crowd_raw) between t0 and t1 at `level` dB"""
        i = int(round(t0 * SR)); n = min(len(x), self.N - i)
        t = np.arange(n) / SR + t0
        self.amb[i:i + n] += x[:n] * (np.interp(t, [t0, t0 + fade, t1 - fade, t1], [0, 1, 1, 0]) * db(level))[:, None]
    def note(self, t, voice, m, d, g=1.0, pan=0.0):
        """one note (midi number) of `voice` = reed, mallet, celesta, pluck... into the current section"""
        self.notes.append((voice.__name__, round(t, 3), round(t + d, 3)))
        put(self.sec, t, voice(m, d), g, pan)
    def close(self, t0, t1, level, wet=.2, fade=.25, fin=.03, lp=7500):
        """finish the section: room, one balance to `level` dB (RMS), keep t0..t1"""
        y = reverb(filt(self.sec, 55, lp), wet) * np.interp(self.ta, [t0 - fin, t0, t1 - fade, t1], [0, 1, 1, 0])[:, None]
        m = np.abs(y).max(1) > 1e-4
        if m.any(): self.music += y * (db(level) / np.sqrt((y[m] ** 2).mean()))
        self.sec = self.bus()

    def master(self):
        """voice + ducking + room for the words + loudness -15 LUFS; writes public/mix.wav, bed.wav, voice-only.wav and stems in tmp/sound/"""
        V, N, T, ta = self.V, self.N, self.T, self.ta
        src = V / "public" / T["voice"] if T["voice"] != "none" else None
        voice = np.zeros(N); silent = not (src and src.exists())
        if silent:
            print(f"WARNING: NO VOICE ({'timing.json says none' if not src else str(src) + ' is missing'}). The voice is SILENCE: a placeholder mix, never ship it.")
        else:
            raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(src), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
            v = np.frombuffer(raw, "<f4").astype(float)[:N]; voice[:len(v)] = v
        WORDS = [w for s in T["shots"] for w in s["words"]]
        words = np.zeros(N, bool)
        for w in WORDS: words[int(w["a"] * SR):int(w["b"] * SR)] = True
        speech = words
        if not silent:
            hop = 480
            lv = np.sqrt((np.pad(voice, (0, (-N) % hop)).reshape(-1, hop) ** 2).mean(1))
            on = lv > np.sqrt((voice[words] ** 2).mean()) * db(-24)
            on = on | np.concatenate(([False], on[:-1])) | np.concatenate((on[1:], [False]))
            speech = np.repeat(on, hop)[:N] & words
            voice *= db(TARGET_V) / np.sqrt((voice[speech] ** 2).mean())
            voice = limit(voice, db(-3.0))
        hop = 240
        tgt = speech[::hop].astype(float); tgt = np.concatenate((tgt[int(.06 * SR / hop):], np.zeros(int(.06 * SR / hop))))
        dk = np.zeros(len(tgt)); cur = tgt[0]
        ka, kr = 1 - np.exp(-hop / (SR * .06 / 2.2)), 1 - np.exp(-hop / (SR * .25 / 2.2))
        for i, x in enumerate(tgt):
            cur += (x - cur) * (ka if x > cur else kr); dk[i] = cur
        duck = np.interp(np.arange(N), np.arange(len(dk)) * hop, dk)

        m2 = 1 << int(np.ceil(np.log2(N + 4096))); f = np.fft.rfftfreq(m2, 1 / SR)
        def carve(x, amount):
            dip = db(-amount * np.exp(-0.5 * (np.log2(np.maximum(f, 20) / 2450) / 0.7) ** 2))
            return np.fft.irfft(np.fft.rfft(x, m2, axis=0) * dip[:, None], m2, axis=0)[:N]
        music = carve(self.music, 4.0) * db(-5.0 * duck)[:, None]
        fxbus = self.fxbus * db(-2.0 * duck)[:, None]
        amb = self.amb.copy()
        def ratio_db(x, a, b):
            i, j = int(a * SR), int(b * SR); m = speech[i:j]
            if silent or m.sum() < .03 * SR: return 99.0
            return 10 * np.log10((voice[i:j][m] ** 2).mean() / max((x[i:j][m] ** 2).mean(), 1e-12))
        def guard(x, scene_db, word_db):
            """the gain that never lets a stem come closer to the voice than this, shot by shot and then word by word"""
            total = np.zeros(N)
            for _ in range(2):
                g = np.zeros(N)
                for s in T["shots"]:
                    c_ = min(0.0, ratio_db(x * db(total)[:, None], self.S(s["id"]), self.E(s["id"])) - scene_db)
                    if c_ < 0: g = np.minimum(g, np.interp(ta, [self.S(s["id"]) - .01, self.S(s["id"]) + .02, self.E(s["id"]) - .02, self.E(s["id"]) + .01], [0, c_, c_, 0]))
                total += g
                w_ = np.zeros(N)
                for w in WORDS:
                    c_ = min(0.0, ratio_db(x * db(total)[:, None], w["a"], w["b"]) - word_db)
                    if c_ < 0: w_ = np.minimum(w_, np.interp(ta, [w["a"] - .05, w["a"], w["b"], w["b"] + .05], [0, c_, c_, 0]))
                total += w_
            return db(total)[:, None]
        music = music * guard(music, 16.0, 12.5); amb = amb * guard(amb, 17.0, 12.5); fxbus = fxbus * guard(fxbus, 12.0, 7.0)

        voice2 = np.stack([voice, voice], 1)
        ends = np.ones(N); ni, no = int(.008 * SR), int(.12 * SR)
        ends[:ni] = np.linspace(0, 1, ni); ends[-no:] = np.cos(np.linspace(0, np.pi / 2, no)) ** 2; ends[-1] = 0
        stems = {"music": music, "fx": fxbus, "amb": amb}
        for x in list(stems.values()) + [voice2]: x *= ends[:, None]
        bed = sum(stems.values())
        gain = 1.0
        for _ in range(6):
            pre = (voice2 + bed) * gain
            post = limit(pre, db(-1.8))
            write(V / "public/mix.wav", post)
            I, TP = lufs(V / "public/mix.wav")
            if abs(I + 15.0) < 0.1: break
            gain *= db(-15.0 - I)
        lg = np.where(np.abs(pre).max(1) > 1e-9, np.abs(post).max(1) / np.maximum(np.abs(pre).max(1), 1e-9), 1.0)[:, None]
        write(V / "public/bed.wav", bed * gain * lg)
        write(V / "public/voice-only.wav", voice2 * gain * lg)
        for n_, x in stems.items(): write(self.TMP / f"{n_}.wav", x * gain * lg)
        (self.TMP / "placed.json").write_text(json.dumps({"cues": self.placed, "expect": self.expect, "notes": self.notes, "silent_voice": silent}), encoding="utf-8")
        print(f"mix.wav {N / SR:.3f}s  I={I} LUFS  TP={TP} dBTP  master gain {20 * np.log10(gain):+.2f} dB  limiter max {20 * np.log10(lg.min()):.2f} dB  {len(self.placed)} effects, {len(self.notes)} notes")
