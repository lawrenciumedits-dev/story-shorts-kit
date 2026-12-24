// ADD A PLACE: one line here.
import { Time } from "../types";
import { Place } from "./kit";
import { town } from "./town";
import { street } from "./street";
import { bedroom, blank, classroom, library, livingroom } from "./rooms";
export const PLACES: Record<string, (time: Time) => Place> = { town, street, classroom, library, livingroom, bedroom, blank };
