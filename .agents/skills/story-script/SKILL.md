---
name: story-script
description: "Write, fix or judge the script for a vertical story Short from an idea the creator has picked. Use when the creator asks for a script, a first line (hook), a rewrite or a script check, or approves or corrects a script. For new ideas use story-ideas; to make the video use stickman-short."
---

# Story scripts

Goal: the creator watches to the end without guessing it, and a 12-year-old gets it the first time.
The creator directs the script. You bring the draft.

## What matters most
1. **Sentence one shows someone doing something strange,** with the detail that makes it look wrong. Never a topic or a feeling.
2. **Two sides.** A rival, boss, doubter or the other half of a deal.
3. **The main person looks wrong first.** If they win at once, there is no story.
4. **The question keeps growing,** and the viewer gets a wrong answer that seems to be confirmed.
5. **One reason, shown with the real thing from the story.** A comparison ("it is like...") is an occasional test, not the default. Two reasons: make it simpler.
6. **A real cause for any fight.** Show what one side lost and why they blame the other.
7. **End on an event or a line, then stop.** No moral, no summary.

## Rules of the words
- Stickman stories: **50 to 60 seconds, 175 to 203 spoken words.** Town stories: the `blocky-town` skill sets the length.
- Plain spoken English. Mostly 5 to 15 words a sentence, with very short lines between: "He coughs."
- Things you can see: "his cup hits the floor", not "he was shocked".
- Say out loud what can be lost, and who did it.
- Present tense for the action. Exact small numbers. Few names.
- 3 to 10 spoken lines in quotes, mostly under 8 words.
- "You see" once, for the reason. Never as the first line.
- Hide a fair clue in a joke or in the picture.
- Do not say what the picture already shows.
- Cut "little did he know", "here's the thing", "what happened next", "you won't believe".

## Steps
1. Start from a kept idea (`ideas/ideas.json`). No idea yet: use `story-ideas`.
2. True story: open the sources for every quote, date and number.
3. Pick a shape from `references/structures.md`. Do not repeat the shape of the last two videos.
4. Write the ending first, then the first line, then the middle.
5. Folder name `<nn-name>`: exactly two digits, a dash, then small letters or numbers joined by dashes, for example `01-sunny-umbrella`. Use the next free number.
6. Save `projects/<nn-name>/script.md` in the format of `references/example-script.md`.
7. Run the check (one command).
   - Windows: `engine\.venv\Scripts\python.exe .agents/skills/story-script/scripts/check_script.py projects/<nn-name>/script.md`
   - Mac: `engine/.venv/bin/python .agents/skills/story-script/scripts/check_script.py projects/<nn-name>/script.md`
   - Add `--town` for a town story. Warnings are hints, not a verdict.
8. Guess test: a stranger's best guess at 0, 20 and 40 seconds. If one is the real reason, hide the clue better.
9. Simple-way-out test: why don't they just do the easy thing? Fix the hole.
10. Save `projects/<nn-name>/project.json` (below).
11. Show the creator: title, the whole story in one sentence, the script, word count and time, what is true and what is made up, and your one weakest line.

**STOP.** Wait for the creator to approve, on the Studio page or in chat.

12. Change it until they say yes. To read a page answer, run `node studio/read.mjs`.
13. After the yes, do not change one word without asking. Set `stage` to `look` in `project.json`, and add `script approved (page or chat), <date>` to `projects/<nn-name>/BUILD-LOG.md`. Then use `stickman-short` (stickman) or `blocky-town` (town).

## project.json
```json
{"title": "The sunny umbrella", "option": "stickman", "style": "", "stage": "script",
 "logline": "A man shades his mailbox, not himself, because birds are nesting inside.",
 "updatedAt": "2030-01-05T10:00:00Z"}
```
- `option`: `stickman` or `blocky`. Keep any other fields already in the file.
- Only the creator's own yes counts.
- NEVER write `decisions.json`. Only the Studio page writes it.

## When the creator corrects you
Note the lesson in `projects/<nn-name>/BUILD-LOG.md`. If it applies to every video, ask if you should add it to this skill.
