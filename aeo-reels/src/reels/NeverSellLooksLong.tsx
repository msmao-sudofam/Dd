// Web-design long reel (~80 s), built on the beat map of his top reel (58K views):
// NEVER hook -> problem -> client story -> diagnosis -> 3 numbered steps on one mock
// -> reframe -> A vs B contrast -> comment-keyword CTA. Voiced with local Chatterbox Turbo (see vo/);
// every line still stays on screen long enough to read with the sound off.
import React from "react";
import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Card, Center, Chrome, DrawX, Paper, Scene, Typed, Words, fade, useSpring } from "../lib/kit";
import { C, mono, sans, serif } from "../lib/theme";

const S = 30; // frames per second, for readable timings below
export const LOOKS_LONG_DUR = 80 * S;

const Brackets: React.FC<{ children: React.ReactNode; delay: number }> = ({ children, delay }) => {
  const frame = useCurrentFrame();
  const o = fade(frame, delay, delay + 12);
  const c = (i: number) => (
    <div
      key={i}
      style={{
        position: "absolute", width: 46, height: 46, border: `6px solid ${C.ink}`, opacity: o,
        borderWidth: ["6px 0 0 6px", "6px 6px 0 0", "0 6px 6px 0", "0 0 6px 6px"][i],
        ...[{ left: -34, top: -18 }, { right: -34, top: -18 }, { right: -34, bottom: -8 }, { left: -34, bottom: -8 }][i],
      }}
    />
  );
  return <div style={{ position: "relative" }}>{[0, 1, 2, 3].map(c)}{children}</div>;
};

const Bubble: React.FC<{ text: string; delay: number; who: string; right?: boolean }> = ({ text, delay, who, right }) => {
  const s = useSpring(delay, 14);
  return (
    <div style={{ alignSelf: right ? "flex-end" : "flex-start", transform: `translateY(${(1 - s) * 60}px)`, opacity: s, maxWidth: 780 }}>
      <div style={{ fontFamily: mono, fontSize: 26, color: C.muted, margin: right ? "0 18px 10px auto" : "0 0 10px 18px", textAlign: right ? "right" : "left" }}>{who}</div>
      <div
        style={{
          fontFamily: sans, fontWeight: 600, fontSize: 46, lineHeight: 1.25, padding: "26px 34px",
          background: right ? C.ink : C.card, color: right ? "#fff" : C.ink,
          borderRadius: right ? "34px 34px 8px 34px" : "34px 34px 34px 8px",
          border: right ? "none" : `1.5px solid ${C.line}`,
        }}
      >
        {text}
      </div>
    </div>
  );
};

/** Numbered step header like his "01 Reviews" cards, sitting above the shared mock. */
const StepCard: React.FC<{ n: string; title: string; sub: string; delay: number }> = ({ n, title, sub, delay }) => {
  const s = useSpring(delay, 15);
  return (
    <Card style={{ width: 900, padding: "30px 36px", display: "flex", gap: 28, alignItems: "center", transform: `translateY(${(1 - s) * -50}px)`, opacity: s }}>
      <div style={{ width: 92, height: 92, flex: "none", borderRadius: 92, background: C.ink, color: C.citrus, display: "grid", placeItems: "center", fontFamily: mono, fontWeight: 700, fontSize: 38 }}>{n}</div>
      <div>
        <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 52, letterSpacing: "-0.03em", color: C.ink }}>{title}</div>
        <div style={{ fontFamily: serif, fontStyle: "italic", fontSize: 40, color: C.muted }}>{sub}</div>
      </div>
    </Card>
  );
};

/** The client's site in a phone; `focus` highlights one block per step. */
const SitePhone: React.FC<{ focus: number; delay: number }> = ({ focus, delay }) => {
  const s = useSpring(delay, 16);
  const box = (i: number, h: number, label: string) => (
    <div
      style={{
        height: h, borderRadius: 18, background: C.paperDeep, display: "flex", alignItems: "center", padding: "0 24px",
        fontFamily: sans, fontWeight: 600, fontSize: 26, color: C.inkSoft,
        outline: focus === i ? `5px solid ${C.cobalt}` : "none", outlineOffset: 6,
        opacity: focus === 0 || focus === i ? 1 : 0.45,
      }}
    >
      {label}
    </div>
  );
  return (
    <div style={{ width: 520, padding: 22, borderRadius: 64, background: C.ink, transform: `translateY(${(1 - s) * 120 + 90}px) scale(1.3)`, transformOrigin: "top center", opacity: s }}>
      <div style={{ borderRadius: 46, background: C.card, padding: 28, display: "flex", flexDirection: "column", gap: 18 }}>
        <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 34, color: C.ink }}>⌂ Summit Roofing</div>
        {box(1, 110, "Tap to call · answers 24/7")}
        {box(2, 120, "★★★★★  212 reviews · job photos")}
        {box(3, 120, "Calls from site this month: 47")}
        <div style={{ height: 76, borderRadius: 38, background: C.cobalt, color: "#fff", display: "grid", placeItems: "center", fontFamily: sans, fontWeight: 700, fontSize: 30 }}>Get a quote</div>
      </div>
    </div>
  );
};

