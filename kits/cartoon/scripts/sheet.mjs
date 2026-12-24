// All start frames on one picture -> start-frames/sheet.jpg
import { main, projectOf } from "../../../tools/lib.mjs";
import { sheet } from "../../../tools/render.mjs";
main(() => sheet(projectOf(import.meta.url)));
