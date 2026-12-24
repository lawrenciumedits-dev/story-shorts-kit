// The small words the story is written with: shot, who, thing, after.
import { move, CamKey } from "./cam";
import { secOf } from "./timing";
import { Actor, Pose, Prop, Shot, Tag, Time } from "./types";
export type Opts = { cam: CamKey[]; still?: number; time?: Time; creep?: number; drift?: number; glide?: number };
export type More = { props?: (t: number) => Prop[]; tags?: Tag[] };
/** cam keys: t seconds, T = point it looks at [x,y,z], w = how many metres wide the picture is there, az = degrees around, el = degrees up. still = which part of the shot (0..1) is the start frame */
export const shot = (id: string, place: string, o: Opts, actors: (t: number) => Actor[], more: More = {}): Shot => {
  const T = secOf(id); return { id, place, time: o.time ?? "day", cam: move(o.cam, T, o.creep ?? 0.06, o.drift ?? 2.5, o.glide ?? 0.22), state: (t) => ({ actors: actors(t), props: more.props?.(t) ?? [] }), tags: more.tags ?? [], still: (o.still ?? 0.6) * T };
};
/** kind = a name from cast.ts; also the id, unless you give another one */
export const who = (kind: string, pose: Pose, x: number, z: number, o: Partial<Actor> = {}): Actor => ({ id: kind, kind, pose, x, z, ...o });
export const thing = (id: string, kind: string, x: number, z: number, o: Partial<Prop> = {}): Prop => ({ id, kind, x, z, ...o });
export const after = (t: number, at: number) => t >= at;