/** Traffic without calls: the gap a pretty site leaves. */
const StatCard: React.FC<{ delay: number }> = ({ delay }) => {
  const s = useSpring(delay, 15);
  const frame = useCurrentFrame();
  const visits = Math.round(interpolate(frame, [delay, delay + 40], [0, 1240], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const row = (label: string, value: string, bad?: boolean) => (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", padding: "18px 0", borderTop: `1.5px solid ${C.line}` }}>
      <span style={{ fontFamily: sans, fontSize: 40, color: C.inkSoft }}>{label}</span>
      <span style={{ fontFamily: mono, fontWeight: 700, fontSize: 64, color: bad ? C.red : C.ink }}>{value}</span>
    </div>
  );
  return (
    <Card style={{ width: 860, padding: "30px 44px 16px", marginTop: 30, opacity: s, transform: `translateY(${(1 - s) * 60}px)` }}>
      <div style={{ fontFamily: mono, fontSize: 28, color: C.muted, marginBottom: 10 }}>summitroofing.com · last 30 days</div>
      {row("Visitors", visits.toLocaleString("en-US"))}
      {row("Calls from the site", "3", true)}
    </Card>
  );
};

const Strike: React.FC<{ word: string; delay: number; size: number }> = ({ word, delay, size }) => {
  const frame = useCurrentFrame();
  const w = interpolate(frame, [delay, delay + 12], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <span style={{ position: "relative", fontFamily: serif, fontStyle: "italic", fontSize: size, color: C.muted }}>
      {word}
      <span style={{ position: "absolute", left: -8, top: "54%", height: 8, width: `calc(${w}% + 16px)`, background: C.red, borderRadius: 4 }} />
    </span>
  );
};

const Versus: React.FC<{ delay: number }> = ({ delay }) => {
  const a = useSpring(delay);
  const b = useSpring(delay + 40);
  const row = (s: number, sell: string, judged: string, dark: boolean) => (
    <div style={{ opacity: s, transform: `translateY(${(1 - s) * 40}px)`, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
      <div style={{ fontFamily: sans, fontSize: 38, color: C.muted }}>Sell it as</div>
      <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 64, padding: "14px 42px", borderRadius: 999, background: dark ? C.ink : C.card, color: dark ? "#fff" : C.ink, border: dark ? "none" : `2px solid ${C.line}` }}>{sell}</div>
      <div style={{ fontFamily: sans, fontSize: 64, color: C.inkSoft }}>↓</div>
      <div style={{ fontFamily: sans, fontSize: 38, color: C.muted }}>
        judged on <span style={{ fontFamily: serif, fontStyle: "italic", fontSize: 56, color: dark ? C.ink : C.muted, background: dark ? C.citrus : "none", padding: "0 10px", borderRadius: 8 }}>{judged}</span>
      </div>
    </div>
  );
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 70 }}>
      {row(a, "a pretty site", "looks", false)}
      {row(b, "a booking site", "calls", true)}
    </div>
  );
};

const CommentBox: React.FC<{ delay: number }> = ({ delay }) => {
  const s = useSpring(delay);
  return (
    <div style={{ width: 860, transform: `scale(${0.9 + s * 0.1})`, opacity: s, background: C.card, borderRadius: 999, border: `2px solid ${C.line}`, padding: "28px 44px", display: "flex", alignItems: "center", gap: 20 }}>
      <div style={{ fontFamily: sans, fontSize: 40, color: C.muted }}>comment</div>
      <Typed text={"**SITE**"} start={delay + 12} size={44} cps={6} />
    </div>
  );
};

/** Voiceover: Chatterbox Turbo (local), one clip per scene, timed to the scene starts. */
const VO: [string, number][] = [["01", 0.3], ["02", 5.2], ["03", 17.2], ["04", 29.2], ["05", 38.2], ["06", 46.2], ["07", 54.2], ["08", 62.2], ["09", 68.2], ["10", 74.2]];
const Voice: React.FC = () => (
  <>
    {VO.map(([id, at]) => (
      <Sequence key={id} from={Math.round(at * S)}>
        <Audio src={staticFile(`vo/${id}.wav`)} />
      </Sequence>
    ))}
  </>
);

