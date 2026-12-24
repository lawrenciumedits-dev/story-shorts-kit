"""Optional free offline voice -> public/voice.wav (see tools/voice-kokoro.py)"""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT.parents[1] / "tools"))
import runpy

runpy.run_path(str(ROOT.parents[1] / "tools" / "voice-kokoro.py"))["main"](ROOT, sys.argv[1:])
