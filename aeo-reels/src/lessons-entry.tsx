import React from "react";
import { Composition, registerRoot } from "remotion";
import { FPS, H, W } from "./lib/theme";
import { ScriptReel, reelFrames } from "./engine/ScriptReel";
import { REELS } from "./reels-data";
import { MakeoverReel, makeoverFrames } from "./makeover/MakeoverReel";
import { MAKEOVERS } from "./makeover/data";

// Entry for scripts/render_lessons.py: only the data-driven reels, so a batch never waits on the 3D reels' packages.
const v = { fps: FPS, width: W, height: H };
registerRoot(() => (
  <>
    {REELS.map((r) => (
      <Composition key={r.id} id={r.id} component={ScriptReel} defaultProps={{ script: r }} durationInFrames={reelFrames(r)} {...v} {...((r as any).wide ? { width: 1920, height: 1080 } : {})} />
    ))}
    {MAKEOVERS.map((r) => (
      <Composition key={r.id} id={r.id} component={MakeoverReel} defaultProps={{ script: r }} durationInFrames={makeoverFrames(r)} {...v} />
    ))}
  </>
));
