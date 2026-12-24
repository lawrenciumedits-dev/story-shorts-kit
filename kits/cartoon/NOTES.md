# Cartoon kit: __VIDEO__

Flat cartoon people with ink outlines in a painted 3D world. The project starts with a 3 shot SAMPLE: replace it.
Every command is run from the main folder of the package (not from this folder).

## Steps, in order
1. Words: `data/script.json` = `[{"id":"S01","text":"...","who":["ana"]}]`. `id` is exactly 3 characters. All `text`
   joined must equal "## Spoken words" in `script.md`. `who` = who says each quoted part (only for lines with quotes).
2. Clear the sample FIRST: in `src/film/shots/acted.ts` make `ACTED` an empty list, and set `data/cues.json` to `{}`.
   The sample looks for its own words and stops everything once the script changes.
3. `node tools/run.mjs __VIDEO__ guess` (stand-in times, so you can make pictures before there is a voice)
4. Still pictures: write `src/film/shots/frames.ts` (STILLS, options A, B, C).
   `node tools/run.mjs __VIDEO__ types` , then `... frames` , `... sheet`. Look at `start-frames/sheet.jpg`.
   STOP here until the creator says yes to the pictures.
5. Voice: put the recording in `public/voice.wav` (or .mp3 / .m4a), then `node tools/run.mjs __VIDEO__ words`.
   No recording? `... voice` makes a free computer voice (needs setup with --with-voice and two model files).
6. Movement: write `src/film/shots/acted.ts` (ACTED, option F) and `data/cues.json`. Then `... scan` (faces, captions
   and labels in every frame of the moving film). Quick look:
   `node tools/run.mjs __VIDEO__ still S01F` (5 moments) or `still S01F@1.5`, picture in `tmp/still/sheet.jpg`.
7. Sound: rewrite `scripts/sound.py` for this story, then `... sound`.
8. `... film` (several minutes), `... finish`, `... check`. Result: `out/`. Look at frames yourself, ask him to listen.

## Changing one thing
- After editing only some shots: `node tools/run.mjs __VIDEO__ patch S02` (the other shots stay exactly as they were),
  then `finish`. `film` renders every shot again after any code or data change.
- A new voice or new times change the shot lengths: run `film`, not `patch`.
- `finish` always writes a new version number. Never delete old ones.

## Files (in src/film unless said)
- `shots/frames.ts` stills + who() still() ; `shots/acted.ts` the moving film + S()
- `cast.ts` characters ; `cast-things.ts` hair, hats, hand items ; `poses.ts` POSE stand walk talk point sit happy sad
- `sets/sample.ts` one place (copy it) ; `sets/common.ts` Set3 type ; `sets/set-kit.ts` signs, repeats, merging
- `mood.ts` MOOD = "bold", "night" or "warm" (one line) ; `night.ts` picture looks ; `src/sheet.tsx` pose sheet
- `Film.tsx` render ; `types.ts` types ; `layout.ts` captions, labels, checks ; act, cam, gait, rig, actor, timing = engine
- `data/` script.json, cues.json `{"name":{"shot","word"?,"n"?,"edge"?,"off"?}}`, timing.json (made by guess / words)
- `scripts/sound.py` this story's music, effects, air ; `sound_tools.py` ready sounds ; `picture_moments.py`

## Types
- Shot: `S(id, set, camKeys, (t,T)=>ActorState[], (t)=>World, {callouts?, subject?:[{id,from?,to?}], keep?, sharp?, blur?}, creep, drift, glide)`
  and `still(id, set, camKeys, (t,T)=>ActorState[], world, {at, move, alt:{B:{move,cam}}})`. t = seconds in the shot, T = in the film.
- CamKey `{t?, T:[x,y,z] looked at, w: metres seen across, az?, el?, roll?, fov?, p?}`. Big w then small w = opening zoom.
- ActorState `{id, pose, x, y?, z, s?, yaw?, rz?, pitch?, shadow?, veil?, order?}`, made with `who(kind, poseName, x, z, {id?, mirror?, p:{...}, d?})`
- Pose `{kind, mirror?, mouth, eyes, brow, open, talk, gaze, lean, tilt, hip, feet, near/far:[x,y], nearHand, nearItem, ...}`
  in drawing units, up is negative, drawn facing right (mirror faces left). Full list: `cast.ts`, `rig.ts` (Face).
