// Type check the project code
import { main, projectOf } from "../../../tools/lib.mjs";
import { types } from "../../../tools/render.mjs";
main(() => types(projectOf(import.meta.url)));
