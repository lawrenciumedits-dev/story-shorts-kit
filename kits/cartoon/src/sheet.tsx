// The cast sheet: every character in every ready pose.  node scripts/sheet.mjs  -> tmp/sheet.png
import React, { useLayoutEffect, useRef } from "react";
import { Composition, registerRoot, delayRender, continueRender } from "remotion";
import { drawPose, Who } from "./film/cast";
import { POSE, PoseName } from "./film/poses";
const PEOPLE: Who[] = ["man", "woman"]; // add new characters here
const NAMES = Object.keys(POSE) as PoseName[];
const CW = 620, CH = 1000, W = CW * NAMES.length, H = CH * PEOPLE.length;
const Sheet: React.FC = () => {
  const r = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const h = delayRender("cast"), g = r.current!.getContext("2d")!; g.fillStyle = "#f3d9b8"; g.fillRect(0, 0, W, H);
    PEOPLE.forEach((kind, j) => NAMES.forEach((n, i) => {
      g.save(); g.translate(i * CW + CW / 2 - 30, j * CH + 920); g.scale(0.86, 0.86); drawPose(g, { kind, ...POSE[n](kind) }); g.restore();
      g.fillStyle = "#17101c"; g.font = "bold 44px Arial"; g.fillText(`${kind} ${n}`, i * CW + 20, j * CH + 60);
    }));
    continueRender(h);
  }, []);
  return <canvas ref={r} width={W} height={H} />;
};
registerRoot(() => <Composition id="Sheet" component={Sheet} fps={30} width={W} height={H} durationInFrames={1} />);
