"""script.json -> data/timing.json with GUESSED word times (no voice yet). The words step replaces them with real ones."""
import math, re
from story import FPS, script, quoted, write_timing


def main(root):
    shots = script(root)
    t, out = 0.0, []
    for s, words in zip(shots, quoted(shots)):
        got = []
        for w, q in words:
            n = max(1, len(re.findall(r"[aeiouy]+", w.lower())))
            d = 0.09 + 0.125 * n
            got.append({"w": w, "a": round(t, 3), "b": round(t + d, 3), **({"q": q} if q else {})})
            t += d + (0.2 if re.search(r"[.!?][\"\u201d]?$", w) else 0.1 if re.search(r",[\"\u201d]?$", w) else 0)
        out.append({"id": s["id"], "words": got})
    frames = math.ceil((t + 0.6) * FPS)
    starts = [0] + [round((o["words"][0]["a"] - 0.05) * FPS) for o in out[1:]] + [frames]
    for i, o in enumerate(out): o["from"], o["to"] = starts[i], starts[i + 1]
    env = [round(abs(math.sin(f * 0.62)) * 0.8 + 0.1, 2) for f in range(frames)]
    write_timing(root, {"fps": FPS, "dur": round(frames / FPS, 3), "frames": frames, "voice": "none", "estimated": True, "shots": out, "env": env})
    print(f"ok guessed times: {len(out)} shots, {frames / FPS:.1f} s")
