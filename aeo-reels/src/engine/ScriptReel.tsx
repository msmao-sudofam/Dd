// Script-driven reel: every beat is timed to its own voice line (dur, seconds), so there is no dead air.
// A reel is one JSON file in src/reels-data/ (see SCHEMA.md); scripts/build-reel.mjs adds the voice and `dur`.
import React from "react";
import { Audio, Sequence, interpolate, interpolateColors, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Card, Center, Chrome, Paper, Part, Scene, Typed, Words, fade, useSpring } from "../lib/kit";
import { C, FPS, mono, sans, serif, shadow } from "../lib/theme";
import { Prop, PropView, Site, SiteData } from "./props";

type Msg = { who: string; text: string; right?: boolean };
export type Beat = { vo: string; prop?: Prop; note?: string } & (
  | { k: "hook"; big: string; line: Part[] }
  | { k: "words"; lines: { parts: Part[]; size?: number }[] }
  | { k: "quote"; who: string; text: string; sub?: Part[] }
  | { k: "chat"; intro?: Part[]; msgs: Msg[] }
  | { k: "stat"; title: string; rows: { label: string; value: string; bad?: boolean }[] }
  | { k: "step"; n: string; title: string; sub: string; focus: number }
  | { k: "list"; title: Part[]; items: string[]; numbered?: boolean; bad?: boolean }
  | { k: "strike"; pre: string; struck: string; post: Part[] }
  | { k: "versus"; top?: string; a: { label: string; sub: string }; b: { label: string; sub: string }; win?: "a" }
  | { k: "price"; tiers: { name: string; price: string; items: string[]; pick?: boolean }[] }
  | { k: "dm"; app?: string; from: string; lines: string[] }
  | { k: "bignum"; value: string; label: Part[] }
  | { k: "cta"; pre: string; big: string; sub: string; keyword: string; bio?: boolean }
);
export type ReelScript = {
  id: string; title: string; tag?: string; counter?: string; keyword: string; caption?: string;
  phone?: { name: string; rows: string[]; button: string };
  beats: Beat[]; dur?: number[]; silent?: boolean; // silent: text and sound effects only
};

const PAD = 0.35; // seconds of breath after each line
export const beatFrames = (s: ReelScript) => (s.dur ?? s.beats.map(() => 3)).map((d) => Math.max(Math.round((d + PAD) * FPS), Math.round(1.8 * FPS)));
export const reelFrames = (s: ReelScript) => beatFrames(s).reduce((a, b) => a + b, 0) + 12;

/** n elements spread across the first 80% of the beat, so text lands while the line is spoken. */
const at = (start: number, len: number, i: number, n: number) => start + 3 + Math.round(((len * 0.8) / Math.max(n, 1)) * i);

const Brackets: React.FC<{ children: React.ReactNode; delay: number }> = ({ children, delay }) => {
  const o = fade(useCurrentFrame(), delay, delay + 10);
  const pos = [{ left: -30, top: -14 }, { right: -30, top: -14 }, { right: -30, bottom: -4 }, { left: -30, bottom: -4 }];
  const bw = ["4px 0 0 4px", "4px 4px 0 0", "0 4px 4px 0", "0 0 4px 4px"];
  return (
    <div style={{ position: "relative" }}>
      {pos.map((p, i) => <div key={i} style={{ position: "absolute", width: 40, height: 40, border: `4px solid ${C.ink}`, borderWidth: bw[i], opacity: o, ...p }} />)}
      {children}
    </div>
  );
};

const Bubble: React.FC<Msg & { delay: number }> = ({ text, delay, who, right }) => {
  const s = useSpring(delay, 14);
  return (
    <div style={{ alignSelf: right ? "flex-end" : "flex-start", transform: `translateY(${(1 - s) * 60}px)`, opacity: s, maxWidth: 800 }}>
      <div style={{ display: "flex", justifyContent: right ? "flex-end" : "flex-start", margin: "0 8px 12px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, background: C.card, borderRadius: 999, padding: "8px 22px 8px 8px", boxShadow: shadow, fontFamily: sans, fontWeight: 700, fontSize: 28, color: C.ink }}>
          <div style={{ width: 40, height: 40, borderRadius: 40, background: right ? C.cobalt : C.ink }} />{who}
        </div>
      </div>
      <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 46, lineHeight: 1.25, padding: "26px 34px", background: right ? C.ink : C.card, color: right ? "#fff" : C.ink, borderRadius: right ? "34px 34px 8px 34px" : "34px 34px 34px 8px", border: right ? "none" : `1.5px solid ${C.line}` }}>{text}</div>
    </div>
  );
};

