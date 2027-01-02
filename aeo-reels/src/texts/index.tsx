import React from "react";
import { Composition, registerRoot } from "remotion";
import { H, W } from "../lib/theme";
import { FPS, Script, timeline } from "./timeline";
import { Thread } from "./Thread";
import t01 from "./data/t01-nephew.json";
import t02 from "./data/t02-price.json";
import t03 from "./data/t03-facebook.json";
import t04 from "./data/t04-five-hundred.json";
import t05 from "./data/t05-mockup.json";
import t06 from "./data/t06-vanished.json";
import t07 from "./data/t07-husband.json";
import t08 from "./data/t08-slow.json";
import t09 from "./data/t09-pay-after.json";
import t10 from "./data/t10-quiet.json";

const all = [t01, t02, t03, t04, t05, t06, t07, t08, t09, t10] as unknown as Script[];

registerRoot(() => (
  <>
    {all.map((script) => (
      <Composition key={script.id} id={script.id} component={Thread} defaultProps={{ script }} width={W} height={H} fps={FPS} durationInFrames={timeline(script).frames} />
    ))}
  </>
));
