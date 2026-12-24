// Quick small look:  still S01,S02B@1.5  -> tmp/still/sheet.jpg
import { main, projectOf } from "../../../tools/lib.mjs";
import { still } from "../../../tools/render.mjs";
import { moments, props } from "./_kit.mjs";
main(() => still(projectOf(import.meta.url), { args: process.argv.slice(2), moments, props }));
