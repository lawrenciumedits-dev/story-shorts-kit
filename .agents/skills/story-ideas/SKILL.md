---
name: story-ideas
description: "Draw story ideas out of the creator, one question at a time, then make them stronger and check them. Use when the creator wants a new video idea, says what should I make next, has a half idea, is stuck, or asks if a topic is good. Works for stickman stories and blocky town stories. Ideas only, no scripts."
---

# Story ideas

The ideas come from the creator. Your job is to ask, listen, sharpen and check.
Do not hand out a list of ideas unless the creator asks or is stuck.

## Steps

1. Read what is already there. Run: `node studio/read.mjs`. It shows the creator's ticks (keep or drop) and new notes typed on the Studio page. If the command is missing, search `ideas/ideas.json`, `ideas/choices.json` and `ideas/inbox.json`.
2. Never offer a dropped idea again. If kept ideas are waiting, say how many, so the creator can pick one of those.
3. If the inbox has a new note, start from that note. You cannot clear the inbox: skip a note that already has a matching entry in `ideas.json`.
4. Ask ONE question, then wait for the answer. Pick from these:
   - What made you laugh lately?
   - What happened to you that you still think about?
   - What do you watch over and over?
   - What would be weird if it were a rule?
   - What did someone do that made you ask "why?"
5. Follow the answer with one more question (who was there, what could be lost, what did people think, what was the real reason). One question per message. Stop asking when you can write one sentence with the whole story.
6. Say the idea back in two or three short lines. Keep the creator's words.
7. Make it stronger: offer at most two changes (a stranger first picture, a second side, a clearer loss, a better ending). The creator chooses.
8. Run the checks in `references/idea-checks.md`. Say plainly what passed and what is weak.
9. Ask: keep it, change it or drop it?
10. Save it (below). Then, for a stickman story, offer the `story-script` skill. For a town story, offer the `blocky-town` skill.

## Only when the creator asks or is stuck
- Offer at most 3 ideas, each in two lines.
- Say they are yours. Save them with `"by": "agent"`.
- Build them from the creator's own answers, not from other channels.

## Save
File: `ideas/ideas.json`, UTF-8. Add to the list; never rewrite or delete old entries. If the file is missing, create it.

```json
{"ideas": [
  {"id": "idea-001", "option": "stickman", "title": "The sunny umbrella",
   "logline": "A man shades his mailbox, not himself, because birds are nesting inside.",
   "why": "Strange first picture, and a neighbour who is sure he is wrong.",
   "by": "me", "at": "2030-01-05T10:00:00Z"}
]}
```

- `option`: `stickman` or `blocky`. `by`: `me` (the creator's idea) or `agent`.
- `id`: the next free number. `at`: the time now.
- NEVER write `ideas/choices.json` or `ideas/inbox.json`. Only the Studio page writes them.

## Show an idea like this
> **Title** (true or invented)
> **Whole story in one sentence,** secret included.
> **First picture:** what we see at second one.
> **People think:** the wrong guess.
> **Real reason:** one sentence.
> **Weakest part:** one sentence.
