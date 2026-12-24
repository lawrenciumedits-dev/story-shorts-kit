// THE STORY: one shot(...) per line of data/script.json, in the same order. This is the only file you change for acting and camera.
import { shot, who, thing, after } from "./shot";
import { word, talk, secOf } from "./timing";
import { ease, lerp } from "./cam";
import * as P from "./poses";

const T = { S01: secOf("S01"), S04: secOf("S04"), S05: secOf("S05") };
const crowd: [string, number, number, string, string][] = [["nora", -1.75, 0.4, "", "nora"], ["tom", 1.15, -3.2, ":#3f7fd0", "tom"], ["mia", -0.4, -6.5, ":#e2483d", "mia"], ["gus", 2.3, -8.6, "", "gus"], ["lee", -2.2, -10, ":#ffd23c", "lee"]];
const HOLD = { armR: [104, 26, 40] as [number, number, number] }; // keeps a chair up beside the head

export const SHOTS = [
  // everybody walks towards us with a chair; the camera falls from high up to the people
  shot("S01", "town", { still: 0.8, cam: [{ t: 0, T: [-2.3, 1.75, 2.2], w: 2.9, az: 0, el: 3 }, { t: 1.0, T: [-2.3, 1.75, 2.2], w: 2.9, az: 0, el: 3 }, { t: 1.9, T: [0, 1.35, -0.2], w: 4.6, az: 5, el: 7 }], creep: 0.09 },
    (t) => [...crowd.map(([k, x, z, c], i) => who(k, P.carryHigh(t, 1.25, i), x, z + t * 1.25, { hold: "chairUp" + c }))],
    { props: () => [thing("rule", "board:TOWN RULE 1|CARRY|A CHAIR", -2.3, 2.2)] }),
  shot("S02", "town", { still: 0.7, cam: [{ t: 0, T: [0.05, 1.12, -13.9], w: 3.9, az: -20, el: 7 }], creep: 0.12 },
    (t) => [who("tom", { ...P.stiff(t), eyes: "sad", mouth: "sad", look: 26 }, 0.75, -13.4), who("nora", P.sit(t, 0.48, 1), -0.75, -13.7, { face: 28 }), who("lee", P.sit(t, 0.48, 3), -1.15, -15.4, { face: 20 }), who("mia", P.sit(t, 0.48, 5), 0.35, -15.8, { face: -8 })],
    { props: () => [thing("c1", "chair", -0.75, -13.7, { face: 28 }), thing("c2", "chair:#3f7fd0", -1.15, -15.4, { face: 20 }), thing("c3", "chair:#e2483d", 0.35, -15.8, { face: -8 })] }),
  shot("S03", "town", { still: 0.7, cam: [{ t: 0, T: [-4.7, 1.5, 2.8], w: 2.7, az: 62, el: 5 }], creep: 0.2, drift: 7 },
    (t) => [who("baker", { ...P.stiff(t), eyes: t % 1.6 < 0.9 ? "flat" : "shut", nod: 7 * Math.max(0, Math.sin(t * 3.9)), side: Math.sin(t * 1.9) * 3.5, armR: [62, -6, 40] }, -4.6, 2.8, { face: 82, hold: "loaf" })],
    { props: (t) => [thing("bird", "bird", -4.35, 3.75, { face: 100 + Math.sin(t * 2) * 25 }), thing("bird2", "bird:#d8dbe4", -4.1, 2.1, { face: 40, y: Math.abs(Math.sin(t * 7)) * 0.05 })] }),
  shot("S04", "town", { still: 0.85, cam: [{ t: 0, T: [0, 1.15, 2], w: 3.3, az: 0, el: 5 }, { t: T.S04, T: [0, 1.32, 2], w: 1.75, az: 0, el: 2 }] },
    (t) => { const at = word("S04", "forgot"), turn = ease(at - 0.05, at + 0.3, t); return [who("kid", P.blend(P.stand(t), { ...P.shock(t, at), eyes: "shock" }, at - 0.1, at + 0.15, t), 0, 2), who("nora", { ...P.stand(t, 1), look: lerp(0, 0, turn), eyes: turn > 0.5 ? "wide" : "open", mouth: "flat", ...HOLD }, -1.05, -0.3, { face: lerp(-60, 28, turn), hold: "chairUp" }), who("tom", { ...P.stand(t, 2), eyes: turn > 0.5 ? "wide" : "open", mouth: "flat", ...HOLD }, 1.05, -0.6, { face: lerp(70, -28, turn), hold: "chairUp:#3f7fd0" }), who("gus", { ...P.stand(t, 3), eyes: turn > 0.5 ? "angry" : "open", mouth: "flat", ...HOLD }, 0.2, -2.4, { face: lerp(160, 0, turn), hold: "chairUp:#58b34a" })]; },
    { tags: [{ text: "ME", at: "kid", t0: 0.1, t1: word("S04", "forgot") }] }),
  shot("S05", "town", { still: 0.86, cam: [{ t: 0, T: [0.2, 1.35, -7], w: 4.6, az: -14, el: 6 }, { t: word("S05", "where"), T: [0.05, 1.45, 0.75], w: 2.45, az: -38, el: 3 }] },
    (t) => { const w = word("S05", "where"), k = Math.min(1, t / w), z = lerp(-9, 0.1, k), there = after(t, w - 0.05); return [who("mayor", P.speak(P.blend(P.run(t, 9 / w), { ...P.angry(t), armR: [86, 4, 6] }, w - 0.12, w + 0.12, t), talk("S05", "mayor", t), t), 0.0, z, {}), who("kid", there ? { ...P.shock(t, w), lean: -13 } : { ...P.stiff(t), eyes: "wide" }, 0.05, 1.55, { face: 180 })]; },
    { tags: [{ text: "MAYOR", at: "mayor", t0: 0.15, t1: word("S05", "where") - 0.1 }] }),
  shot("S06", "town", { still: 0.6, cam: [{ t: 0, T: [0.1, 0.92, 1], w: 3.3, az: 8, el: 8 }], creep: 0.22, drift: -8 },
    (t) => [who("mayor", { ...P.table(t), look: -44 }, -0.3, 1, { face: 66 }), who("kid", { ...P.sit(t, 0.62), eyes: "happy", mouth: "smile", armL: [30, 14, 20], armR: [30, 14, 20] }, -0.12, 1.02), who("nora", P.shock(t, -1), -1.75, -1.6, { face: 30 }), who("tom", P.shock(t, -1), 1.75, -2.2, { face: -24 })]),
  shot("S07", "town", { still: 0.75, cam: [{ t: 0, T: [0, 1.95, -27], w: 1.7, az: -6, el: -3 }, { t: 0.9, T: [0, 1.62, -27], w: 4.9, az: 4, el: 2 }], glide: 0.35, creep: 0.2, drift: 12 },
    (t) => [who("kid", { ...P.stand(t), armL: [-14, 28, 82], armR: [-14, 28, 82], eyes: t % 2 < 1.7 ? "happy" : "open", mouth: "teeth" }, 0, -27, { hat: "tophat", y: 0.6 }), who("nora", P.cheer(t, 1), -1.45, -27.7), who("tom", P.cheer(t, 2), 1.1, -29.3), who("mayor", { ...P.sad(t), eyes: "cry" }, 1.45, -26.9, { face: -20, hat: "none" })],
    { props: () => [thing("box", "crate", 0, -27)] }),
];
