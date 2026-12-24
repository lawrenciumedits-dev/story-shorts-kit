// every character in every ready pose -> tmp/cast/cast.png (run by the cast step)
import "../src/film/cast"; import { LOOKS } from "../src/film/cast"; import { drawPose, BOX, Pose } from "../src/film/rig"; import { POSES } from "../src/film/people";
const S: [string, Partial<Pose>][] = Object.keys(LOOKS).flatMap((who) => POSES.map(([name, p], i) => [who + " " + name, { who, ...p, mirror: i % 2 === 1 }] as [string, Partial<Pose>]));
const cols = POSES.length, rows = Math.ceil(S.length / cols), k = 0.3, W = 1000 * k, H = 1220 * k + 30;
const c = document.createElement("canvas"); c.width = W * cols; c.height = H * rows; document.body.style.margin = "0"; document.body.append(c);
const g = c.getContext("2d")!; g.fillStyle = "#b99a78"; g.fillRect(0, 0, c.width, c.height);
S.forEach(([t, p], i) => { const q = { kind: "per", ...p } as Pose, b = BOX.per, m = !!q.mirror, x0 = m ? -b[2] : b[0], x = (i % cols) * W, y = Math.floor(i / cols) * H;
  g.save(); g.translate(x, y + 30); g.scale(k, k); g.translate(-x0, -b[1]); if (m) g.scale(-1, 1); drawPose(g, q); g.restore();
  g.fillStyle = "#17101c"; g.font = "700 22px Arial"; g.fillText(t, x + 10, y + 24); });
