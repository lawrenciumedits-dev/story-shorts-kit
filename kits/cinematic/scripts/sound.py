#!/usr/bin/env python3
"""Whole soundtrack by code. Run:  node tools/run.mjs <project> sound
Every time comes from data/timing.json and data/cues.json, so a new voice reading only needs new data files.
Writes public/mix.wav, public/bed.wav (no voice), public/voice-only.wav and stems in tmp/sound/."""
from sound_tools import *

# ====================================================================================
# STORY: replace everything below for your video. This is a tiny SAMPLE.
# ====================================================================================
# ambience: air from start to end, a bird near the end
bed_amb(wind(DUR + .2, 120, 900), 0, DUR, -27)
put(amb, max(0, DUR - 2.0), birdcall(3500, 3), .014, .5)

# music: a small walking tune
def opening():
    b = .5; t = .1; i = 0
    while t < DUR - .3:
        play("bass", t, [45, 52, 48, 52][i % 4], .8, -.08, b * .85)
        play("pizz", t + b / 2, [57, 60, 64, 60][i % 4], .6, .2, b)
        sweep_brush(t, b, i, .8)
        t += b; i += 1
section(opening, 0, DUR, 1.0, .25)

# effects: one entry per cue with "fx" in cues.json -> (maker, peak dBFS ceiling, pan, reverb send[, "soft" for label pops])
finish({
    "zoom": (lambda: whoosh(.7, 280, 3600, .62), -13, 0, .2),
    "name": (fx_pop, -23, .2, .08, "soft"),
    "steps": (fx_steps, -24, -.1, .05),
})
