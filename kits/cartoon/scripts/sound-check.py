#!/usr/bin/env python3
"""Numbers for the soundtrack. Run after sound.py, with the same python. Exit code 1 if anything fails.
No story in here: what must land on the picture is what sound.py marked with fx(..., on=...). With a silent voice the voice checks are skipped."""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np
from sound_tools import SR, norm, wave

V = Path(__file__).resolve().parent.parent
TMP = V / "tmp/sound"
T = json.loads((V / "data/timing.json").read_text(encoding="utf-8"))
SCRIPT = json.loads((V / "data/script.json").read_text(encoding="utf-8"))
FPS = T["fps"]; DUR = T["frames"] / FPS; N = int(round(DUR * SR))
SH = {s["id"]: s for s in T["shots"]}
RESULTS = []
def S(i): return SH[i]["from"] / FPS
def E(i): return SH[i]["to"] / FPS
def d(x): return 20 * np.log10(max(x, 1e-9))
def rms(x): return float(np.sqrt((x ** 2).mean())) if x.size else 0.0
def cut(x, a, b): return x[int(a * SR):int(b * SR)]
def verdict(ok, name, detail):
    RESULTS.append(bool(ok)); print(f"{'PASS' if ok else 'FAIL'}  {name}: {detail}")
def read(p):
    with wave.open(str(p), "rb") as w:
        assert w.getframerate() == SR and w.getsampwidth() == 3 and w.getnchannels() == 2
        b = np.frombuffer(w.readframes(w.getnframes()), np.uint8).reshape(-1, 3)
    y = np.zeros((len(b), 4), np.uint8); y[:, 1:] = b
    return (y.view("<i4").reshape(-1, 2) / 2 ** 31).astype(float)

mix, bed, vo = (read(V / f"public/{n}.wav") for n in ("mix", "bed", "voice-only"))
music, fx, amb = (read(TMP / f"{n}.wav") for n in ("music", "fx", "amb"))
placed = json.loads((TMP / "placed.json").read_text(encoding="utf-8"))
silent = placed["silent_voice"]; cues = placed["cues"]

verdict(len(mix) == len(bed) == len(vo) == N, "LENGTH", f"mix {len(mix)} bed {len(bed)} voice-only {len(vo)} samples, film {N} ({DUR:.3f} s, {T['frames']} frames)")
o = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(V / "public/mix.wav"), "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True, encoding="utf-8", errors="replace").stderr.split("Summary:")[-1]
g = lambda k: float(re.search(k + r":\s+(-?[\d.]+)", o)[1])
verdict(-15.5 <= g("I") <= -14.5, "LOUDNESS", f"{g('I')} LUFS integrated, range {g('LRA')} LU")
verdict(g("Peak") <= -1.0, "TRUE PEAK", f"{g('Peak')} dBTP, clipped samples {int((np.abs(mix) >= .999).sum())}")
verdict(np.abs(mix - vo - bed).max() < 1e-4, "STEMS", f"mix - voice - bed = {np.abs(mix - vo - bed).max():.6f}")

if silent: print("SKIP  voice checks: the voice is a silent placeholder")
else:
    words = np.zeros(N, bool)
    for s in T["shots"]:
        for w in s["words"]: words[int(w["a"] * SR):int(w["b"] * SR)] = True
    x = vo[:, 0]; hop = 480
    lv = np.sqrt((np.pad(x, (0, (-N) % hop)).reshape(-1, hop) ** 2).mean(1)); on = lv > rms(x[words]) * 10 ** (-24 / 20)
    on = on | np.r_[False, on[:-1]] | np.r_[on[1:], False]
    speech = np.repeat(on, hop)[:N] & words
    print("\nSHOT  voice over music   over everything")
    low_m, low_b = [], []
    for s in T["shots"]:
        i, j = int(S(s["id"]) * SR), int(E(s["id"]) * SR); m = speech[i:j]
        if not m.any(): continue
        v_ = d(rms(vo[i:j][m])); r = min(v_ - d(rms(music[i:j][m])), 99); r2 = v_ - d(rms(bed[i:j][m]))
        if r < 12: low_m.append(s["id"])
        if r2 < 9: low_b.append(s["id"])
        print(f"{s['id']}        {r:6.1f}            {r2:6.1f}")
    verdict(not low_m, "VOICE OVER MUSIC >= 12 dB in every scene", f"below: {low_m or 'none'}")
    verdict(not low_b, "VOICE OVER MUSIC + EFFECTS + AIR >= 9 dB in every scene", f"below: {low_b or 'none'}")



# ---------------------------------------------------------------- against the picture
errs = {n: round((cues[n] - t) * 1000) for n, t in placed["expect"].items()}
verdict(all(abs(x) <= 40 for x in errs.values()), "EFFECTS land on the picture (ms)", f"{len(errs)} checked, worst {max(errs.values(), key=abs) if errs else 0} ms")
quiet = [n for n, t in cues.items() if d(np.abs(cut(fx, t, t + .25)).max()) < -50]
verdict(not quiet, "EACH EFFECT is audible in the effects stem", f"{len(cues)} effects; silent: {quiet or 'none'}")
under = music + amb
step = np.abs(np.diff(under, axis=0)).max(1)
worst = max((step[int(t * SR) - 240:int(t * SR) + 240].max() / (np.percentile(step[int(t * SR) - 9600:int(t * SR) + 9600], 99.9) + 1e-9), s["id"]) for s in T["shots"][1:] for t in [S(s["id"])])
verdict(worst[0] < 2.0, "NO CLICK at any cut (music, air)", f"biggest sample step at a cut is {worst[0]:.2f} x the usual one nearby ({worst[1]})")

lv = np.array([rms(mix[i:i + 480]) for i in range(0, N, 480)])
runs, start = [], None
for i, q in enumerate(list(lv < 10 ** (-60 / 20)) + [False]):
    if q and start is None: start = i
    if not q and start is not None:
        if (i - start) * .01 >= .3: runs.append((round(start * .01, 2), round(i * .01, 2)))
        start = None
verdict(not runs, "NO DEAD SILENCE (< -60 dBFS for 0.3 s)", f"{runs or 'none'}")
for name, z in (("mix", mix), ("bed", bed), ("voice-only", vo)):
    ends = max(np.abs(z[0]).max(), np.abs(z[-1]).max())
    verdict(ends < .001, f"NO CLICK at start or end ({name})", f"end samples {ends:.5f}")

if not silent:
    sys.path.insert(0, str(V.parents[1] / "tools"))
    from wordcheck import check
    state, text = check(V)
    if state != "SKIP": RESULTS.append(state == "PASS")
    print(f"{state}  {text}")

print(f"\n{sum(RESULTS)}/{len(RESULTS)} checks pass" + ("  (PLACEHOLDER VOICE)" if silent else ""))
sys.exit(0 if all(RESULTS) else 1)