- Callout `{text:"SAM", at: actorId | [x,y,z] | {id,p}, t0, t1?, arrow?: false, ang?, up?, r?, cont?}`
- Time helpers: `word(shot,"w")`, `cue("name")`, `talk(shot,actorId,t)`, `secOf(shot)`, `ease(a,b,t)`, `spring(at,t)`, `keys(t,[t0,v0],[t1,v1])`
- The mouth moves only when the script line has `who` and the pose has `talk: talk("S01", "ana", t)`.

## Add a character (cast.ts)
1. Name in `Who`. 2. One line in `STYLE` (hip, w, r, col, low, brow, look, hair; tache glasses apron hat).
3. A seed in SEED (`shots/frames.ts`) and the name in PEOPLE (`src/sheet.tsx`). New hair, hat or item: `cast-things.ts`.
4. `node tools/run.mjs __VIDEO__ cast` -> `tmp/cast.png`. Look at it.

## Add a place
- Ready places first: `library/INDEX.md`, then `node library/take.mjs <place> __VIDEO__`. A library place keeps its own light.
- Your own: copy `sets/sample.ts` (set the colour ramp first; set `room` = free air for the camera), add one line in
  `types.ts` World and one line in `Film.tsx` under "ADD A PLACE". A switch such as an open door goes in World.

## Captions
Made by themselves from the word times: 1 to 3 words, never across `. ! ?`, one line at y 1400, no `" , . : ;`.
Never type captions. Keep faces above y 1342 (the check reports captionOnFace).

## Traps
- One render at a time. If a render is running, the next one waits. Never delete the lock by hand.
- No voice = `sound` mixes silence and says so. Never post that.
- A shot id in script.json must exist in both `frames.ts` and `acted.ts`. `scan` checks the moving film only.
- Sound follows the picture: add your moments in `picture_moments.py` ("STORY moments"); `fx(..., on=)` is checked.
- CAMERA INSIDE, or any CHK count above 0, is a fault: fix it before showing. Look at every still.
- Check the first frame of every wide opening with `still`: `scan` does not see a camera inside a wall.
- A passing check does not mean an arrow points at the right thing. Look at every arrow.
- An arrow on somebody lying down stops far away: point it at `{ id, p: [0, shOf(kind) - 130] }` with `r: 125`.
- End a name label before its person leans, laughs or runs.
- A person seen in a window or far back must still be there in the next shot of the same place.
- A mirrored character flips the words on what it holds: put a real 3D thing in the hand instead.

## Flicker
Already built in: dark outer edges on people, a fixed order for surfaces at the same depth (`settle.ts`), steady thin lines.
- Never give two people whose drawings overlap the same `z`: keep them 5 cm or more apart. For people who touch or dance
  give the second one a fixed `order`.
- A long view such as a street needs a bigger settle tolerance in `Film.tsx`: 0.003 for that place.
- Before the final render of a busy film: `node tools/run.mjs __VIDEO__ depth` (about 5 minutes). A few dozen scattered
  pixels per frame are normal; hundreds are two surfaces fighting.

## Looks good
- `Shot.blur` = background blur (0 for maps, wide views and prop close-ups; 28 by default with people). `Shot.sharp` =
  metres kept sharp in front of and behind the looked-at point: widen it for a long prop. People close to a wall: `sharp: [2.4, 0.15]`, blur 60 to 80.
- Same place in many shots: move people and camera along it, so the background is not the same each time.
- Smoke and dust: soft see-through puffs of different sizes. Grey balls with ink outlines read as stones.
- Old-time stories: brown soles, not white (white reads as modern sneakers).
- Captions hide things on the floor: aim the camera low for wheels or dropped things (T y 0.6 to 0.7 at w 2.2).
- Crowds of small figures: `lo: 0.5` on the actor. Dozens of full-size figures can crash the browser.
- Huge views: the camera sees 900 m but the "bold" fog ends at 90 m, so give them their own fog.
