// Format: pricing ladder. Every tier sells something the client can see.
import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { Card, Center, Check, Chrome, DrawX, Paper, Scene, Words, useSpring } from "../lib/kit";
import { C, mono, sans } from "../lib/theme";

export const PKG_DUR = 360;

const Tier: React.FC<{ price: string; name: string; lines: string[]; delay: number; hero?: boolean }> = ({ price, name, lines, delay, hero }) => {
  const s = useSpring(delay, 13);
  const bg = hero ? C.ink : C.card;
  const fg = hero ? "#fff" : C.ink;
  return (
    <div style={{ position: "relative", transform: `translateY(${(1 - s) * 140 + (hero ? -30 : 0)}px)`, opacity: s }}>
      <Card style={{ width: 290, height: 470, padding: 30, background: bg, border: hero ? `3px solid ${C.cobalt}` : undefined }}>
        <div style={{ fontFamily: mono, fontSize: 22, color: hero ? C.citrus : C.muted, letterSpacing: 2, marginBottom: 10 }}>{name}</div>
        <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 64, letterSpacing: "-0.04em", color: fg, marginBottom: 24 }}>{price}</div>
        {lines.map((l, i) => (
          <div key={i} style={{ fontFamily: sans, fontWeight: 500, fontSize: 25, lineHeight: 1.3, color: hero ? "#C9CCDA" : C.inkSoft, marginBottom: 16 }}>{l}</div>
        ))}
      </Card>
      <div style={{ position: "absolute", bottom: -28, left: "50%", marginLeft: -28 }}><Check delay={delay + 18} /></div>
    </div>
  );
};

const VagueTier: React.FC<{ delay: number }> = ({ delay }) => {
  const s = useSpring(delay);
  const frame = useCurrentFrame();
  const tilt = interpolate(frame, [delay, delay + 30], [0, -3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "relative", transform: `scale(${s}) rotate(${tilt}deg)` }}>
      <Card style={{ width: 520, padding: 40, opacity: 0.85 }}>
        <div style={{ fontFamily: mono, fontSize: 24, color: C.muted, letterSpacing: 2 }}>"AI OPTIMIZATION"</div>
        <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 96, color: C.muted, letterSpacing: "-0.04em" }}>$2,000/mo</div>
        <div style={{ fontFamily: sans, fontSize: 28, color: C.muted }}>(nothing they can check)</div>
      </Card>
      <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center" }}><DrawX delay={delay + 22} size={330} color={C.ink} /></div>
    </div>
  );
};

export const Packages: React.FC = () => (
  <Paper>
    <Scene from={0} to={100}>
      <Center>
        <Words delay={2} size={64} parts={[{ t: "How I'd price", style: "muted" }, { t: "AEO", style: "hl" }]} />
        <Words delay={14} size={110} parts={[{ t: "so it" }, { t: "actually", style: "serif" }, { t: "sells." }]} lh={1} />
        <VagueTier delay={34} />
      </Center>
    </Scene>
    <Scene from={100} to={290}>
      <Center>
        <Words delay={104} size={52} parts={[{ t: "Every tier needs proof", style: "muted" }, { t: "they can screenshot." }]} />
        <div style={{ display: "flex", gap: 22, alignItems: "flex-end", marginTop: 20 }}>
          <Tier delay={122} name="AUDIT" price="$750" lines={["20 buyer questions asked to AI", "Who gets named, who doesn't"]} />
          <Tier delay={134} hero name="SETUP" price="$2,500" lines={["Answer pages + FAQ schema", "Reviews & listings fixed", "Re-test in 30 days"]} />
          <Tier delay={146} name="MONTHLY" price="$900" lines={["Monthly AI answer report", "New pages each month"]} />
        </div>
      </Center>
    </Scene>
    <Scene from={290} to={370}>
      <Center>
        <Words delay={292} size={96} parts={[{ t: "Sell the", style: "serif" }, { t: "before", style: "cobalt" }, { t: "&", style: "muted" }, { t: "after.", style: "hl" }]} />
        <Words delay={310} size={40} parts={[{ t: "Prices are examples. Set your own.", style: "muted" }]} />
      </Center>
    </Scene>
    <Chrome dur={PKG_DUR} />
  </Paper>
);
