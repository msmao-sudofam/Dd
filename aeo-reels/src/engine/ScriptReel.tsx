// Script-driven reel: every beat is timed to its own voice line (dur, seconds), so there is no dead air.
// A reel is one JSON file in src/reels-data/ (see SCHEMA.md); scripts/build-reel.mjs adds the voice and `dur`.
import React from "react";
import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Card, Center, Chrome, Paper, Part, Scene, Typed, Words, fade, useSpring } from "../lib/kit";
import { C, FPS, mono, sans, serif } from "../lib/theme";

type Msg = { who: string; text: string; right?: boolean };
export type Beat = { vo: string } & (
  | { k: "hook"; big: string; line: Part[] }
  | { k: "words"; lines: { parts: Part[]; size?: number }[] }
  | { k: "quote"; who: string; text: string; sub?: Part[] }
  | { k: "chat"; intro?: Part[]; msgs: Msg[] }
  | { k: "stat"; title: string; rows: { label: string; value: string; bad?: boolean }[] }
  | { k: "step"; n: string; title: string; sub: string; focus: number }
  | { k: "list"; title: Part[]; items: string[]; numbered?: boolean }
  | { k: "strike"; pre: string; struck: string; post: Part[] }
  | { k: "versus"; top?: string; a: { label: string; sub: string }; b: { label: string; sub: string } }
  | { k: "price"; tiers: { name: string; price: string; items: string[]; pick?: boolean }[] }
  | { k: "dm"; app?: string; from: string; lines: string[] }
  | { k: "bignum"; value: string; label: Part[] }
  | { k: "cta"; pre: string; big: string; sub: string; keyword: string }
);
export type ReelScript = {
  id: string; title: string; tag?: string; counter?: string; keyword: string; caption?: string;
  phone?: { name: string; rows: string[]; button: string };
  beats: Beat[]; dur?: number[];
};

const PAD = 0.35; // seconds of breath after each line
export const beatFrames = (s: ReelScript) => (s.dur ?? s.beats.map(() => 3)).map((d) => Math.max(Math.round((d + PAD) * FPS), Math.round(1.8 * FPS)));
export const reelFrames = (s: ReelScript) => beatFrames(s).reduce((a, b) => a + b, 0) + 12;

/** n elements spread across the first 80% of the beat, so text lands while the line is spoken. */
const at = (start: number, len: number, i: number, n: number) => start + 3 + Math.round(((len * 0.8) / Math.max(n, 1)) * i);

const Brackets: React.FC<{ children: React.ReactNode; delay: number }> = ({ children, delay }) => {
  const o = fade(useCurrentFrame(), delay, delay + 10);
  const pos = [{ left: -34, top: -18 }, { right: -34, top: -18 }, { right: -34, bottom: -8 }, { left: -34, bottom: -8 }];
  const bw = ["6px 0 0 6px", "6px 6px 0 0", "0 6px 6px 0", "0 0 6px 6px"];
  return (
    <div style={{ position: "relative" }}>
      {pos.map((p, i) => <div key={i} style={{ position: "absolute", width: 46, height: 46, border: `6px solid ${C.ink}`, borderWidth: bw[i], opacity: o, ...p }} />)}
      {children}
    </div>
  );
};

const Bubble: React.FC<Msg & { delay: number }> = ({ text, delay, who, right }) => {
  const s = useSpring(delay, 14);
  return (
    <div style={{ alignSelf: right ? "flex-end" : "flex-start", transform: `translateY(${(1 - s) * 60}px)`, opacity: s, maxWidth: 800 }}>
      <div style={{ fontFamily: mono, fontSize: 26, color: C.muted, margin: "0 18px 10px", textAlign: right ? "right" : "left" }}>{who}</div>
      <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 46, lineHeight: 1.25, padding: "26px 34px", background: right ? C.ink : C.card, color: right ? "#fff" : C.ink, borderRadius: right ? "34px 34px 8px 34px" : "34px 34px 34px 8px", border: right ? "none" : `1.5px solid ${C.line}` }}>{text}</div>
    </div>
  );
};

