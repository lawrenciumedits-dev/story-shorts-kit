"""Real word times from public/voice.* -> data/timing.json (see tools/words.py)"""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT.parents[1] / "tools"))
import words

words.main(ROOT, sys.argv[1:])
