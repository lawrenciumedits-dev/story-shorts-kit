// ADD A PLACE: one line here.
import { Time } from "../types";
import { Place } from "./kit";
import { town } from "./town";
import { bedroom, classroom, blank } from "./rooms";
export const PLACES: Record<string, (time: Time) => Place> = { town, bedroom, classroom, blank };
