#!/usr/bin/env python
"""Usage: check_script.py script.md [--town]
Reads the "## Spoken words" part of script.md (or a plain text file of spoken words).
Prints hints, not a verdict. --town = blocky town story (no stickman length or opening rules)."""
import re
import sys

for stream in (sys.stdout, sys.stderr):
    if hasattr(stream, "reconfigure"):
        stream.reconfigure(encoding="utf-8", errors="replace")


def stop(message):
    print(message)
    sys.exit(1)


args = [a for a in sys.argv[1:] if not a.startswith("--")]
town = "--town" in sys.argv
if not args:
    stop(__doc__)
try:
    with open(args[0], encoding="utf-8-sig") as handle:
        text = handle.read()
except (OSError, UnicodeDecodeError) as error:
    stop(f"Cannot read {args[0]} as UTF-8 text: {error}")

text = text.replace("\r\n", "\n").replace("\r", "\n")
if re.search(r"(?m)^## ", text):
    part = re.search(r"(?ims)^##[ \t]+spoken words[ \t]*:?[ \t]*\n(.*?)(?=^##[ \t]|\Z)", text)
    if not part:
        stop('No "## Spoken words" part found.')
    text = part.group(1)
text = text.replace("’", "'").replace("“", '"').replace("”", '"').strip()

sentences = [s.strip() for s in re.split(r"(?<=[.!?])[\"']?\s+", text) if re.search(r"\w", s)]
if not sentences:
    stop("There are no spoken words to check.")
counts = [len(re.findall(r"[\w'-]+", s)) for s in sentences]
total = sum(counts)
speed = 205  # words a minute, a lively and tight reading

print(f"{total} words, about {total / speed * 60:.0f} s at {speed} words a minute, {len(sentences)} sentences")
warnings = []
low = text.lower()

if not town:
    if not 175 <= total <= 203:
        warnings.append("length: aim for 175-203 words")
    if not 8 <= counts[0] <= 24:
        warnings.append(f"first sentence has {counts[0]} words (aim for about 8-20)")
    if re.match(r"\W*(you see|imagine|have you|did you|in this|today|there (is|was))", low):
        warnings.append("opening: start with a person doing something")
    quotes = text.count('"') // 2
    if not 3 <= quotes <= 10:
        warnings.append(f"{quotes} quoted lines (aim for 3-10)")

you_see = len(re.findall(r"\byou see\b", low))
if you_see > 1:
    warnings.append(f"'you see' used {you_see} times (once is enough)")
for sentence, count in zip(sentences, counts):
    if count > 26:
        warnings.append(f"long sentence ({count} words): {sentence[:70]}...")
for phrase in ["little did", "here's the thing", "what happened next", "you won't believe",
               "that's why", "the lesson", "moral of", "shocked", "unbelievable", "incredible", "amazing"]:
    if re.search(r"\b" + re.escape(phrase) + r"\b", low):
        warnings.append(f"check phrase: '{phrase}'")
if counts[-1] > 22:
    warnings.append(f"last line is long ({counts[-1]} words)")

print("\n".join("- " + w for w in warnings) or "No warnings. Now read it as a stranger.")
