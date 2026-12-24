import { RealScene } from "../../../../../real/pipeline";
import { Actor } from "../../../../actor";
import { ActorState, World } from "../../../../types";
export type Set3 = {
  real: RealScene & { focus?: { near: number; far: number } };
  apply: (w: World, T: number) => void;
  actors: Map<string, Actor>; shade: (list: { a: ActorState; actor: Actor }[]) => void;
};
