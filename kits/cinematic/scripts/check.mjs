// Number checks on the newest version -> PASS / FAIL list
import { main, projectOf } from "../../../tools/lib.mjs";
import { check } from "../../../tools/render.mjs";
import { framing } from "./_framing.mjs";
main(() => check(projectOf(import.meta.url), { framing }));
