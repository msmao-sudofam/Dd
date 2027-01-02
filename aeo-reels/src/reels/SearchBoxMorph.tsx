// Format: "the shift" explainer. Search box turns into a question; ten links collapse into one answer.
import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Card, Center, Chrome, Paper, Scene, Typed, Words, useSpring } from "../lib/kit";
import { C, mono, sans } from "../lib/theme";

export const MORPH_DUR = 330;

const SearchBox: React.FC<{ start: number }> = ({ start }) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [start + 60, start + 80], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const s = useSpring(start);
  return (
    <div style={{ transform: `scale(${s})`, width: 900 }}>
      <Card style={{ padding: "30px 40px", borderRadius: 60 - t * 28, display: "flex", alignItems: "center", gap: 24, border: `3px solid ${t > 0.5 ? C.cobalt : C.line}` }}>
        <svg width="44" height="44" viewBox="0 0 24 24" style={{ flex: "none" }}><circle cx="10.5" cy="10.5" r="6.5" stroke={t > 0.5 ? C.cobalt : C.muted} strokeWidth="2.4" fill="none" /><path d="M15.5 15.5L21 21" stroke={t > 0.5 ? C.cobalt : C.muted} strokeWidth="2.4" strokeLinecap="round" /></svg>
        <div style={{ flex: 1 }}>
          {t < 0.5 ? (
            <Typed text="roofer tampa" start={start + 10} size={44} color={C.ink} />
          ) : (
            <Typed text="Who can fix storm damage on a tile roof this week in Tampa?" start={start + 80} size={40} color={C.ink} cps={46} />
          )}
        </div>
      </Card>
    </div>
  );
};

const Links: React.FC<{ start: number }> = ({ start }) => {
  const frame = useCurrentFrame();
  const collapse = interpolate(frame, [start + 50, start + 75], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ width: 900, position: "relative", height: 820 }}>
      {Array.from({ length: 10 }).map((_, i) => {
        const s = interpolate(frame, [start + i * 2, start + i * 2 + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const y = i * 80 * (1 - collapse) + 300 * collapse;
        const keep = i === 2;
        const o = s * (keep ? 1 : 1 - collapse);
        return (
          <div key={i} style={{ position: "absolute", top: y, left: 0, right: 0, opacity: o, transform: `scale(${keep ? 1 + collapse * 0.06 : 1})` }}>
            <div style={{ height: 64, borderRadius: 16, background: keep && collapse > 0.5 ? C.ink : C.card, border: `1.5px solid ${C.line}`, display: "flex", alignItems: "center", padding: "0 24px", gap: 16 }}>
              <div style={{ fontFamily: mono, fontSize: 22, color: keep && collapse > 0.5 ? C.citrus : C.muted }}>{String(i + 1).padStart(2, "0")}</div>
              <div style={{ height: 14, flex: 1, maxWidth: 520 - (i % 3) * 90, borderRadius: 7, background: keep && collapse > 0.5 ? "#ffffff30" : C.paperDeep }} />
              {keep && collapse > 0.5 && <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 28, color: "#fff" }}>the one AI names</div>}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const SearchBoxMorph: React.FC = () => (
  <Paper>
    <Scene from={0} to={150}>
      <Center>
        <Words delay={2} size={66} parts={[{ t: "Your clients' customers", style: "muted" }, { t: "don't search like this", style: "serif" }, { t: "anymore." }]} />
        <SearchBox start={18} />
      </Center>
    </Scene>
    <Scene from={150} to={260}>
      <Center top={330}>
        <Words delay={152} size={64} parts={[{ t: "Ten blue links", style: "muted" }, { t: "became" }, { t: "one answer.", style: "hl" }]} />
        <Links start={162} />
      </Center>
    </Scene>
    <Scene from={260} to={340}>
      <Center>
        <Words delay={262} size={88} parts={[{ t: "Your job now:", style: "muted" }, { t: "get them" }, { t: "named.", style: "serif" }]} />
        <Words delay={284} size={40} parts={[{ t: "Follow for the full AEO playbook.", style: "cobalt" }]} />
      </Center>
    </Scene>
    <Chrome dur={MORPH_DUR} />
  </Paper>
);
