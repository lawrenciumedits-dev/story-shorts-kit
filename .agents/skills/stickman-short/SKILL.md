---
name: stickman-short
description: "Turn an approved stickman or cartoon story script into a finished vertical Short (1080x1920, 30 fps), step by step with stop points for the creator's OK. Use when the creator says make the video, animate it, continue a video, or gives notes on a stickman video. Needs an approved script (story-script). Not for blocky town stories (use blocky-town)."
---

# Stickman Short: make the video

The creator directs. You build, check your own work, and bring options with your pick marked.
Write to them in short, plain English. Run every command from the package folder.

## Before you start
1. Read `styles/STYLES.md`. It wins over this file.
2. Continuing a video? Search `projects/<nn-name>/BUILD-LOG.md` and carry on from its last line.
3. Run `node studio/read.mjs <nn-name>` to see the creator's answers. A yes given in chat does not show there: a later `stage` in `project.json` or an approval line in `BUILD-LOG.md` also counts, even if the page says "not decided". "Changes wanted" or "out of date" on the page still wins.
4. The creator's plan has a usage limit that refills every few hours:
   - ONE video at a time. One render at a time.
   - Still frames before any animation.
   - Search files for the lines you need. Do not print long files or logs.
   - After every step add one line to `BUILD-LOG.md`, so a new chat can continue.

## The steps (do them in order; stop at every STOP)

**1. Script.** `projects/<nn-name>/script.md` must be approved by the creator (Studio page, or a clear yes in chat). If not, use `story-script`. Never change approved words.

**2. Art style.** Ask the creator to open `styles/STYLE-PICKER.png`. Give your pick and one plain reason.

| Look | Kit | Good for |
|---|---|---|
| 1 Cinematic 3D | cinematic | drama, danger, weather, big places |
| 2 Cartoon Bold day | cartoon | funny, fast, adventure, daytime |
| 3 Cartoon Night glow | cartoon | secrets, mystery, night |
| 4 Cartoon Storybook warm | cartoon | gentle, sad, looking back |

**STOP** until the creator picks a look.

After every yes given in chat: move `stage` forward and add an approval line to `BUILD-LOG.md`.

3. Run `node tools/new-video.mjs <nn-name> <cartoon|cinematic>`. It keeps your `script.md` and `project.json`.
4. In `project.json` set `style` to `cinematic`, `cartoon-bold`, `cartoon-night` or `cartoon-warm`, and `stage` to `look`. Cartoon only: set `MOOD` in `projects/<nn-name>/src/film/mood.ts` to `"bold"`, `"night"` or `"warm"`.
5. Read `projects/<nn-name>/NOTES.md` (files, types, traps) and `references/building.md`. If NOTES shows another way to run something, use `node tools/run.mjs`.
6. Open `script.md` again (the creator may have edited it on the page). Write `projects/<nn-name>/data/script.json`: one entry per shot, `{"id":"S01","text":"...","who":[]}`. All `text` joined = the "Spoken words", word for word.
7. Run `node tools/run.mjs <nn-name> guess` (guessed times, no voice yet).
8. Build one finished still per shot: places, people, camera. Then run `node tools/run.mjs <nn-name> types`.
   For a quick small look at any time: `node tools/run.mjs <nn-name> still S01,S02@1.5` (picture: `tmp/still/sheet.jpg`).
9. Run `node tools/run.mjs <nn-name> frames` (or `frames S01,S02` for some shots).
10. Run `node tools/run.mjs <nn-name> sheet`, then LOOK at every frame and fix the weak ones. Use the list in `references/checks-and-posting.md`.
11. Set `stage` to `frames`. Show the creator `start-frames/sheet.jpg` with one short line per shot.

**STOP.** No voice, sound or animation before the creator says yes to the start frames.

After that yes, set `stage` to `voice` and log it. Do not run `frames` again unless they ask for a change, then only for those shots (a newer frame file cancels the approval).

12. **Voice.** Read `references/voice.md`, help the creator choose, and get the file into `projects/<nn-name>/public/voice.wav` (or `.mp3`, `.m4a`).
13. Run `node tools/run.mjs <nn-name> words` (cleans the voice and finds each word's time).
14. Look at `dur` in `data/timing.json`. Over 60 seconds: tell the creator. Offer a faster re-record. To cut words instead: edit `script.md`, run the script check, get a new script yes, then redo `data/script.json` and `data/cues.json`, and steps 12 and 13.
15. **Animation.** Set `stage` to `animating`. Animate only the approved frames. The camera moves on every frame. Run `types` again.
16. **Sound.** Write this story's music and effects in the project's sound script (NOTES.md names it). Then run `node tools/run.mjs <nn-name> sound`.
17. Run `node tools/run.mjs <nn-name> film`. It is slow. It shows progress; if it stops, run the same command again.
18. Run `node tools/run.mjs <nn-name> finish`. It writes `out/<name>-v<N>.mp4` and a `-phone.mp4` copy.
19. Run `node tools/run.mjs <nn-name> check` (it checks the newest version). Fix every FAIL.
20. Look yourself at 5 moments of every shot: `node tools/run.mjs <nn-name> still S01` shows 5 moments of that shot. Use the list in `references/checks-and-posting.md`.
21. Set `stage` to `review`. Ask the creator to watch and LISTEN on the Studio page (`node studio/server.mjs --open`) or from `out/`. Say what is weak and what nobody has listened to.

**STOP** until the creator answers.

22. **Notes.** Change only what the creator named (`references/checks-and-posting.md`, "Fixing"). Then `finish` again: a new version number, old ones stay. Back to step 21.
23. When they approve, set `stage` to `approved`.
24. **Posting text.** Write `projects/<nn-name>/posting.json` (see `references/checks-and-posting.md`).
25. The creator posts it. When they say it is posted, set `stage` to `posted`.

## Never
- Post, upload, pay, subscribe, sign up, type payment details or accept terms for the creator.
- Download, install or spend paid credits without their yes.
- Clone or copy a real person's voice.
- Write `decisions.json`, `ideas/choices.json` or `ideas/inbox.json`.
- Copy another creator's characters, shots, story or lines, or draw a likeness of a real person.
- Delete the render lock, or anything in `node_modules`.
- Say you checked something you did not. You cannot hear: ask the creator to listen.

## If something fails
Read the one-line reason the command printed. If something is missing, run `node tools/setup.mjs --check`.
