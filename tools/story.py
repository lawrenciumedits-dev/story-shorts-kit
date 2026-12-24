"""Shared by the Python steps: read data/script.json, write data/timing.json."""
import json, math, re, sys
from pathlib import Path

FPS = 30


def stop(msg):
    sys.exit(msg)


def read_json(p):
    return json.loads(Path(p).read_text(encoding="utf-8-sig"))


def script(root):
    f = Path(root) / "data/script.json"
    if not f.exists(): stop("No data/script.json yet.")
    shots = read_json(f)
    ids = [s.get("id", "") for s in shots]
    if not shots or any(len(i) != 3 for i in ids) or len(set(ids)) != len(ids): stop("data/script.json: every shot needs its own id of 3 characters (S01, S02 ...).")
    if any(not str(s.get("text", "")).split() for s in shots): stop("data/script.json: every shot needs some words in \"text\".")
    md = Path(root) / "script.md"
    if md.exists():
        part = re.split(r"(?m)^## Spoken words\s*$", md.read_text(encoding="utf-8-sig"))
        if len(part) > 1 and re.split(r"(?m)^## ", part[1])[0].split() != [w for s in shots for w in s["text"].split()]:
            print("WARNING: the words in data/script.json are not the same as '## Spoken words' in script.md. Fix one of them.")
    return shots


def quoted(shots):
    """[[(word, speaker or None)]] per shot. A word inside quote marks is spoken by the shot's next "who"."""
    out = []
    for s in shots:
        who, q, n, words, open_ = s.get("who") or [], None, -1, [], False
        for w in s["text"].split():
            if not open_ and w[0] in "\"\u201c":
                n += 1; open_ = True; q = who[n] if n < len(who) else None
            words.append((w, q))
            if open_ and w.rstrip(".,!?;:")[-1:] in "\"\u201d" and (len(w) > 1): open_, q = False, None
        out.append(words)
    return out


def write_timing(root, data):
    (Path(root) / "data/timing.json").write_text(json.dumps(data, separators=(",", ":"), ensure_ascii=False), encoding="utf-8")
