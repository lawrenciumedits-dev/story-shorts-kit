#!/usr/bin/env python3
"""SOUND, the STORY part: which music, effects and air play when. The instruments and the mixing are in sound_tools.py.
Run:  node tools/run.mjs <project> sound      then the check step
Every time comes from data/timing.json (words), data/cues.json (named moments) and the picture (picture_moments.py).
This is the SAMPLE (3 shots): replace everything below."""
from pathlib import Path
from sound_tools import *
from picture_moments import picture

M = Film(Path(__file__).resolve().parent.parent)
S, E, cue, word, fx = M.S, M.E, M.cue, M.word, M.fx
PIC = picture()

# ---- music: a small tune, one section
BEAT = .42
t = 0.0
for m, ln in ((72, 1), (69, 1), (72, 1), (74, 2), (69, 1), (70, 1), (74, 1), (76, 1), (77, 3)):
    if t < M.DUR - .5: M.note(t, reed, m, min(ln * BEAT + .06, M.DUR - t - .1), .6, -.3)
    t += ln * BEAT
for k in range(int(M.DUR / (3 * BEAT))):
    M.note(k * 3 * BEAT, pluck, (41, 46, 36, 41)[k % 4], 1.0, .6)
M.close(0, M.DUR, -30, fade=.4)

# ---- effects: name, time, sound, level against the voice; on = the picture moment (sound-check verifies it)
fx("whoosh", 0.05, air(1.5, cue("land") - .15, 160, 1500), -6, 0, .3)
fx("land", cue("land"), chime(76, .6), -12, 0, .2, on=cue("land"))
fx("arrow_sam", cue("arrow_sam"), pop_(520), -8, -.4, .12, on=cue("arrow_sam"))
fx("arrow_ana", cue("arrow_ana"), pop_(660), -8, .4, .12, on=cue("arrow_ana"))
fx("idea", cue("idea"), mixat(.9, (0, chime(81, .7), 1), (.11, chime(88, .7), .8)), -8, .35, .25, on=cue("idea"))
fx("door", cue("idea") + .02, creak(.5, 170, 270), -14, 0, .2)
last = -1.0
for k, (u, who, x) in enumerate(PIC["S01"]["feet"]):             # footsteps straight from the picture
    if u - last >= .09: fx(f"step{k}", S("S01") + u, step_soft(115 + 18 * (k % 2)), -15, max(-.7, min(.7, x * .45)), .1); last = u

# ---- the air of the place
M.air(0, M.DUR, wind_(M.DUR, 150, 900, .4), -45)
for t0, pan in ((.4, -.6), (2.6, .55), (4.6, -.25)):
    if t0 < M.DUR - .5: put(M.amb, t0, chirp(), db(TARGET_V - 23), pan)

M.master()
