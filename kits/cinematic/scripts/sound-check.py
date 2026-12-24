#!/usr/bin/env python3
"""Numbers for the soundtrack. Run after sound.py:  sound-check   (prints PASS / FAIL / SKIP, exit 1 on a FAIL)"""
import json, re, subprocess, sys, wave
from pathlib import Path
import numpy as np

V = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(V.parents[1] / "tools"))
TMP = V / "tmp/sound"; SR = 48000
T = json.loads((V / "data/timing.json").read_text(encoding="utf-8"))
FPS = T["fps"]; N = int(round(T["frames"] / FPS * SR))
RESULTS = []

def read(p):
    if not p.exists(): sys.exit(f"FAIL  sound: {p.name} is missing, run the sound step")
    with wave.open(str(p), "rb") as w:
        assert w.getframerate() == SR and w.getsampwidth() == 3 and w.getnchannels() == 2
        b = np.frombuffer(w.readframes(w.getnframes()), np.uint8).reshape(-1, 3)
    y = np.zeros((len(b), 4), np.uint8); y[:, 1:] = b
    return (y.view("<i4").reshape(-1, 2) / 2 ** 31).astype(float)

def d(x): return 20 * np.log10(max(x, 1e-9))
def rms(x): return float(np.sqrt((x ** 2).mean())) if x.size else 0.0
def verdict(ok, name, detail):
    RESULTS.append(bool(ok)); print(f"{'PASS' if ok else 'FAIL'}  {name}: {detail}")

mix, bed, vo = (read(V / f"public/{n}.wav") for n in ("mix", "bed", "voice-only"))
music = read(TMP / "music.wav")
if len(mix) != N or len(bed) != N or len(vo) != N:
    sys.exit("FAIL  sound length: the soundtrack and data/timing.json do not match, run the sound step again")
verdict(True, "LENGTH", f"{N / SR:.3f} s")
o = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(V / "public/mix.wav"), "-af", "ebur128=peak=true", "-f", "null", "-"],
                   capture_output=True, text=True, encoding="utf-8", errors="replace").stderr.split("Summary:")[-1]
g = lambda k: float(re.search(k + r":\s+(-?[\d.]+)", o)[1])
verdict(-15.5 <= g("I") <= -14.0, "LOUDNESS", f"{g('I')} LUFS")
verdict(g("Peak") <= -1.0, "TRUE PEAK", f"{g('Peak')} dBTP")
verdict(np.abs(mix - vo - bed).max() < 1e-4, "STEMS", "voice + bed = mix")

speech = np.zeros(N, bool)
for s in T["shots"]:
    for w in s["words"]: speech[int(w["a"] * SR):int(w["b"] * SR)] = True
low_m, low_b = [], []
for s in T["shots"]:
    i, j = int(s["from"] / FPS * SR), min(N, int(s["to"] / FPS * SR)); m = speech[i:j]
    if not m.any(): continue
    v_ = d(rms(vo[i:j][m]))
    if v_ - d(rms(music[i:j][m])) < 12: low_m.append(s["id"])
    if v_ - d(rms(bed[i:j][m])) < 9: low_b.append(s["id"])
verdict(not low_m, "VOICE OVER MUSIC >= 12 dB in every shot", f"below: {low_m or 'none'}")
verdict(not low_b, "VOICE OVER MUSIC + EFFECTS >= 9 dB in every shot", f"below: {low_b or 'none'}")

lv = np.array([rms(mix[i:i + 480]) for i in range(0, N - 4800, 480)])
run_, longest = 0, 0
for q in lv < 10 ** (-60 / 20):
    run_ = run_ + 1 if q else 0; longest = max(longest, run_)
verdict(longest < 30, "NO DEAD SILENCE (0.3 s)", f"longest quiet stretch {longest / 100:.2f} s")

if T["voice"] == "none" or not (V / "public" / T["voice"]).exists():
    print("SKIP  voice checks: there is no voice yet (beeps stand in)")
else:
    from wordcheck import check
    state, text = check(V)
    if state != "SKIP": RESULTS.append(state == "PASS")
    print(f"{state}  {text}")
print(f"\n{sum(RESULTS)}/{len(RESULTS)} checks pass")
sys.exit(0 if all(RESULTS) else 1)
