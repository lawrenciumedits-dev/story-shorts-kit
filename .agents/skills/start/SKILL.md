---
name: start
description: The front door. Greets a beginner, explains how the studio works, finds out what he wants to make, and sends him to the right skill. Use on the first message in this folder, when he says "start", "help", "what now", "continue", or seems lost.
---

# Start

Read `AGENTS.md`. Speak like a patient friend: short sentences, no computer words without explaining them. **One question at a time.**

## 1. Where is he?
Run `node studio/read.mjs`, and look at `me.json` (may be missing) and the folders in `projects/`.
- A project is open: say its title, what is done, and the ONE next thing. Then carry on with its skill (`stickman-short` or `blocky-town`).
- Nothing yet: go to 2.

## 2. Is the laptop ready?
`node tools/setup.mjs --check`. If something is MISSING, use the skill's rule: explain what it is in one line, say how big the download is, ask, then run the exact command it prints. Repeat until all OK.

## 3. Explain it (first time only, under 150 words)
Say this in your own words:
- You are the director. You bring the idea and say yes or no. I do the drawing, moving, sound and checking.
- The road: idea, script, start pictures, voice, animation, sound, review, posting. I stop and ask you at the script, the pictures, the voice and the finished video.
- The Studio is a page on your own laptop where you press Approve or write a note. Nothing goes online.
- One video takes a few sessions. Your Google plan has a limit that fills up again, so we do one video at a time.
- You post it yourself.
Then open it: `node studio/server.mjs --open` (leave it running in its own terminal).

## 4. Get to know him (one at a time, wait for each answer)
1. What should I call you?
2. Which kind do you want to make first? Show both pictures: `styles/STYLE-PICKER.png` (1, stickman and cartoon stories) and `styles/BLOCKY.jpg` (2, blocky town stories). He may choose "not sure": then ask what he watched last and laughed at, and suggest one.
3. Who should watch it: children, teenagers, everybody?
4. Which three videos did you watch to the end this week? What made you stay?
5. Will you use your own voice, or not?
6. Where will you post, and do you have a channel name? (No name is fine. Help later.)
7. How much time do you have in a week?

Save the answers in `me.json`: `{name, option, audience, likes[], voice, places[], channel, hoursPerWeek, at}`. Never ask again what is in there.

## 5. The idea comes from him
Go to the `story-ideas` skill. Do NOT hand him a list of ideas. Ask, listen, sharpen.

If he is stuck twice in a row, offer at most 3 of yours, marked "mine", and ask what he would change.
