"""Guessed word times (no voice yet): data/script.json -> data/timing.json"""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT.parents[1] / "tools"))
import guess

guess.main(ROOT)