export const NeverSellLooksLong: React.FC = () => (
  <Paper>
    {/* 1. Hook (0-5 s) */}
    <Scene from={0} to={5 * S}>
      <Center>
        <Brackets delay={4}>
          <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 250, letterSpacing: "-0.06em", color: C.cobalt, lineHeight: 0.9 }}>NEVER</div>
        </Brackets>
        <Words delay={18} size={76} parts={[{ t: "sell a client a", style: "muted" }, { t: "pretty" }, { t: "website again.", style: "serif" }]} />
      </Center>
    </Scene>

    {/* 2. Problem (5-17 s) */}
    <Scene from={5 * S} to={17 * S}>
      <Center>
        <Words delay={5 * S + 3} size={66} parts={[{ t: "Owners don't buy", style: "muted" }, { t: "design.", style: "serif" }]} />
        <Words delay={5 * S + 40} size={66} parts={[{ t: "They buy", style: "muted" }, { t: "the phone ringing.", style: "hl" }]} />
        <StatCard delay={5 * S + 80} />
      </Center>
    </Scene>

    {/* 3. Client story (17-29 s) */}
    <Scene from={17 * S} to={29 * S}>
      <Center>
        <Words delay={17 * S + 3} size={60} parts={[{ t: "Imagine you", style: "muted" }, { t: "built them a gorgeous site", style: "bold" }, { t: "last spring.", style: "serif" }]} />
        <div style={{ width: 900, display: "flex", flexDirection: "column", gap: 34, marginTop: 20 }}>
          <Bubble who="The owner" text="“Everyone says the site looks amazing.”" delay={17 * S + 50} />
          <Bubble who="The owner" text="“So why is the phone quiet?”" delay={17 * S + 130} />
          <Bubble who="You" text="“…”" delay={17 * S + 210} right />
        </div>
      </Center>
    </Scene>

    {/* 4. Diagnosis (29-38 s) */}
    <Scene from={29 * S} to={38 * S}>
      <Center>
        <Words delay={29 * S + 3} size={60} parts={[{ t: "You sold them a", style: "muted" }, { t: "design", style: "serif" }]} />
        <Words delay={29 * S + 50} size={60} parts={[{ t: "instead of", style: "muted" }]} />
        <Words delay={29 * S + 75} size={104} parts={[{ t: "more calls.", style: "hl" }]} />
      </Center>
    </Scene>

    {/* 5. Three steps on one mock (38-62 s) */}
    {[
      { n: "01", title: "Call button up top", sub: "one tap, on every screen", from: 38 },
      { n: "02", title: "Proof before the pitch", sub: "reviews and real job photos", from: 46 },
      { n: "03", title: "Count the calls", sub: "send them the number every month", from: 54 },
    ].map((st, i) => (
      <Scene key={st.n} from={st.from * S} to={(st.from + 8) * S}>
        <Center top={250}>
          <StepCard n={st.n} title={st.title} sub={st.sub} delay={st.from * S + 4} />
          <SitePhone focus={i + 1} delay={i === 0 ? st.from * S + 10 : st.from * S - 20} />
        </Center>
      </Scene>
    ))}

    {/* 6. Reframe (62-68 s) */}
    <Scene from={62 * S} to={68 * S}>
      <Center>
        <Words delay={62 * S + 3} size={56} parts={[{ t: "You're no longer selling", style: "muted" }]} />
        <Strike word="a website." delay={62 * S + 30} size={150} />
        <Words delay={62 * S + 70} size={84} parts={[{ t: "You're selling" }, { t: "booked jobs.", style: "hl" }]} />
      </Center>
    </Scene>

    {/* 7. Contrast (68-74 s) */}
    <Scene from={68 * S} to={74 * S}>
      <Center>
        <Versus delay={68 * S + 6} />
      </Center>
    </Scene>

    {/* 8. CTA (74-80 s) */}
    <Scene from={74 * S} to={80 * S + 10}>
      <Center>
        <Words delay={74 * S + 3} size={58} parts={[{ t: "Want my free", style: "muted" }]} />
        <Words delay={74 * S + 14} size={96} parts={[{ t: "homepage checklist?" }]} lh={1} />
        <Words delay={74 * S + 34} size={44} parts={[{ t: "the 9 things that make a site ring", style: "serif" }]} />
        <CommentBox delay={74 * S + 50} />
      </Center>
    </Scene>

    <Chrome dur={LOOKS_LONG_DUR} />
    <Voice />
  </Paper>
);
