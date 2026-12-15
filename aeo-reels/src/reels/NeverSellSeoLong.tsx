// Long version (~80 s) built on the beat map of his top reel (58K views):
// NEVER hook -> problem -> client story -> diagnosis -> 3 numbered steps on one mock
// -> reframe -> A vs B contrast -> comment-keyword CTA. Silent by design; every line
// stays on screen long enough to read without a voiceover.
import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { AnswerCard, Card, Center, Chrome, DrawX, Paper, Scene, Typed, Words, fade, useSpring } from "../lib/kit";
import { C, mono, sans, serif } from "../lib/theme";

const S = 30; // frames per second, for readable timings below
export const NEVER_LONG_DUR = 80 * S;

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
        {box(1, 120, "“How much is a roof in Tampa?”")}
        {box(2, 110, "★★★★★  212 reviews · replies")}
        {box(3, 130, "Before / after: named by AI")}
        <div style={{ height: 76, borderRadius: 38, background: C.cobalt, color: "#fff", display: "grid", placeItems: "center", fontFamily: sans, fontWeight: 700, fontSize: 30 }}>Get a quote</div>
      </div>
    </div>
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
      {row(a, "SEO", "rankings", false)}
      {row(b, "AEO", "being named", true)}
    </div>
  );
};

const CommentBox: React.FC<{ delay: number }> = ({ delay }) => {
  const s = useSpring(delay);
  return (
    <div style={{ width: 860, transform: `scale(${0.9 + s * 0.1})`, opacity: s, background: C.card, borderRadius: 999, border: `2px solid ${C.line}`, padding: "28px 44px", display: "flex", alignItems: "center", gap: 20 }}>
      <div style={{ fontFamily: sans, fontSize: 40, color: C.muted }}>comment</div>
      <Typed text={"**AEO**"} start={delay + 12} size={44} cps={6} />
    </div>
  );
};

export const NeverSellSeoLong: React.FC = () => (
  <Paper>
    {/* 1. Hook (0-5 s) */}
    <Scene from={0} to={5 * S}>
      <Center>
        <Brackets delay={4}>
          <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 250, letterSpacing: "-0.06em", color: C.cobalt, lineHeight: 0.9 }}>NEVER</div>
        </Brackets>
        <Words delay={18} size={76} parts={[{ t: "sell a client", style: "muted" }, { t: "SEO" }, { t: "again.", style: "serif" }]} />
      </Center>
    </Scene>

    {/* 2. Problem (5-17 s) */}
    <Scene from={5 * S} to={17 * S}>
      <Center>
        <Words delay={5 * S + 3} size={66} parts={[{ t: "Their customers", style: "muted" }, { t: "stopped" }, { t: "scrolling links.", style: "serif" }]} />
        <Words delay={5 * S + 40} size={66} parts={[{ t: "They", style: "muted" }, { t: "ask AI", style: "hl" }, { t: "who to call:", style: "serif" }]} />
        <AnswerCard
          delay={5 * S + 70}
          q="Best roofer near me in Tampa?"
          a="I'd start with **Summit Roofing.** Strong reviews, clear pricing, and they answer storm-damage questions on their site."
        />
      </Center>
    </Scene>

    {/* 3. Client story (17-29 s) */}
    <Scene from={17 * S} to={29 * S}>
      <Center>
        <Words delay={17 * S + 3} size={60} parts={[{ t: "Imagine you", style: "muted" }, { t: "sold them SEO", style: "bold" }, { t: "last year.", style: "serif" }]} />
        <div style={{ width: 900, display: "flex", flexDirection: "column", gap: 34, marginTop: 20 }}>
          <Bubble who="The owner" text="“We're on page one now.”" delay={17 * S + 50} />
          <Bubble who="The owner" text="“So why is the phone quiet?”" delay={17 * S + 130} />
          <Bubble who="You" text="“…”" delay={17 * S + 210} right />
        </div>
      </Center>
    </Scene>

    {/* 4. Diagnosis (29-38 s) */}
    <Scene from={29 * S} to={38 * S}>
      <Center>
        <Words delay={29 * S + 3} size={60} parts={[{ t: "You sold them a", style: "muted" }, { t: "ranking", style: "serif" }]} />
        <Words delay={29 * S + 50} size={60} parts={[{ t: "instead of", style: "muted" }]} />
        <Words delay={29 * S + 75} size={104} parts={[{ t: "the answer.", style: "hl" }]} />
      </Center>
    </Scene>

    {/* 5. Three steps on one mock (38-62 s) */}
    {[
      { n: "01", title: "Ask AI their questions", sub: "the 20 their customers ask", from: 38 },
      { n: "02", title: "Fix what AI quotes", sub: "FAQ, reviews, Google profile", from: 46 },
      { n: "03", title: "Re-test in 30 days", sub: "send the before / after", from: 54 },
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
        <Strike word="SEO." delay={62 * S + 30} size={150} />
        <Words delay={62 * S + 70} size={84} parts={[{ t: "You're selling" }, { t: "being named.", style: "hl" }]} />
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
        <Words delay={74 * S + 3} size={58} parts={[{ t: "Want the free", style: "muted" }]} />
        <Words delay={74 * S + 14} size={96} parts={[{ t: "AI visibility test?" }]} lh={1} />
        <Words delay={74 * S + 34} size={44} parts={[{ t: "see who AI names in your client's town", style: "serif" }]} />
        <CommentBox delay={74 * S + 50} />
      </Center>
    </Scene>

    <Chrome dur={NEVER_LONG_DUR} />
  </Paper>
);
