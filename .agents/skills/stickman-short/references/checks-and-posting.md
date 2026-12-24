# Checks, fixes, posting

## Look at every still and every shot
- Camera moves in every second. Opening zooms from the first frame.
- Captions: every word, one line, nothing covering it, no face on it.
- Arrows point at the right person, stay off faces, do not jitter.
- Faces match the moment. Bodies face who they talk to. Feet on the ground.
- Hands really hold things. Props the right way round and in one place only.
- Nothing sliced (hair, hat, hand). No face cut by the frame edge. No empty space in wide shots.
- Pointing, looking and aiming line up with the target.
- Backgrounds softly blurred in people shots; the people and held things sharp.

At 5 moments per shot, full size at hands, faces, props and edges. The number checks cannot see a wrong arrow or a wrong prop.

## Fixing (after the creator's notes)
1. Read the notes: `node studio/read.mjs <nn-name>`. Check which version they watched.
2. Change ONLY what they named. If you see another problem, list it and ask.
3. Name the shots to redo. Neighbouring shots in the same place go together.
4. Run `node tools/run.mjs <nn-name> patch S02 S03` (or `patch <from> <to>` with frame numbers from `data/timing.json`, starting and ending on a cut).
5. Sound changed too? Run `sound`. Then `finish`, then `check`.
6. Look at the frames on both sides of each join. Tell them a small table: note, change.
7. Timing changed (new voice or new words)? A patch is not enough: run `film` again.

## Posting text: `posting.json`
```json
{"titles": ["He shades his mailbox, not himself", "Why is Ben holding that umbrella?", "Nobody believed him"],
 "caption": "Ben would rather lose his job than move that umbrella.",
 "hashtags": ["#stickman", "#animation", "#storytime"],
 "coverText": ["WHY THE UMBRELLA?", "DO NOT OPEN IT", "HE WILL NOT MOVE"]}
```
- 3 titles, 1 short caption, 3 cover texts. Do not give away the ending.
- Always include `#stickman #animation #storytime`; add up to 3 about the story.
- Never call an invented story true.
- Platforms may ask about AI-made or altered content. The creator answers truthfully.
- If the creator already picked a title on the page (`node studio/read.mjs <nn-name>` shows it), keep it.
