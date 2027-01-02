import React from "react";
import { Composition } from "remotion";
import { FPS, H, W } from "./lib/theme";
import { NeverSellSeo, NEVER_DUR } from "./reels/NeverSellSeo";
import { ThreeCompetitors, COMP_DUR } from "./reels/ThreeCompetitors";
import { Packages, PKG_DUR } from "./reels/Packages";
import { SearchBoxMorph, MORPH_DUR } from "./reels/SearchBoxMorph";
import { NeverSellLooksLong, LOOKS_LONG_DUR } from "./reels/NeverSellLooksLong";
import { TheAnswer, ANSWER_DUR } from "./reels/TheAnswer";
import { TheBoard, BOARD_DUR } from "./reels/TheBoard";
import { reel as OneBrokenButton } from "./motion/OneBrokenButton";

import { ScriptReel, reelFrames } from "./engine/ScriptReel";
import { REELS } from "./reels-data";
import { MakeoverReel, makeoverFrames } from "./makeover/MakeoverReel";
import { MAKEOVERS } from "./makeover/data";

const v = { fps: FPS, width: W, height: H };

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id={OneBrokenButton.id} component={OneBrokenButton.component} durationInFrames={OneBrokenButton.frames} {...v} />
    <Composition id="NeverSellSeo" component={NeverSellSeo} durationInFrames={NEVER_DUR} {...v} />
    <Composition id="ThreeCompetitors" component={ThreeCompetitors} durationInFrames={COMP_DUR} {...v} />
    <Composition id="Packages" component={Packages} durationInFrames={PKG_DUR} {...v} />
    <Composition id="NeverSellLooksLong" component={NeverSellLooksLong} durationInFrames={LOOKS_LONG_DUR} {...v} />
    <Composition id="TheBoard" component={TheBoard} durationInFrames={BOARD_DUR} {...v} />
    <Composition id="TheAnswer" component={TheAnswer} durationInFrames={ANSWER_DUR} {...v} />
    <Composition id="SearchBoxMorph" component={SearchBoxMorph} durationInFrames={MORPH_DUR} {...v} />
    {REELS.map((r) => (
      <Composition key={r.id} id={r.id} component={ScriptReel} defaultProps={{ script: r }} durationInFrames={reelFrames(r)} {...v} {...((r as any).wide ? { width: 1920, height: 1080 } : {})} />
    ))}
    {MAKEOVERS.map((r) => (
      <Composition key={r.id} id={r.id} component={MakeoverReel} defaultProps={{ script: r }} durationInFrames={makeoverFrames(r)} {...v} />
    ))}
  </>
);
