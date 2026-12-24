// Every frame through the framing checks, no rendering:  scan [S01,S02]
import { main } from "../../../tools/lib.mjs";
import { scan } from "./_framing.mjs";
main(async () => {
  for (const s of await scan(process.argv[2]?.split(","))) console.log(s.id, "slowest camera", s.still.toFixed(2), s.bad.join(" | ") || "ok");
});
