# Cinematic 3D kit: __VIDEO__

Drawn people with a warm rim light in a 3D world with depth and soft light. The project starts with a 3 shot SAMPLE: replace it.
Every command is run from the main folder of the package (not from this folder).

## Steps, in order
1. Words: `data/script.json` = `[{"id":"S01","text":"...","who":["man"]}]`. All `text` joined must equal
   "## Spoken words" in `script.md`. `who` = who says each quoted part (only for lines with quotes).
2. Clear the sample FIRST: in `src/film/shots/final.ts` make `FINAL` an empty object, and set `data/cues.json` to `{}`.
3. `node tools/run.mjs __VIDEO__ guess` (stand-in times, so you can make pictures before there is a voice)
4. Still pictures: write `src/film/shots/frames.ts` (every shot, choices A, B, C).
   `node tools/run.mjs __VIDEO__ types` , `... frames` , `... sheet`. Look at `start-frames/sheet.jpg`.
   STOP here until the creator says yes to the pictures.
5. Voice: put the recording in `public/voice.wav` (or .mp3 / .m4a), then `node tools/run.mjs __VIDEO__ words`.
   No recording? `... voice` makes a free computer voice (needs setup with --with-voice and two model files).
6. Movement: `src/film/shots/final.ts` (a shot not listed there plays its A picture) and `data/cues.json`. Quick look:
   `node tools/run.mjs __VIDEO__ still S01F` (5 moments) or `still S01F@1.5`, picture in `tmp/still/sheet.jpg`.
7. Sound: `scripts/sound.py` (this story) then `... sound`.
8. `... film` (several minutes), `... finish`, `... check`. Result: `out/`. Look at frames yourself, ask him to listen.

## Changing one thing
- After editing only some shots: `node tools/run.mjs __VIDEO__ patch S02` (the other shots stay exactly as they were),
  then `finish`. `film` renders every shot again after any code or data change.
- A new voice or new times change the shot lengths: run `film`, not `patch`.
- `finish` always writes a new version number. Never delete old ones.

## Files
- `src/film/shots/frames.ts` stills ; `shots/final.ts` motion ; `shots/kit.ts`, `act.ts`, `cam.ts`, `layout.ts` helpers
- `src/film/cast.ts` LOOKS, one entry per person ; `people.ts` actors and poses ; `things.ts` held items ; `props.ts` flat effects
- `src/film/sets/sample.ts` a place ; `sets/common.ts` Set3 type, shadows, sky tint
- `src/film/types.ts`, `Film.tsx` the PLACES marks
- `rig.ts`, `actor.ts`, `src/engine`, `src/real`, `src/cine` = shared drawing engine. Do not edit.
- `data/` script.json, cues.json (yours), timing.json (made by guess / words)
- `scripts/sound.py` this story's sound ; `sound_tools.py` ready sounds

## Types (src/film/types.ts)
- Shot `{id, set, cam(t), state(t), callouts?, alt?: {B, C}, subject?: [{id}], tilt?, setAt?}`, t = seconds in the shot
- State `{actors: ActorState[], world: World, props?: Prop[], flash?}` ; World `{sky?: [r,g,b], skyFill?, exposure?, night?, dim?, num?}`
- ActorState `{id, pose, x, z, y?, s?, yaw?, rz?, pitch?, bill?, noFace?}` ; Prop `{kind, x, y, z, k?, s?, rz?, yaw?, a?, seed?, id?}`
- Callout `{text, at: actorId | [x,y,z] | {id, p:[px,py]}, t0, t1?, tail?, bend?: 1|-1, up?, r?, arrow?, two?, cont?}`
- Camera key `{t, T:[x,y,z] looked at, w: metres seen across, az, el, roll, fov}`; `go("S01", [keys])`. A person is about 1.8 m.
- Pose (`rig.ts`): mirror (face left), turn 0..1, mouth, eyes, talk, hip, feet, L/R hand [x,y] (floor 0, up negative, head -784),
  handL/R "fist"|"open"|"point", holdL/R, lean, tilt. Example: `man(T, { x, p: { ...POINT, turn: .5 } })`

## Add
- Character: one LOOKS entry in `cast.ts` (col, hi, dk, hair, coat, over) and one `per(...)` line in `people.ts`.
  Then `node tools/run.mjs __VIDEO__ cast` -> `tmp/cast/cast.png`. Look at it.
- Place: ready ones first: `library/INDEX.md`, then `node library/take.mjs <place> __VIDEO__`.
  Your own: copy `sets/sample.ts`, add one name in `types.ts` SetName and one line under PLACES in `Film.tsx`.
- Mouths move only when the script line has `who` and the pose has `talk: talk("S01", "man", t)`.
- Captions are automatic: 1 to 3 words, no quotes, commas or periods, one line at y 1400. Keep faces off that line.
  A name label shows before its arrow; a label stays at least 24 frames. The camera moves in every second.

## Traps
- One render at a time. If a render is running, the next one waits. Never delete the lock by hand.
- Every cue with "fx" in `cues.json` needs an entry in `sound.py` `finish({...})`, else it stops.
- Cue words are lower case without punctuation. A changed script word breaks its cue.
- Every frame must depend only on its number (no Math.random or clocks in shots and places).
- A pose or prop that reaches outside its box is cut flat: watch for CHK "sliced".
- A passing check does not mean an arrow points at the right thing. Look at every arrow. An arrow stops about 70 units
  short of its point, so aim a little past the thing.
- Never put two people, or a person and a large thing, at the same `z`: keep them a few cm apart.

## Before the final render
- `node tools/run.mjs __VIDEO__ scan` (faces, captions and labels in the frame).
- `node tools/run.mjs __VIDEO__ overlap` (about 5 minutes): SWAP or NEAR between two people, or SET on a person, means
  move one of them. It reads set surfaces on every 6th frame and misses touches under about 4 px.
  Touching a mat or a bar on purpose is listed too: read each line.
- On a mesh or group: `userData.noCut = true` means it never cuts into a person (poles, walls of a small room).

## Looks good
- `Shot.blur` = background blur (0 for maps, wide views and prop close-ups; 3 by default with people). `Shot.sharp` =
  metres kept sharp in front of and behind the looked-at point, default [1.1, 1.2]: widen it for a long prop.
- Same place in many shots: move people and camera along it.
- Dust and smoke: soft see-through puffs (prop kind `dust`), never outlined balls.
- Captions hide things on the floor: aim the camera low for a floor action.
- Words or numbers on clothes: draw them with `p.mirror` in mind, or they read backwards.
- End a name label before its person leans, laughs or runs.
- A uniformed person never holds one straight arm up, not even for one frame.
