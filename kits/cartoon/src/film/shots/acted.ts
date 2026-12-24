// THE MOVING FILM (option F). Every time hangs on a word (word / cue / talk), never on a typed number of seconds.
import { ActorState, Shot, World, ease, film, keys, secOf, shot, spring, talk, cue, word as w, wave } from "../act";
import type { SetName } from "../types";
import { CamKey, move } from "../cam";
import { live, who } from "./frames";

/** id, place, camera keys (t = seconds in the shot, the last one is set to the end), people, world. creep/drift/glide keep the camera alive */
export const S = (id: string, set: SetName, ks: CamKey[], act: (t: number, T: number) => ActorState[], world: (t: number) => World, x: Partial<Shot> = {}, creep = 0.04, drift = 1.5, glide = 0.3): Shot => {
  const d = secOf(id); ks[ks.length - 1].t = d; const cam = move(ks, d, creep, drift, glide);
  return shot(id, set, cam, (t) => ({ actors: act(t, film(id, t)).map((a) => live(film(id, t), a)), world: world(t) }), { sharp: [2.4, 1.6], ...x });
};

export const ACTED: Shot[] = [
  // massive opening zoom: from far over the roof down to the two of them
  S("S01", "sample", [{ t: 0, T: [0, 3.4, -1], w: 15, el: 24, az: -8 }, { t: cue("land"), T: [0, 1.4, 0], w: 3.4, el: 6 }, { T: [0, 1.35, 0.1], w: 3.0, el: 5 }],
    (t) => [who("man", "walk", keys(t, [0, -1.5], [1.2, -0.6]), 0.5, { d: keys(t, [0, 0], [1.2, 0.9]) }), who("woman", t < cue("land") ? "stand" : "happy", 0.65, 0.5, { mirror: true })],
    () => ({ sample: { door: 0, lamp: 0.6 } }), {}, 0.03, 0.8, 0.5),
  // two-shot, a name with an arrow on each as it is said
  S("S02", "sample", [{ T: [0, 1.2, 0.4], w: 2.7, el: 3 }, { T: [0, 1.15, 0.4], w: 2.35, el: 3 }],
    (t) => [who("man", "talk", -0.55, 0.5, { p: { talk: talk("S02", "man", t) } }), who("woman", t < w("S02", "ana") ? "stand" : "happy", 0.55, 0.5, { mirror: true, y: 0.012 + 0.05 * Math.max(0, spring(w("S02", "ana"), t) - 1) })],
    () => ({ sample: { door: 0, lamp: 0.6 } }),
    { callouts: [{ text: "SAM", at: "man", t0: cue("arrow_sam") }, { text: "ANA", at: "woman", t0: cue("arrow_ana") }], subject: [{ id: "man" }, { id: "woman" }] }),
  // side move: the camera slides round; the door opens as Ana has her idea
  S("S03", "sample", [{ T: [-0.1, 1.05, 0.4], w: 2.7, az: -24, el: 7 }, { T: [0.15, 1.1, 0.4], w: 2.5, az: 18, el: 4 }],
    (t) => [who("man", "sit", -0.75, 0.3, { p: { gaze: 0.6, tilt: 3 * wave(t, 0.5) } }),
      who("woman", t < cue("idea") ? "stand" : "point", 0.5, 0.6, { mirror: true, p: { talk: talk("S03", "woman", t) } })],
    (t) => ({ sample: { door: ease(cue("idea"), cue("idea") + 0.5, t), lamp: 0.6 + 0.4 * ease(cue("idea"), cue("idea") + 0.2, t) } })),
];