const Phone: React.FC<{ p: NonNullable<ReelScript["phone"]>; focus: number; delay: number }> = ({ p, focus, delay }) => {
  const s = useSpring(delay, 16);
  return (
    <div style={{ width: 520, padding: 22, borderRadius: 64, background: C.ink, transform: `translateY(${(1 - s) * 120 + 60}px) scale(1.25)`, transformOrigin: "top center", opacity: s }}>
      <div style={{ borderRadius: 46, background: C.card, padding: 28, display: "flex", flexDirection: "column", gap: 18 }}>
        <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 34, color: C.ink }}>⌂ {p.name}</div>
        {p.rows.map((r, i) => (
          <div key={i} style={{ minHeight: 100, borderRadius: 18, background: C.paperDeep, display: "flex", alignItems: "center", padding: "0 24px", fontFamily: sans, fontWeight: 600, fontSize: 26, color: C.inkSoft, outline: focus === i + 1 ? `5px solid ${C.cobalt}` : "none", outlineOffset: 6, opacity: focus === 0 || focus === i + 1 ? 1 : 0.45 }}>{r}</div>
        ))}
        <div style={{ height: 76, borderRadius: 38, background: C.cobalt, color: "#fff", display: "grid", placeItems: "center", fontFamily: sans, fontWeight: 700, fontSize: 30 }}>{p.button}</div>
      </div>
    </div>
  );
};

const Rise: React.FC<{ delay: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ delay, children, style }) => {
  const s = useSpring(delay, 15);
  return <div style={{ opacity: s, transform: `translateY(${(1 - s) * 50}px)`, ...style }}>{children}</div>;
};

