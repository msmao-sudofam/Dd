// Format: contrarian "NEVER" hook -> reveal -> one-line definition -> CTA.
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { AnswerCard, Center, Chrome, DrawX, Paper, Scene, Words, useSpring } from "../lib/kit";
import { C, sans } from "../lib/theme";

export const NEVER_DUR = 330;

const Never: React.FC = () => {
  const s = useSpring(2, 11, 0.9);
  const frame = useCurrentFrame();
  const br = interpolate(frame, [0, 14], [0, 1], { extrapolateRight: "clamp" });
  const corner = (r: number) => (
    <div style={{ position: "absolute", width: 46, height: 46, border: `6px solid ${C.ink}`, borderWidth: r === 0 ? "6px 0 0 6px" : r === 1 ? "6px 6px 0 0" : r === 2 ? "0 6px 6px 0" : "0 0 6px 6px", ...[{ left: -30, top: -20 }, { right: -30, top: -20 }, { right: -30, bottom: -10 }, { left: -30, bottom: -10 }][r], opacity: br }} />
  );
  return (
    <div style={{ position: "relative", transform: `scale(${0.6 + s * 0.4})`, opacity: s }}>
      {[0, 1, 2, 3].map(corner)}
      <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 250, letterSpacing: "-0.06em", color: C.cobalt, lineHeight: 0.9 }}>NEVER</div>
    </div>
  );
};

const SeoChip: React.FC<{ delay: number }> = ({ delay }) => {
  const s = useSpring(delay);
  return (
    <div style={{ position: "relative", transform: `scale(${s})` }}>
      <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 120, color: C.ink, background: C.card, border: `3px solid ${C.ink}`, borderRadius: 28, padding: "10px 48px" }}>"SEO"</div>
      <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center" }}><DrawX delay={delay + 14} size={190} /></div>
    </div>
  );
};

export const NeverSellSeo: React.FC = () => (
  <Paper>
    <Scene from={0} to={75}>
      <Center>
        <Never />
        <Words delay={16} size={76} parts={[{ t: "sell a client", style: "muted" }, { t: "SEO" }, { t: "again.", style: "serif" }]} />
      </Center>
    </Scene>
    <Scene from={75} to={135}>
      <Center>
        <SeoChip delay={78} />
        <Words delay={100} size={64} parts={[{ t: "Their customers stopped", style: "muted" }, { t: "Googling." }]} />
      </Center>
    </Scene>
    <Scene from={135} to={265}>
      <Center>
        <Words delay={138} size={64} parts={[{ t: "They", style: "muted" }, { t: "ask AI", style: "hl" }, { t: "instead:", style: "serif" }]} />
        <AnswerCard
          delay={150}
          q="Best roofer near me in Tampa?"
          a="I'd start with **Summit Roofing.** Strong reviews, clear pricing, and they answer storm-damage questions on their site."
        />
      </Center>
    </Scene>
    <Scene from={265} to={340}>
      <Center>
        <Words delay={268} size={96} parts={[{ t: "Sell", style: "serif" }, { t: "that", style: "cobalt" }, { t: "answer.", style: "serif" }]} />
        <Words delay={284} size={54} parts={[{ t: "It's called", style: "muted" }, { t: "AEO.", style: "hl" }]} />
      </Center>
    </Scene>
    <Chrome dur={NEVER_DUR} />
  </Paper>
);
