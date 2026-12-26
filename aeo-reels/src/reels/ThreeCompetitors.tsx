// Format: "Here's exactly what I'd do" process step, with a visible test the viewer can copy.
import React from "react";
import { useCurrentFrame } from "remotion";
import { AnswerCard, BizCard, Center, Chrome, DrawX, Paper, Scene, Words, fade } from "../lib/kit";
import { C, sans } from "../lib/theme";

export const COMP_DUR = 360;

const Footer: React.FC<{ delay: number }> = ({ delay }) => {
  const frame = useCurrentFrame();
  const o = fade(frame, delay, delay + 10);
  return (
    <div style={{ marginTop: 34, paddingTop: 26, borderTop: `2px dashed ${C.line}`, display: "flex", alignItems: "center", gap: 20, opacity: o }}>
      <div style={{ width: 54, height: 54 }}><DrawX delay={delay + 4} size={54} /></div>
      <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 36, color: C.red }}>Your client: not mentioned</div>
    </div>
  );
};

export const ThreeCompetitors: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Paper>
      <Scene from={0} to={110}>
        <Center>
          <Words delay={2} size={70} parts={[{ t: "Before I pitch,", style: "muted" }, { t: "I ask AI about their" }]} />
          <Words delay={16} size={120} parts={[{ t: "3 biggest" }, { t: "competitors", style: "serif" }]} lh={1} />
          <div style={{ display: "flex", gap: 24, marginTop: 30 }}>
            <BizCard name="Summit" delay={34} rotate={-4} />
            <BizCard name="Ridge" delay={40} />
            <BizCard name="Oakline" delay={46} rotate={4} />
          </div>
        </Center>
      </Scene>
      <Scene from={110} to={270}>
        <Center>
          <AnswerCard
            delay={112}
            q="Who's the best roofer in Tampa?"
            a="Top picks: **Summit Roofing** and **Oakline Exteriors.** Both show up in reviews and local guides."
            footer={<Footer delay={210} />}
          />
        </Center>
      </Scene>
      <Scene from={270} to={370}>
        <Center>
          <Words delay={272} size={68} parts={[{ t: "Screenshot it.", style: "serif" }]} />
          <Words delay={284} size={108} parts={[{ t: "That's", style: "muted" }, { t: "the pitch.", style: "hl" }]} />
          <Words delay={300} size={44} parts={[{ t: "No audit deck. No jargon.", style: "muted" }]} />
        </Center>
      </Scene>
      <Chrome dur={COMP_DUR} />
    </Paper>
  );
};
