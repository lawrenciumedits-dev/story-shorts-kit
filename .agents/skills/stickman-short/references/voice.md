# The voice

Offer the three choices in this order. The creator decides.

| Choice | Cost | Can it be posted? |
|---|---|---|
| 1. The creator reads it (recommended) | free | yes |
| 2. A paid AI voice service the creator signs up for | paid | only if its terms say so |
| 3. The free offline voice, `tools/voice-kokoro.py` (optional) | free | check its licence note; can sound flat |

## 1. Own recording (do this first)
Tell the creator:
1. Quiet room, soft things around (curtains, sofa). Phone or laptop mic about a hand away.
2. Read the "Spoken words" lively, a bit higher and faster than normal talk. Smile on the funny lines.
3. 50 to 60 seconds. Short pauses. If a line goes wrong, pause and say the whole sentence again.
4. Save it as `projects/<nn-name>/public/voice.m4a` (or `.wav`, `.mp3`).
If there are repeated sentences and the `words` step does not remove them, ask for one clean take.

## 2. Paid AI voice
- The creator picks the service, signs up and pays. You never do.
- Free plans often do NOT allow monetised posting. The creator must read the terms before posting.
- Give them the exact words to paste. Say roughly how many characters it is, so they know the cost.
- Ask for one reading. Ask before a second one: it costs again.
- Pick a general narrator voice. Never one made to sound like a real person.

## 3. Free offline voice
It needs two model files, about 350 MB. Say the size and ask before any download.
1. Run `node tools/setup.mjs --with-voice` (once).
2. Run `node tools/run.mjs <nn-name> voice`. It reads `data/script.json` and writes `public/voice.wav`.
3. If a download stops, run step 1 again.
It will not replace an existing voice file unless you add `--force`. Ask first.

## Never
Clone or imitate a real person's voice, a famous voice, or another creator's voice.
