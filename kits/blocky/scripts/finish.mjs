// Picture + sound -> out/<name>-vN.mp4 and the small phone copy
import { main, projectOf } from "../../../tools/lib.mjs";
import { finish } from "../../../tools/render.mjs";
main(() => finish(projectOf(import.meta.url)));
