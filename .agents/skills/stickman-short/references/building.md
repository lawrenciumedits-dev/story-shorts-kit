# Building shots (details and traps)

File names and types are in `projects/<nn-name>/NOTES.md`. The two kits differ, so follow that file.

## Plan first
One line per shot: words, place, who, what we see, camera. One picture idea per phrase. One clear main thing per shot.
The opening is a massive zoom onto the characters.

## Places
1. Look in `library/INDEX.md` first. `library/take.mjs` copies a place (its first lines say how).
2. Change signs, names, colours and one big prop, so it does not look like the last video.
3. Build a new place only when the story needs it. Write down: what it is, when, the light, where people stand, the widest camera, what is near, middle and far, and any words on signs.
4. A place is good when: ground reaches the frame edge in the widest shot; something is near and something far; there are small things to discover; walls, ground and sky are not big flat areas; faces have a clear space.

## Code traps
- Copy the sample place and sample shots, then replace them. Empty the sample motion shots and `data/cues.json` before the first stills, or the sample stops the render.
- Shot ids are exactly 3 characters (`S01`). The same ids must be in `script.json` and the shot files.
- Quoted lines need one `who` entry each, so the right mouth moves.
- Cue words are lower case, without punctuation. Changing a script word breaks its cue.
- Every picture depends only on its frame number: no `Math.random`, no clocks.
- Do not edit the shared engine folders NOTES.md marks as not to edit.
- A warning that says "sliced", "CAMERA INSIDE" or a check count above 0 is a bug. Fix it.
- Keep the same person in the next shot of the same place.

## No flicker (do this while placing people)
- Two people or things that overlap on screen: one fixed front/back order for the whole shot, at least 0.03 m apart. Never the same `z`. Give the one behind a lower `order` if the kit has it.
- Never two set surfaces at the same depth (signs, window frames, glass, floor pieces): leave a small gap.
- Before `film`, run the overlap check (about 5 minutes). Cartoon: `node tools/run.mjs <nn-name> depth`. Cinematic: `node tools/run.mjs <nn-name> overlap`.
- Still pictures cannot show flicker: watch the overlaps in the moving video too.

## Sound
- Write sound from the story's own moments: a music bed, the air of each place, and effects on what we see.
- No voice file means a silent voice track. Never finish with that.
