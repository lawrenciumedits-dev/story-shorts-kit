"""Optional free offline voice (Kokoro). Reads data/script.json, writes public/voice.wav. Your own recording is better.
  voice [--voice-name am_michael] [--speed 1.0] [--model FILE] [--voices FILE] [--force]
Needs: node tools/setup.mjs --with-voice (about 350 MB, once)."""
import argparse, wave
from pathlib import Path
from story import script, stop

VOICES = Path(__file__).resolve().parent.parent / "engine" / "voices"


def main(root, argv=None):
    ap = argparse.ArgumentParser(prog="voice", description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--voice-name", default="am_michael"); ap.add_argument("--speed", type=float, default=1.0); ap.add_argument("--lang", default="en-us")
    ap.add_argument("--model", default=str(VOICES / "kokoro-v1.0.onnx")); ap.add_argument("--voices", default=str(VOICES / "voices-v1.0.bin")); ap.add_argument("--force", action="store_true")
    A = ap.parse_args(argv)
    root = Path(root)
    old = [p.name for p in (root / "public").glob("voice.*")]
    if old and not A.force: stop(f"public/{old[0]} already exists. Add --force to replace it with the computer voice.")
    if not Path(A.model).exists() or not Path(A.voices).exists():
        stop("The free voice is not on this computer yet. Run: node tools/setup.mjs --with-voice (about 350 MB).")
    try:
        import numpy as np
        from kokoro_onnx import Kokoro
    except ImportError:
        stop("The free voice is not installed. Run: node tools/setup.mjs --with-voice")
    k = Kokoro(A.model, A.voices)
    parts, sr = [], 24000
    for s in script(root):
        print(f"Reading {s['id']}...")
        x, sr = k.create(s["text"], voice=A.voice_name, speed=A.speed, lang=A.lang)
        parts += [x, np.zeros(int(sr * 0.25), dtype=x.dtype)]
    y = (np.clip(np.concatenate(parts), -1, 1) * 32767).astype("<i2")
    (root / "public").mkdir(exist_ok=True)
    for p in (root / "public").glob("voice.*"): p.unlink()
    with wave.open(str(root / "public" / "voice.wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(y.tobytes())
    print(f"ok public/voice.wav ({len(y) / sr:.1f} s). Now run the words step.")