const DEFAULT_SITE: SiteData = { name: "Your Client Roofing", rows: ["Tap to call · answers 24/7", "★★★★★  212 reviews", "Free roof check"], button: "Get a quote" };

/** Frames between words so a line lands in step with the voice, not all at once. */
const wst = (len: number, words: number) => Math.max(3, Math.min(9, Math.round((len * 0.55) / Math.max(words, 1))));
const wc = (parts: Part[]) => parts.reduce((n, p) => n + (p.style === "pill" || p.style === "box" ? 1 : p.t.split(" ").length), 0);

const Rise: React.FC<{ delay: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ delay, children, style }) => {
  const s = useSpring(delay, 15);
  return <div style={{ opacity: s, transform: `translateY(${(1 - s) * 50}px)`, ...style }}>{children}</div>;
};

/** pd/plen: when the prop moves in and the beat's real length. light: turn a quote's words to ink as they are read. */
const BeatView: React.FC<{ b: Beat; s: ReelScript; f0: number; len: number; pd?: number; plen?: number; light?: boolean }> = ({ b, s, f0, len, pd = f0 + Math.round(len * 0.35), plen = len, light }) => {
  const frame = useCurrentFrame();
  switch (b.k) {
    case "hook":
      return (
        <Center>
          <Brackets delay={f0 + 2}>
            <div style={{ fontFamily: sans, fontWeight: 800, fontSize: b.big.length > 6 ? 190 : 250, letterSpacing: "-0.06em", color: C.cobalt, lineHeight: 0.9, textAlign: "center" }}>{b.big}</div>
          </Brackets>
          <Words delay={f0 + 12} size={76} parts={b.line} />
          {b.prop && <PropView prop={b.prop} d={pd} len={plen} site={s.phone ?? DEFAULT_SITE} />}
        </Center>
      );
    case "words":
      return <Center>{b.lines.map((l, i) => <Words key={i} delay={at(f0, len * (b.prop ? 0.6 : 1), i, b.lines.length)} stagger={wst(len / b.lines.length, wc(l.parts))} size={l.size ?? 70} parts={l.parts} />)}{b.prop && <PropView prop={b.prop} d={pd} len={plen} site={s.phone ?? DEFAULT_SITE} />}</Center>;
    case "quote":
      return (
        <Center>
          <Rise delay={f0 + 3}><div style={{ fontFamily: mono, fontSize: 30, color: C.muted, textAlign: "center", marginBottom: 18 }}>{b.who}</div></Rise>
          <Rise delay={f0 + 8}>
            <Card style={{ width: 900, padding: "48px 52px", fontFamily: serif, fontStyle: "italic", fontSize: 78, lineHeight: 1.12, color: C.ink, textAlign: "center" }}>“{b.text.replace(/^["“”]+|["“”]+$/g, "").split(" ").map((w, i, ws) => {
              const d = f0 + 6 + ((len * 0.7) / ws.length) * i;
              return <span key={i} style={light ? { color: interpolateColors(frame, [d, d + 5], [C.muted, C.ink]) } : undefined}>{w}{i < ws.length - 1 ? " " : ""}</span>;
            })}”</Card>
          </Rise>
          {b.sub && <Words delay={at(f0, len, 1, 2)} size={54} parts={b.sub} />}
          {b.prop && <PropView prop={b.prop} d={pd} len={plen} site={s.phone ?? DEFAULT_SITE} />}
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
            <Card style={{ width: (s as any).wide ? 1160 : 880, padding: "30px 44px 16px" }}>
              <div style={{ fontFamily: mono, fontSize: 28, color: C.muted, marginBottom: 10 }}>{b.title}</div>
              {b.rows.map((r, i) => (
                <Rise key={i} delay={at(f0, len, i, b.rows.length)} style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 32, padding: "18px 0", borderTop: `1.5px solid ${C.line}` }}>
                  <span style={{ fontFamily: sans, fontSize: 40, color: C.inkSoft, flex: (s as any).wide ? "none" : undefined }}>{r.label}</span>
                  <span style={{ fontFamily: mono, fontWeight: 700, fontSize: (s as any).wide ? Math.min(60, 1560 / (r.value.length + r.label.length * 0.55 + 2)) : 60, textAlign: (s as any).wide ? "right" : undefined, color: r.bad ? C.red : C.ink }}>{r.value}</span>
                </Rise>
              ))}
            </Card>
          </Rise>
        </Center>
      );
    case "step":
      return (
        <Center>
          <Site site={s.phone ?? DEFAULT_SITE} d={f0 + 2} focus={b.focus} label={{ n: b.n, title: b.title, sub: b.sub }} />
        </Center>
      );
    case "list":
      return (
        <Center>
          <Words delay={f0 + 3} size={66} parts={b.title} />
          <div style={(s as any).wide && b.items.length > 4 ? { width: 1640, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22 } : { width: 900, display: "flex", flexDirection: "column", gap: 22 }}>
            {b.items.map((it, i) => (
              <Rise key={i} delay={at(f0, len, i + 1, b.items.length + 1)}>
                <Card style={{ padding: "26px 34px", display: "flex", gap: 24, alignItems: "center" }}>
                  <div style={{ width: 64, height: 64, flex: "none", borderRadius: 64, background: b.bad ? C.red : b.numbered ? C.ink : C.citrus, color: b.bad ? "#fff" : b.numbered ? C.citrus : C.ink, display: "grid", placeItems: "center", fontFamily: mono, fontWeight: 700, fontSize: 30 }}>{b.numbered ? String(i + 1).padStart(2, "0") : b.bad ? "✕" : "✓"}</div>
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
            <span style={{ position: "relative", fontFamily: serif, fontStyle: "italic", fontSize: (s as any).wide ? Math.min(140, 4500 / b.struck.length) : 140, whiteSpace: (s as any).wide ? "nowrap" : undefined, color: C.muted }}>
              {b.struck}
              <span style={{ position: "absolute", left: -8, top: "54%", height: 8, width: `calc(${w}% + 16px)`, background: C.red, borderRadius: 4 }} />
            </span>
          </Rise>
          <Words delay={at(f0, len, 2, 3)} size={84} parts={b.post} />
          {b.prop && <PropView prop={b.prop} d={pd} len={plen} site={s.phone ?? DEFAULT_SITE} />}
        </Center>
      );
    }
    case "versus": {
      const row = (x: { label: string; sub: string }, i: number) => { const on = i === (b.win === "a" ? 0 : 1); return (
        <Rise key={i} delay={at(f0, len, i, 2)} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
          <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 62, padding: "14px 42px", borderRadius: 999, background: on ? C.ink : C.card, color: on ? "#fff" : C.ink, border: on ? "none" : `2px solid ${C.line}`, textAlign: "center" }}>{x.label}</div>
          <div style={{ fontFamily: serif, fontStyle: "italic", fontSize: 54, color: on ? C.ink : C.muted, background: on ? C.citrus : "none", padding: "0 12px", borderRadius: 8, textAlign: "center" }}>{x.sub}</div>
        </Rise>
      ); };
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
          {b.prop && <PropView prop={b.prop} d={pd} len={plen} site={s.phone ?? DEFAULT_SITE} />}
        </Center>
      );
    case "cta": {
      const cs = useSpring(f0 + 6);
      const typed = b.bio ? "playbook" : b.keyword;
      const sendAt = f0 + 12 + Math.ceil((typed.length / 16) * FPS) + 8;
      const sent = frame >= sendAt;
      return (
        <Center>
          <Words delay={f0 + 3} size={58} parts={[{ t: b.pre, style: "muted" }]} />
          <Words delay={f0 + 6} size={92} parts={[{ t: b.big }]} lh={1} />
          <Words delay={f0 + 12} size={44} parts={[{ t: b.sub, style: "serif" }]} />
          <div style={{ width: 880, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 20, transform: `translateY(${(1 - cs) * 60}px)`, opacity: cs, filter: `blur(${Math.max(0, 1 - cs) * 8}px)` }}>
            <div style={{ width: "100%", boxSizing: "border-box", background: C.card, borderRadius: 999, boxShadow: shadow, padding: "28px 44px", display: "flex", alignItems: "center", gap: 18 }}>
              <div style={{ fontFamily: sans, fontSize: 40, color: C.muted }}>{b.bio ? "link in bio:" : "comment"}</div>
              <Typed text={`**${typed}**`} start={f0 + 12} size={44} cps={16} />
            </div>
            <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 32, padding: "14px 36px", borderRadius: 999, background: sent ? C.ink : C.paperDeep, color: sent ? "#fff" : C.muted, transform: `scale(${1 + Math.max(0, 1 - Math.abs(frame - sendAt) / 6) * 0.08})` }}>{b.bio ? "Open" : "Send"}</div>
          </div>
        </Center>
      );
    }
  }
};

