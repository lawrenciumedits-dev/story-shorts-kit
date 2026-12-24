---
name: blocky-town
description: Makes a vertical blocky 3D town Short ("In this town ..." rule stories) from the creator's own idea, from the rule to the finished video. Use when the creator picks the blocky option, says "In this town", wants block people or a town story, or continues a project whose project.json has option "blocky".
---

# Blocky town Shorts

One strange rule. Everyone obeys it. Then it hits the narrator.
Read `AGENTS.md` first (house rules). File guide: `kits/blocky/NOTES.md`. Story help: [references/story.md](references/story.md).

## Never
- Copy a game: no logo, no game name on screen, no game screens, no real avatar or item. Our block people are our own design.
- Copy another channel's rule, joke, voice or character. The rule must be his.
- Borrow any other channel's catchphrase. Help him find his own.

## Steps. STOP means: wait for his answer.
Commands run from the package folder. `<p>` = the project, for example `01-chairs`.

1. **Idea.** Use the `story-ideas` skill. He gives the rule; you ask questions until it can be SEEN in one picture.
2. **Script.** Follow `references/story.md`. 45 to 60 seconds for a story, 20 to 30 for one joke. Make the project: `node tools/new-video.mjs <p> blocky`. Write `projects/<p>/script.md` and set stage `script` in `project.json`. **STOP: he approves on the Studio page (Script tab) or in chat.**
3. **Cast and place.** Pick 1 to 5 characters from `cast.ts`, or add his own. Ask him one thing: what makes his main character easy to recognise? Same look in every video.
4. **Shots.** Split the exact approved words into `data/script.json`, 1 sentence or half-sentence per shot, 1.5 to 4 seconds each. Then `node tools/run.mjs <p> guess`. Empty `SHOTS` in `story.ts` and write your own shots, one per entry.
5. **Start frames.** `node tools/run.mjs <p> types`, then `node tools/run.mjs <p> frames`, then `node tools/run.mjs <p> sheet`. Open the sheet and LOOK: can you tell what happens in each picture with the sound off? Fix faults first. Set stage `frames`. **STOP: he looks at the Frames tab.** Change only the frames he named.
6. **Voice.** Calm, plain, a little slow, never excited: the flat voice is the joke. Choices, first one first: his own voice on his phone; the free offline voice (`node tools/setup.mjs --with-voice`, then `node tools/run.mjs <p> voice`); a paid AI voice he signs up for himself. His own or a paid recording: save it as `projects/<p>/public/voice.wav` (or .mp3, .m4a). Then `node tools/run.mjs <p> words`. **STOP: he listens.**
7. **Fit the acting to the real voice.** Times from `word()` move by themselves. Check that no shot is shorter than 1 second. Draw the frames again.
8. **Sound.** Edit `data/sounds.json`, then `node tools/run.mjs <p> sound`. Few effects, each on a thing we see. Leave silence before the punchline.
9. **Film.** `node tools/run.mjs <p> film` (takes a while; do not poll every second), then `finish`, then `check`. Look at every shot yourself: `node tools/run.mjs <p> still S01F` draws 5 moments of shot S01 into `tmp/still/sheet.jpg`.
10. **Review.** Set stage `review`. Tell him what is weak and that you cannot hear the sound. **STOP: Review tab.** Fix only what he names: `node tools/run.mjs <p> patch <from> <to>`, then `finish`.
11. **Posting text.** Write `posting.json`: 3 titles, 1 caption, hashtags, 3 cover texts. He posts it himself.

## A good picture
- One action per shot. The strange thing is big and in the middle.
- Everyone does the rule the same way. The narrator is the only one who does not.
- Opening: the rule itself, big on a board (`"board:TOWN RULE 1|..."`), then the town. Or start high and wide and fall down to the people. Under 2 seconds either way.
- Each big feeling gets a close-up and a face: `shock` or `cry` eyes, once or twice per video.
- Something always moves: the camera creeps, people breathe and blink.
- Change the size of the picture from shot to shot: wide, close, wide.
- Name tag when a character first matters. Never over a sign or a face.
