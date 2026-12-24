"""Are all words still understood once music and effects are on? Uses faster-whisper if it is installed."""
import difflib
from pathlib import Path
from words import tokens


def check(root):
    """(state, text) with state PASS / FAIL / SKIP"""
    try:
        from faster_whisper import WhisperModel
    except ImportError:
        return "SKIP", "word check: faster-whisper is not installed, nobody checked that the words stay clear (node tools/setup.mjs)"
    try:
        m = WhisperModel("small.en", device="cpu", compute_type="int8")
    except Exception as e:
        return "SKIP", f"word check: the speech model could not be loaded ({str(e)[:120]})"
    import json
    script = [t for s in json.loads((Path(root) / "data/script.json").read_text(encoding="utf-8-sig")) for t in tokens(s["text"])]

    def wrong(name):
        segments, _ = m.transcribe(str(Path(root) / f"public/{name}.wav"), language="en", condition_on_previous_text=False, beam_size=5)
        got = tokens(" ".join(s.text for s in segments))
        sm = difflib.SequenceMatcher(a=script, b=got, autojunk=False)
        return {(" ".join(script[a0:a1]), " ".join(got[b0:b1])) for op, a0, a1, b0, b1 in sm.get_opcodes() if op != "equal"}

    new = sorted(wrong("mix") - wrong("voice-only"))
    if new: return "FAIL", "words: music or effects hide some words (script / heard): " + str(new[:8])
    return "PASS", "words: every word is as clear in the mix as in the voice alone"
