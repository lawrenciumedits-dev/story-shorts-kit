import React from "react";
import { Composition, registerRoot } from "remotion";
import { Film, FilmProps } from "./Film";
import { FPS, FRAMES } from "./timing";
registerRoot(() => <Composition id="Film" component={Film} fps={FPS} width={1080} height={1920} durationInFrames={FRAMES} defaultProps={{} as FilmProps}
  calculateMetadata={({ props }) => ({ durationInFrames: (props as FilmProps).frames?.length ?? FRAMES })} />);
