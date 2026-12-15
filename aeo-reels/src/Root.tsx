import React from "react";
import { Composition } from "remotion";
import { FPS, H, W } from "./lib/theme";
import { NeverSellSeo, NEVER_DUR } from "./reels/NeverSellSeo";
import { ThreeCompetitors, COMP_DUR } from "./reels/ThreeCompetitors";
import { Packages, PKG_DUR } from "./reels/Packages";
import { SearchBoxMorph, MORPH_DUR } from "./reels/SearchBoxMorph";
import { NeverSellSeoLong, NEVER_LONG_DUR } from "./reels/NeverSellSeoLong";

const v = { fps: FPS, width: W, height: H };

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="NeverSellSeo" component={NeverSellSeo} durationInFrames={NEVER_DUR} {...v} />
    <Composition id="ThreeCompetitors" component={ThreeCompetitors} durationInFrames={COMP_DUR} {...v} />
    <Composition id="Packages" component={Packages} durationInFrames={PKG_DUR} {...v} />
    <Composition id="NeverSellSeoLong" component={NeverSellSeoLong} durationInFrames={NEVER_LONG_DUR} {...v} />
    <Composition id="SearchBoxMorph" component={SearchBoxMorph} durationInFrames={MORPH_DUR} {...v} />
  </>
);
