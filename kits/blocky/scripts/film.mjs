// The whole picture -> tmp/picture.mp4, one part per shot, finished parts are kept.
import { main, projectOf } from "../../../tools/lib.mjs";
import { film } from "../../../tools/render.mjs";
import { filmProps } from "./_kit.mjs";
main(() => film(projectOf(import.meta.url), { props: filmProps }));