/** Consecutive step beats on one phone: the label card and highlight change, the phone holds. */
const StepRun: React.FC<{ s: ReelScript; first: number; starts: number[] }> = ({ s, first, starts }) => {
  const frame = useCurrentFrame();
  let cur = first;
  while (s.beats[cur + 1]?.k === "step" && starts[cur + 1] <= frame) cur++;
  const b = s.beats[cur] as Extract<Beat, { k: "step" }>;
  return (
    <Center>
      <Site key={cur} site={s.phone ?? DEFAULT_SITE} d={starts[first] + 2} fd={starts[cur]} focus={b.focus} label={{ n: b.n, title: b.title, sub: b.sub }} />
    </Center>
  );
};

/** Footer note: the newest beat note so far, else the reel's title up to any colon. */
const noteAt = (s: ReelScript, starts: number[], frame: number) => {
  let i = starts.filter((x) => x <= frame).length - 1;
  for (; i >= 0; i--) if (s.beats[i].note) return s.beats[i].note;
  return s.title.split(":")[0];
};
export const ScriptReel: React.FC<{ script: ReelScript }> = ({ script }) => {
  const fr = beatFrames(script);
  const starts = fr.map((_, i) => fr.slice(0, i).reduce((a, b) => a + b, 0));
  const total = reelFrames(script);
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const tall = height > width; // the 16:9 lessons keep their own timing
  // A run of step beats shares one screen, so the phone stays put and only the highlight moves.
  const runEnd = (i: number) => {
    let j = i;
    if (script.beats[i].k === "step") while (script.beats[j + 1]?.k === "step") j++;
    return starts[j] + fr[j];
  };
  return (
    <Paper>
      {script.beats.map((b, i) => (
        b.k === "step" && script.beats[i - 1]?.k === "step" ? null : (
          // Tall: beat 1 has already landed at frame 0 (feeds and loops start there), later beats overlap the cut, the last one never fades.
          <Scene key={i} from={!tall ? starts[i] : i ? starts[i] - 4 : -10} to={tall && i === script.beats.length - 1 ? total + 10 : runEnd(i) - 6} fadeOut={tall ? 5 : 10}>
            {b.k === "step" ? <StepRun s={script} first={i} starts={starts} />
              : tall && i === 0 ? <BeatView b={b} s={script} f0={-75} len={60} pd={12} plen={fr[0]} />
              : <BeatView b={b} s={script} f0={starts[i] - (tall ? 4 : 0)} len={fr[i]} light={tall} />}
          </Scene>
        )
      ))}
      {script.dur && !script.silent && script.beats.map((_, i) => (
        <Sequence key={`a${i}`} from={starts[i] + 2}>
          <Audio src={staticFile(`reels/${script.id}/vo/${String(i + 1).padStart(2, "0")}.wav`)} />
        </Sequence>
      ))}
      {/* Quiet sound design: a swipe on each cut, a pop per chat bubble / list item, typing on the CTA, a low hit on hooks. */}
      {script.beats.map((b, i) => (
        <React.Fragment key={`s${i}`}>
          {i > 0 && <Sequence from={Math.max(0, starts[i] - 4)} durationInFrames={30}><Audio src={staticFile("sfx/swipe.wav")} volume={0.18} /></Sequence>}
          {(b.k === "hook" || b.k === "bignum") && <Sequence from={starts[i] + 2} durationInFrames={60}><Audio src={staticFile("sfx/low_hit.wav")} volume={0.3} /></Sequence>}
          {!(tall && i === 0) && (b.k === "chat" || b.k === "list" || b.k === "dm") &&
            (b.k === "chat" ? b.msgs : b.k === "list" ? b.items : b.lines).map((_, j, arr) => {
              const n = arr.length + (b.k === "chat" && b.intro ? 1 : 0) + (b.k === "list" ? 1 : 0);
              const idx = j + (b.k === "chat" && b.intro ? 1 : 0) + (b.k === "list" ? 1 : 0);
              return <Sequence key={j} from={at(starts[i], fr[i], idx, n)} durationInFrames={20}><Audio src={staticFile(b.k === "list" ? "sfx/click.wav" : "sfx/notify.wav")} volume={0.16} /></Sequence>;
            })}
          {b.k === "cta" && <Sequence from={starts[i] + 12} durationInFrames={24}><Audio src={staticFile("sfx/typing.wav")} volume={0.14} /></Sequence>}
        </React.Fragment>
      ))}
      <Chrome dur={total} tag={script.tag} counter={script.counter} note={noteAt(script, starts, frame)} />
    </Paper>
  );
};
