// Re-render only some shots:  patch S02 S03   or   patch <from> <to>
import { main, projectOf } from "../../../tools/lib.mjs";
import { patch } from "../../../tools/render.mjs";
import { filmProps } from "./_kit.mjs";
main(() => patch(projectOf(import.meta.url), process.argv.slice(2), { props: filmProps }));
