# Studio

One page on your own computer for every answer you give: ideas, script, start frames, video, posting.

Start it from the package folder:

    node studio/server.mjs --open

It prints its address (usually http://localhost:4321). Keep that window open; Ctrl+C stops it.
Only this computer can open it.

For the agent, to read the answers:

    node studio/read.mjs            ideas and every video
    node studio/read.mjs 01-name    one video

The page writes only `decisions.json` in a project, `ideas/choices.json`, `ideas/inbox.json`,
and the "Spoken words" part of `script.md` when you edit the words. Items in `inbox.json`
also carry `option` ("stickman" or "blocky").
An approval counts only for what you saw: if the words, a frame or the video change later,
the page and `read.mjs` say so.