const BeatView: React.FC<{ b: Beat; s: ReelScript; f0: number; len: number }> = ({ b, s, f0, len }) => {
  const frame = useCurrentFrame();
  switch (b.k) {
    case "hook":
      return (
        <Center>
          <Brackets delay={f0 + 2}>
            <div style={{ fontFamily: sans, fontWeight: 800, fontSize: b.big.length > 6 ? 190 : 250, letterSpacing: "-0.06em", color: C.cobalt, lineHeight: 0.9, textAlign: "center" }}>{b.big}</div>
          </Brackets>
          <Words delay={f0 + 12} size={76} parts={b.line} />
        </Center>
      );
    case "words":
      return <Center>{b.lines.map((l, i) => <Words key={i} delay={at(f0, len, i, b.lines.length)} size={l.size ?? 70} parts={l.parts} />)}</Center>;
    case "quote":
      return (
        <Center>
          <Rise delay={f0 + 3}><div style={{ fontFamily: mono, fontSize: 30, color: C.muted, textAlign: "center", marginBottom: 18 }}>{b.who}</div></Rise>
          <Rise delay={f0 + 8}>
            <Card style={{ width: 900, padding: "48px 52px", fontFamily: serif, fontStyle: "italic", fontSize: 78, lineHeight: 1.12, color: C.ink, textAlign: "center" }}>“{b.text.replace(/^["“”]+|["“”]+$/g, "")}”</Card>
          </Rise>
          {b.sub && <Words delay={at(f0, len, 1, 2)} size={54} parts={b.sub} />}
        </Center>
      );
    case "chat":
      return (
        <Center>
          {b.intro && <Words delay={f0 + 3} size={58} parts={b.intro} />}
          <div style={{ width: 900, display: "flex", flexDirection: "column", gap: 30, marginTop: 10 }}>
            {b.msgs.map((m, i) => <Bubble key={i} {...m} delay={at(f0, len, i + (b.intro ? 1 : 0), b.msgs.length + (b.intro ? 1 : 0))} />)}
          </div>
        </Center>
      );
    case "stat":
      return (
        <Center>
          <Rise delay={f0 + 3}>
            <Card style={{ width: 880, padding: "30px 44px 16px" }}>
              <div style={{ fontFamily: mono, fontSize: 28, color: C.muted, marginBottom: 10 }}>{b.title}</div>
              {b.rows.map((r, i) => (
                <Rise key={i} delay={at(f0, len, i, b.rows.length)} style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", padding: "18px 0", borderTop: `1.5px solid ${C.line}` }}>
                  <span style={{ fontFamily: sans, fontSize: 40, color: C.inkSoft }}>{r.label}</span>
                  <span style={{ fontFamily: mono, fontWeight: 700, fontSize: 60, color: r.bad ? C.red : C.ink }}>{r.value}</span>
                </Rise>
              ))}
            </Card>
          </Rise>
        </Center>
      );
    case "step":
      return (
        <Center top={250}>
          <Rise delay={f0 + 2}>
            <Card style={{ width: 900, padding: "30px 36px", display: "flex", gap: 28, alignItems: "center" }}>
              <div style={{ width: 92, height: 92, flex: "none", borderRadius: 92, background: C.ink, color: C.citrus, display: "grid", placeItems: "center", fontFamily: mono, fontWeight: 700, fontSize: 38 }}>{b.n}</div>
              <div>
                <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 52, letterSpacing: "-0.03em", color: C.ink }}>{b.title}</div>
                <div style={{ fontFamily: serif, fontStyle: "italic", fontSize: 40, color: C.muted }}>{b.sub}</div>
              </div>
            </Card>
          </Rise>
          {s.phone && <Phone p={s.phone} focus={b.focus} delay={f0 + 8} />}
        </Center>
      );
    case "list":
      return (
        <Center>
          <Words delay={f0 + 3} size={66} parts={b.title} />
          <div style={{ width: 900, display: "flex", flexDirection: "column", gap: 22 }}>
            {b.items.map((it, i) => (
              <Rise key={i} delay={at(f0, len, i + 1, b.items.length + 1)}>
                <Card style={{ padding: "26px 34px", display: "flex", gap: 24, alignItems: "center" }}>
                  <div style={{ width: 64, height: 64, flex: "none", borderRadius: 64, background: b.numbered ? C.ink : C.citrus, color: b.numbered ? C.citrus : C.ink, display: "grid", placeItems: "center", fontFamily: mono, fontWeight: 700, fontSize: 30 }}>{b.numbered ? String(i + 1).padStart(2, "0") : "✓"}</div>
                  <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 44, color: C.ink, lineHeight: 1.15 }}>{it}</div>
                </Card>
              </Rise>
            ))}
          </div>
        </Center>
      );
    case "strike": {
      const d = at(f0, len, 1, 3);
      const w = interpolate(frame, [d, d + 12], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      return (
        <Center>
          <Words delay={f0 + 3} size={56} parts={[{ t: b.pre, style: "muted" }]} />
          <Rise delay={f0 + 10}>
            <span style={{ position: "relative", fontFamily: serif, fontStyle: "italic", fontSize: 140, color: C.muted }}>
              {b.struck}
              <span style={{ position: "absolute", left: -8, top: "54%", height: 8, width: `calc(${w}% + 16px)`, background: C.red, borderRadius: 4 }} />
            </span>
          </Rise>
          <Words delay={at(f0, len, 2, 3)} size={84} parts={b.post} />
        </Center>
      );
    }
    case "versus": {
      const row = (x: { label: string; sub: string }, i: number) => (
        <Rise key={i} delay={at(f0, len, i, 2)} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
          <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 62, padding: "14px 42px", borderRadius: 999, background: i ? C.ink : C.card, color: i ? "#fff" : C.ink, border: i ? "none" : `2px solid ${C.line}`, textAlign: "center" }}>{x.label}</div>
          <div style={{ fontFamily: serif, fontStyle: "italic", fontSize: 54, color: i ? C.ink : C.muted, background: i ? C.citrus : "none", padding: "0 12px", borderRadius: 8, textAlign: "center" }}>{x.sub}</div>
        </Rise>
      );
      return (
        <Center>
          {b.top && <Words delay={f0 + 2} size={52} parts={[{ t: b.top, style: "muted" }]} />}
          <div style={{ display: "flex", flexDirection: "column", gap: 80 }}>{[b.a, b.b].map(row)}</div>
        </Center>
      );
    }
    case "price":
      return (
        <Center>
          <div style={{ display: "flex", flexDirection: "column", gap: 24, width: 900 }}>
            {b.tiers.map((t, i) => (
              <Rise key={i} delay={at(f0, len, i, b.tiers.length)}>
                <Card style={{ padding: "28px 36px", border: t.pick ? `4px solid ${C.cobalt}` : undefined }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                    <span style={{ fontFamily: sans, fontWeight: 800, fontSize: 48, color: C.ink }}>{t.name}</span>
                    <span style={{ fontFamily: mono, fontWeight: 700, fontSize: 52, color: t.pick ? C.cobalt : C.ink }}>{t.price}</span>
                  </div>
                  <div style={{ fontFamily: serif, fontStyle: "italic", fontSize: 36, color: C.muted, marginTop: 6 }}>{t.items.join(" · ")}</div>
                </Card>
              </Rise>
            ))}
          </div>
        </Center>
      );
    case "dm":
      return (
        <Center>
          <Rise delay={f0 + 2}>
            <Card style={{ width: 900, padding: 0, overflow: "hidden" }}>
              <div style={{ padding: "22px 34px", borderBottom: `1.5px solid ${C.line}`, fontFamily: mono, fontSize: 28, color: C.muted }}>{b.app ?? "DM"} · to {b.from}</div>
              <div style={{ padding: "30px 34px", display: "flex", flexDirection: "column", gap: 22 }}>
                {b.lines.map((l, i) => (
                  <Rise key={i} delay={at(f0, len, i, b.lines.length)}>
                    <div style={{ fontFamily: sans, fontWeight: 500, fontSize: 42, lineHeight: 1.3, color: C.ink }}>{l}</div>
                  </Rise>
                ))}
              </div>
            </Card>
          </Rise>
        </Center>
      );
    case "bignum":
      return (
        <Center>
          <Brackets delay={f0 + 2}>
            <div style={{ fontFamily: sans, fontWeight: 800, fontSize: b.value.length > 4 ? 200 : 280, letterSpacing: "-0.06em", color: C.cobalt, lineHeight: 0.9 }}>{b.value}</div>
          </Brackets>
          <Words delay={f0 + 14} size={66} parts={b.label} />
        </Center>
      );
    case "cta": {
      const cs = useSpring(f0 + 30);
      return (
        <Center>
          <Words delay={f0 + 3} size={58} parts={[{ t: b.pre, style: "muted" }]} />
          <Words delay={f0 + 12} size={92} parts={[{ t: b.big }]} lh={1} />
          <Words delay={f0 + 22} size={44} parts={[{ t: b.sub, style: "serif" }]} />
          <div style={{ width: 860, transform: `scale(${0.9 + cs * 0.1})`, opacity: cs, background: C.card, borderRadius: 999, border: `2px solid ${C.line}`, padding: "28px 44px", display: "flex", alignItems: "center", gap: 20 }}>
            <div style={{ fontFamily: sans, fontSize: 40, color: C.muted }}>comment</div>
            <Typed text={`**${b.keyword}**`} start={f0 + 40} size={44} cps={6} />
          </div>
        </Center>
      );
    }
  }
};

