"""data/sounds.json -> music, air, effects and the voice mix (public/mix.wav). You only edit the json file."""
import json, sys
from pathlib import Path
from sound_tools import *

ROOT = Path(__file__).resolve().parents[1]
M = Film(ROOT)
J = json.loads((ROOT / "data" / "sounds.json").read_text(encoding="utf-8"))

def stop(msg):
    print(msg, file=sys.stderr); sys.exit(1)
def steps(d, gap):
    return mixat(d + .2, *[(k * gap, step_wood(230 + 30 * (k % 2)), .9) for k in range(max(1, int(d / gap)))])
SOUNDS = {
    "whoosh": lambda d: air(d or 1.4, .8, 160, 1500), "thud": lambda d: thud(80, .3, .5), "boing": lambda d: glide(150, 420, .35, 2, .06, 14),
    "pop": lambda d: pop_(560), "ding": lambda d: chime(84, .9), "sad": lambda d: mixat(1.3, (0, reed(58, .35), 1), (.38, reed(56, .35), 1), (.76, reed(53, .5), 1)),
    "gasp": lambda d: mixat(.5, (0, air(.4, .3, 500, 2600), 1), (.02, reed(77, .3), .5)), "run": lambda d: steps(d or 1.0, .19), "steps": lambda d: steps(d or 1.6, .4),
    "door": lambda d: mixat(.9, (0, creak(.5, 170, 270), .7), (.5, thud(110, .2), 1)), "cheer": lambda d: cheer(d or 1.5), "bell": lambda d: shop_bell(),
    "tada": lambda d: mixat(1.5, (0, brass(65, .16), .8), (.18, brass(69, .16), .8), (.36, brass(72, .8), 1), (.36, brass(77, .8), .7)), "crack": lambda d: crack(), "rise": lambda d: upslide(220, 900, d or .8),
}
# ---- music: a short tune that repeats; every note is our own
TUNES = {  # beat seconds, melody (note, beats), bass, lead sound, level
    "sunny": (.34, [(72, 1), (76, 1), (79, 1), (76, 1), (77, 2), (74, 2), (71, 1), (74, 1), (77, 1), (74, 1), (76, 2), (72, 2)], [48, 55, 52, 55, 50, 57, 55, 47], pluck, -27),
    "sneaky": (.42, [(57, 1), (60, 1), (64, 1), (63, 2), (0, 1), (57, 1), (60, 1), (65, 1), (64, 2), (0, 2)], [33, 40, 33, 40, 32, 39, 33, 40], mallet, -27),
    "sad": (.62, [(69, 2), (67, 1), (64, 3), (65, 2), (64, 1), (60, 3)], [45, 52, 41, 48], celesta, -28),
}
music = J.get("music", "none")
if music != "none":
    if music not in TUNES: stop(f'No music "{music}". Choose: {", ".join(TUNES)}, none')
    beat, tune, bass, lead, level = TUNES[music]; t = k = 0
    while t < M.DUR - .6:
        n, ln = tune[k % len(tune)]
        if n: M.note(t, lead, n, *([min(ln * beat + .5, M.DUR - t)] if lead is not mallet else [ln * beat + .3]), .55, .25)
        t += ln * beat; k += 1
    for i in range(int((M.DUR - .6) / (2 * beat))): M.note(i * 2 * beat, pluck, bass[i % len(bass)], 1.0, .6, -.2)
    M.close(0, M.DUR, level, fade=.4)
# ---- effects
for i, e in enumerate(J.get("effects", [])):
    if e["sound"] not in SOUNDS: stop(f'No sound "{e["sound"]}". Choose: {", ".join(SOUNDS)}')
    if e["shot"] not in M.SHOTS: stop(f'sounds.json names shot {e["shot"]}, which is not in the film')
    if e.get("word"):
        want = norm(e["word"]); hits = [w["a"] for w in M.SHOTS[e["shot"]]["words"] if norm(w["w"]) == want]
        if not hits: stop(f'{e["shot"]} has no word "{e["word"]}"')
        at = hits[0] + e.get("at", 0)
    else: at = M.S(e["shot"]) + e.get("at", 0)
    M.fx(f'{e["shot"]}_{e["sound"]}_{i}', max(0, at), SOUNDS[e["sound"]](e.get("for")), e.get("level", -8), 0, .15)
# ---- the air of the place
where = J.get("air", "none")
if where in ("birds", "night", "room"): M.air(0, M.DUR, wind_(M.DUR, 120 if where != "room" else 80, 900 if where == "birds" else 420, .35), -46 if where != "room" else -52)
elif where != "none": stop(f'No air "{where}". Choose: birds, night, room, none')
if where == "birds":
    for k in range(int(M.DUR / 2.7)): put(M.amb, .5 + k * 2.7, chirp(), db(TARGET_V - 24), [-.6, .5, -.2][k % 3])
M.master()
