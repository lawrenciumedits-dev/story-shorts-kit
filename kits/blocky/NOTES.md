# Blocky kit: how one video is made of files (commands run from the package folder)

| File in `projects/<nn-name>/` | What it holds | Change it? |
|---|---|---|
| `data/script.json` | the approved words, one entry per shot: `{"id":"S01","text":"...","who":[]}` | yes, once per video |
| `src/film/story.ts` | acting and camera: one `shot(...)` per entry, same ids, same order | **yes, the main work** |
| `src/film/cast.ts` | one line per character: skin, clothes, hair, hat | add your own |
| `src/film/things.ts` | hats, things to hold, props | add when the story needs one |
| `src/film/places/` | `town` `bedroom` `classroom` `blank`; `kit.ts` has house, tree, lamp, bench, board; list in `index.ts` | add when needed |
| `data/sounds.json` | music, background air, sound effects | yes |
| `people.ts poses.ts shot.ts cam.ts text.ts timing.ts Film.tsx` | the engine | only add poses |

`who` in script.json: one name for each "quoted line" in that text, so the right mouth moves. Ids are S01, S02 ... (3 characters).

## A shot
```ts
shot("S02", "town", { time: "day", still: 0.7, cam: [{ t: 0, T: [0, 1.2, -14], w: 3.9, az: -20, el: 7 }], creep: 0.12 },
  (t) => [ who("tom", { ...P.stand(t), eyes: "sad" }, 0.75, -13.4, { face: 20, hold: "loaf" }) ],
  { props: (t) => [ thing("c1", "chair", -0.7, -13.7, { face: 28 }) ],
    tags: [{ text: "TOM", at: "tom", t0: word("S02", "tom") }] }),
```
- **Units:** metres, degrees, seconds from the start of the shot. x = right, y = up, z = towards us. A grown-up is about 1.8 m.
- **time:** day, sunset, night. **still:** which part of the shot (0 to 1) is drawn as the start frame.
- **cam:** `T` = the point it looks at. `w` = how many metres wide the picture is there: 1.7 = face and chest, 2.5 = one person, 4 = a small group, 15 = the whole street. `az` = walk around it, `el` = higher. Two keys = a move. It always creeps in a little (`creep`) and drifts (`drift`).
- **T height:** aim at 1.1 to 1.4 so faces are in the upper half. Captions sit at 73% of the height.
- **who(kind, pose, x, z, {...}):** `face` 0 = towards z+ (us), 90 = to the right, 180 = away. Also `hold`, `holdL`, `hat` ("none" = off), `y` (standing on something), `s` (size), `id` (when the same kind is used twice).
- **Poses** (`P.`): stand walk run sit point wave cheer carry carryHigh stiff shock angry sad think sneak table lie speak blend. Change parts: `{ ...P.walk(t, 1.3), eyes: "angry", mouth: "flat" }`. Eyes: open happy sad angry wide shut flat cry shock (tears and big white eyes: use once or twice, on the big moment). Mouth: smile flat sad open teeth.
- **Walking:** move z or x by the same speed you give the pose: `who("mia", P.walk(t, 1.3), 0, t * 1.3)`. Otherwise the feet slide.
- **Sitting:** `P.sit(t, 0.48)` and a `chair` prop at the same x, z and face.
- **Lying:** `P.lie(t)` with `pitch: -90`.
- **A moment on a word:** `word("S04", "forgot")` gives its time. `ease(a, b, t)` goes 0 to 1 between a and b. `P.blend(pose1, pose2, a, b, t)` slides between poses.
- **A talking mouth:** `P.speak(pose, talk("S05", "mayor", t), t)`.
- **Things:** chair chairUp tophat cap chef beanie crown loaf phone bag sign ball crate bird dog. `"board:TOWN RULE 1|CARRY|A CHAIR"` = the rule on two posts (`|` starts a new line): a strong first picture. A `sign` stands upright and the arm lifts by itself. A colour can follow: `"chair:#3f7fd0"`.

## The town
Middle of the street x -2.5 to 2.5. Left pavement x -4.7, right pavement x 4.7. Houses at z 11, 2.8, -5.4, -13.6, -21.8, -30. BAKERY is left at z 2.8, CORNER SHOP right at z -5.4. Square in front of the town hall z -34 to -26. Change shop signs and wall colours in `ROW` in `town.ts`.
**Camera:** open on the rule, then show the town. Give every feeling a close-up (`w` 1.7 to 2.2).

Classroom: the blackboard is on the left (x -2.75 to -0.05). A teacher stands at x 1.1, z -1.5 so the words stay visible. Bedroom: the bed is at x -2.5, z -1.55; lie on it with `y: 0.6`.
Rooms: the back wall is at z -3, the camera stays on the z+ side, people stand at x -2.6 to 2.6.

## Sounds (`data/sounds.json`)
music: sunny, sneaky, sad, none. air: birds, night, room, none.
sound: whoosh thud boing pop ding sad gasp run steps door cheer tada bell crack rise. Place it with `"at": seconds` or `"word": "forgot"`. `level` is loudness against the voice (default -8, lower = quieter).

## Faults the checks print, and what fixes them
- *face cut by the edge*: bigger `w`, or move T or the person.
- *caption covers the face*: lower T height by 0.2 to 0.4 (the picture moves up).
- *head too high*: raise T height or a bigger `w`.
- *stand inside each other*: people are about 1.4 m wide with their arms: keep them 1.4 m apart side by side, or 0.6 m apart in depth.
- *camera is inside*: change `az`, or a smaller `w`.
- *no word "x"*: `word()` needs the exact spoken word in small letters, without the full stop.