export const ScriptReel: React.FC<{ script: ReelScript }> = ({ script }) => {
  const fr = beatFrames(script);
  const starts = fr.map((_, i) => fr.slice(0, i).reduce((a, b) => a + b, 0));
  const total = reelFrames(script);
  return (
    <Paper>
      {script.beats.map((b, i) => (
        <Scene key={i} from={starts[i]} to={starts[i] + fr[i] - 6}>
          <BeatView b={b} s={script} f0={starts[i]} len={fr[i]} />
        </Scene>
      ))}
      {script.dur && script.beats.map((_, i) => (
        <Sequence key={`a${i}`} from={starts[i] + 2}>
          <Audio src={staticFile(`reels/${script.id}/vo/${String(i + 1).padStart(2, "0")}.wav`)} />
        </Sequence>
      ))}
      {/* Quiet sound design: a swipe on each cut, a pop per chat bubble / list item, typing on the CTA, a low hit on hooks. */}
      {script.beats.map((b, i) => (
        <React.Fragment key={`s${i}`}>
          {i > 0 && <Sequence from={Math.max(0, starts[i] - 4)} durationInFrames={30}><Audio src={staticFile("sfx/swipe.wav")} volume={0.18} /></Sequence>}
          {(b.k === "hook" || b.k === "bignum") && <Sequence from={starts[i] + 2} durationInFrames={60}><Audio src={staticFile("sfx/low_hit.wav")} volume={0.3} /></Sequence>}
          {(b.k === "chat" || b.k === "list" || b.k === "dm") &&
            (b.k === "chat" ? b.msgs : b.k === "list" ? b.items : b.lines).map((_, j, arr) => {
              const n = arr.length + (b.k === "chat" && b.intro ? 1 : 0) + (b.k === "list" ? 1 : 0);
              const idx = j + (b.k === "chat" && b.intro ? 1 : 0) + (b.k === "list" ? 1 : 0);
              return <Sequence key={j} from={at(starts[i], fr[i], idx, n)} durationInFrames={20}><Audio src={staticFile(b.k === "list" ? "sfx/click.wav" : "sfx/notify.wav")} volume={0.16} /></Sequence>;
            })}
          {b.k === "cta" && <Sequence from={starts[i] + 40} durationInFrames={36}><Audio src={staticFile("sfx/typing.wav")} volume={0.14} /></Sequence>}
        </React.Fragment>
      ))}
      <Chrome dur={total} tag={script.tag} counter={script.counter} />
    </Paper>
  );
};
