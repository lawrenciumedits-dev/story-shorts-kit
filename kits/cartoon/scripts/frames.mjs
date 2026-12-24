// Start frames, full size:  frames [S01,S02B]  -> start-frames/NN.jpg
import { main, projectOf } from "../../../tools/lib.mjs";
import { frames } from "../../../tools/render.mjs";
import { moments, props } from "./_kit.mjs";
main(() => frames(projectOf(import.meta.url), { args: process.argv.slice(2), moments, props }));
