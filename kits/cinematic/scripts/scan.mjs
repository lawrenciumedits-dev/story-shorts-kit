// Every frame through the framing checks, no rendering:  scan
import { main } from "../../../tools/lib.mjs";
import { scan } from "./_framing.mjs";
main(async () => console.log(scan().join("\n")));
