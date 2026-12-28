import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Paper, fade, useSpring } from "../lib/kit";
import { C, mono, sans, serif, shadow } from "../lib/theme";
import { CTA, FPS, Item, Part, Script, timeline } from "./timeline";

const SERIES = "ALMOST SENT";
// Instagram covers the top 250, bottom 420 and right 120 px. Everything that must be read stays inside this box.
const BOX = { left: 64, top: 262, width: 884, bottom: 1492 };
const TEXT = 50;
const f = (s: number) => Math.round(s * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const Chip = () => <span style={{ fontFamily: sans, fontWeight: 800, fontSize: 28, letterSpacing: 2, color: C.ink, background: C.citrus, padding: "9px 18px", borderRadius: 10 }}>{SERIES}</span>;

const Corners: React.FC<{ p: number; color?: string; gap?: number; size?: number }> = ({ p, color = C.cobalt, gap = 16, size = 34 }) => {
  const off = -gap - (1 - p) * 26, b = `5px solid ${color}`;
  const at = (y: "top" | "bottom", x: "left" | "right"): React.CSSProperties => ({
    position: "absolute", [y]: off, [x]: off, width: size, height: size, opacity: p,
    ...(y === "top" ? { borderTop: b } : { borderBottom: b }), ...(x === "left" ? { borderLeft: b } : { borderRight: b }),
  });
  return <><i style={at("top", "left")} /><i style={at("top", "right")} /><i style={at("bottom", "left")} /><i style={at("bottom", "right")} /></>;
};

const Statement: React.FC<{ parts: Part[]; size: number }> = ({ parts, size }) => (
  <div style={{ fontSize: size, lineHeight: 1.06, color: C.ink }}>
    {parts.map((x, i) => (
      <div key={i} style={x.style === "serif" ? { fontFamily: serif, fontStyle: "italic", fontSize: "1.12em" } : { fontFamily: sans, fontWeight: 800, letterSpacing: "-0.04em" }}>
        {x.style === "hl" ? <span style={{ background: C.citrus, padding: "0.02em 0.14em 0.08em", marginLeft: "-0.1em", borderRadius: 14, display: "inline-block", whiteSpace: "nowrap", marginTop: "0.08em" }}>{x.t}</span> : x.t}
      </div>
    ))}
  </div>
);

/** Even lines, so a bubble hugs its text: fewest lines that fit, then the shortest longest line. */
const lines = (text: string, max: number) => {
  const wrap = (n: number) => text.split(" ").reduce<string[]>((a, w) => {
    const last = a[a.length - 1];
    if (last !== undefined && `${last} ${w}`.length <= n) a[a.length - 1] = `${last} ${w}`; else a.push(w);
    return a;
  }, []);
  let n = max;
  while (n > 8 && wrap(n - 1).length === wrap(max).length) n--;
  return wrap(n);
};

/** The black swinging tag from the covers, saying why the line works. */
const HangTag: React.FC<{ text: string; from: number }> = ({ text, from }) => {
  const t = Math.max(0, useCurrentFrame() - from);
  return (
    <div style={{ position: "relative", background: C.ink, color: "#fff", fontFamily: serif, fontStyle: "italic", fontSize: 50, lineHeight: 1, padding: "20px 34px 24px 74px", borderRadius: 12, clipPath: "polygon(34px 0, 100% 0, 100% 100%, 34px 100%, 0 50%)", transformOrigin: "100% 0", transform: `rotate(${-1.6 + Math.sin(t / 7) * 6 * Math.exp(-t / 22)}deg)`, whiteSpace: "nowrap" }}>
      <i style={{ position: "absolute", left: 36, top: "50%", width: 18, height: 18, marginTop: -9, borderRadius: 9, background: C.paper }} />
      {text}
    </div>
  );
};

const Dots = () => {
  const frame = useCurrentFrame();
  return (
    <div style={{ display: "inline-flex", gap: 12, background: C.card, border: `1.5px solid ${C.line}`, borderRadius: "34px 34px 34px 8px", padding: "28px 32px" }}>
      {[0, 1, 2].map((i) => <i key={i} style={{ width: 16, height: 16, borderRadius: 8, background: C.inkSoft, opacity: 0.35 + 0.65 * Math.max(0, Math.sin(frame / 4 - i * 0.9)), transform: `translateY(${-6 * Math.max(0, Math.sin(frame / 4 - i * 0.9))}px)` }} />)}
    </div>
  );
};

/** A row that opens its own space as it lands, so older messages slide up instead of jumping. */
const Grow: React.FC<{ p: number; right?: boolean; children: React.ReactNode }> = ({ p, right, children }) => (
  <div style={{ display: "grid", gridTemplateRows: `${Math.min(1, p)}fr`, flexShrink: 0 }}>
    <div style={{ minHeight: 0, display: "flex", flexDirection: "column", alignItems: right ? "flex-end" : "flex-start" }}>{children}</div>
  </div>
);

const Message: React.FC<{ m: Item; hook: number }> = ({ m, hook }) => {
  const frame = useCurrentFrame();
  const pop = useSpring(f(m.at), 15, 0.6), tag = useSpring(f(m.labelAt ?? 1e4), 13, 0.6), react = useSpring(f(m.reactAt ?? 1e4), 10, 0.5);
  const seen = m.seenAt ? fade(frame, f(m.seenAt), f(m.seenAt) + 6) : 0;
  const open = fade(frame, f(m.at) - 1, f(m.at) + 6);
  if (m.kind === "day") return <Grow p={open}><div style={{ alignSelf: "center", padding: "34px 0 26px", opacity: open, fontFamily: serif, fontStyle: "italic", fontSize: 50, color: C.inkSoft }}>{m.text}</div></Grow>;
  const me = m.kind === "me", win = m.label ? tag : 0;
  return (
    <Grow p={open} right={me}>
      <div style={{ position: "relative", marginTop: 20, marginBottom: win * 20, zoom: m.first ? 1 + hook * (0.7 + 0.04 * fade(frame, 0, 75)) : 1, transformOrigin: me ? "100% 100%" : "0 100%", transform: `scale(${0.8 + 0.2 * pop})`, opacity: Math.min(1, pop * 1.4) }}>
        <div style={{ fontFamily: sans, fontWeight: 600, fontSize: TEXT, lineHeight: 1.16, letterSpacing: "-0.015em", padding: "19px 30px 22px", whiteSpace: "nowrap", ...(me ? { background: m.label ? C.cobalt : m.old ? "#777A83" : C.ink, color: "#fff", borderRadius: "34px 34px 8px 34px" } : { background: C.card, color: C.ink, borderRadius: "34px 34px 34px 8px", boxShadow: shadow, border: `1.5px solid ${C.line}` }) }}>{lines(m.text, m.first ? 20 : 28).map((x) => <div key={x}>{x}</div>)}</div>
        {m.label && <Corners p={win} />}
        {m.react && <div style={{ position: "absolute", left: -66, top: "50%", marginTop: -36, minWidth: 76, height: 72, boxSizing: "border-box", padding: "0 14px", borderRadius: 36, background: C.card, border: `3px solid ${C.ink}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: sans, fontWeight: 800, fontSize: 32, color: C.ink, transform: `scale(${react}) rotate(-8deg)` }}>
          {m.react === "heart" ? <svg width="36" height="34" viewBox="0 0 24 22"><path d="M12 21C5 15.500 1.500 12 1.500 7.500A5.500 5.500 0 0 1 12 5a5.500 5.500 0 0 1 10.500 2.500C22.500 12 19 15.500 12 21z" fill={C.red} /></svg> : m.react}
        </div>}
      </div>
      {m.label && <Grow p={win} right><div style={{ paddingTop: 30, opacity: win }}><HangTag text={m.label} from={f(m.labelAt!)} /></div></Grow>}
      {seen > 0 && <Grow p={seen} right><div style={{ fontFamily: sans, fontWeight: 600, fontSize: 28, color: C.inkSoft, padding: "8px 8px 0", opacity: seen }}>Seen</div></Grow>}
    </Grow>
  );
};

const MOODS: [number, string][] = [[0.08, "silent"], [0.2, "not buying it"], [0.45, "guarded"], [0.72, "curious"], [2, "leaning in"]];
const Header: React.FC<{ s: Script; mood: { at: number; v: number }[] }> = ({ s, mood }) => {
  const frame = useCurrentFrame();
  const now = frame / FPS;
  const v = mood.reduce((a, m, i) => (a + (m.v - a) * fade(frame, f(m.at), f(m.at) + 14)), mood[0].v + 0.12), low = (now < 1 ? mood[0].v : v) < 0.2;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 20, padding: "18px 0 20px", borderBottom: `2px solid ${C.line}` }}>
      <div style={{ width: 84, height: 84, borderRadius: 42, background: C.cobaltSoft, overflow: "hidden", flexShrink: 0 }}>
        <svg viewBox="0 0 100 100" width="84" height="84"><circle cx="50" cy="40" r="17" fill={C.cobalt} /><path d="M16 100c0-22 15-36 34-36s34 14 34 36z" fill={C.cobalt} /></svg>
      </div>
      <div style={{ flex: 1, fontFamily: sans, color: C.ink }}>
        <div style={{ fontWeight: 800, fontSize: 42, letterSpacing: "-0.03em", lineHeight: 1.1 }}>{s.owner.name}</div>
        <div style={{ fontWeight: 500, fontSize: 30, color: C.inkSoft }}>{s.owner.trade}</div>
      </div>
      <div style={{ width: 300 }}>
        <div style={{ fontFamily: serif, fontStyle: "italic", fontSize: 42, lineHeight: 1, textAlign: "right", color: C.ink }}>{MOODS.find(([m]) => Math.min(v, now < 1 ? mood[0].v : 1) < m)![1]}</div>
        <div style={{ position: "relative", height: 10, marginTop: 14, borderRadius: 5, background: C.line }}>
          <div style={{ width: `${v * 100}%`, height: "100%", borderRadius: 5, background: low ? C.red : C.cobalt }} />
          <i style={{ position: "absolute", left: `${v * 100}%`, top: -9, marginLeft: -14, width: 28, height: 28, boxSizing: "border-box", borderRadius: 14, background: C.card, border: `6px solid ${low ? C.red : C.cobalt}` }} />
        </div>
      </div>
    </div>
  );
};

const ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
/** Set dressing under Instagram's own buttons: it moves with the typing but nothing in it has to be read. */
const Keyboard: React.FC<{ hit: string }> = ({ hit }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 1524, bottom: 0, background: C.paperDeep, borderTop: `2px solid ${C.line}`, padding: "22px 14px", display: "flex", flexDirection: "column", gap: 14 }}>
    {ROWS.map((r, i) => (
      <div key={r} style={{ display: "flex", justifyContent: "center", gap: 10 }}>
        {[...r, ...(i === 2 ? ["del"] : [])].map((k) => {
          const on = hit === k;
          return <div key={k} style={{ width: k === "del" ? 148 : 95, height: 84, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: sans, fontWeight: 600, fontSize: k === "del" ? 30 : 36, background: on ? (k === "del" ? C.red : C.cobalt) : C.paper, color: on ? "#fff" : C.muted, transform: on ? "translateY(4px)" : "none" }}>{k}</div>;
        })}
      </div>
    ))}
  </div>
);

const EndCard: React.FC<{ s: Script; from: number }> = ({ s, from }) => {
  const frame = useCurrentFrame();
  const a = useSpring(from, 18, 0.5), b = useSpring(from + 9, 14, 0.6);
  return (
    <AbsoluteFill style={{ opacity: fade(frame, from, from + 5) }}>
      <Paper>
        <div style={{ position: "absolute", left: BOX.left, top: 0, width: BOX.width, height: BOX.bottom, paddingTop: BOX.top, boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "center", gap: 90 }}>
          <div style={{ transform: `translateY(${(1 - a) * 40}px)` }}><Statement parts={s.end} size={Math.min(138, 1880 / Math.max(...s.end.filter((x) => x.style === "hl").map((x) => x.t.length)))} /></div>
          <div style={{ position: "relative", alignSelf: "flex-start", marginLeft: 20, background: C.cobalt, color: "#fff", fontFamily: sans, fontWeight: 700, fontSize: 54, letterSpacing: "-0.02em", padding: "30px 40px 34px", borderRadius: "34px 34px 34px 8px", transform: `scale(${0.85 + 0.15 * b})`, transformOrigin: "0 100%", opacity: b }}>{CTA}<Corners p={b} color={C.ink} /></div>
        </div>
      </Paper>
    </AbsoluteFill>
  );
};

export const Thread: React.FC<{ script: Script }> = ({ script: s }) => {
  const frame = useCurrentFrame(), now = frame / FPS;
  const tl = timeline(s);
  // The hard line stays big until the first reply that really goes out. The headline stays until the winning line needs the room.
  const ease = (end: number) => 1 - interpolate(now, [end, end + 0.45], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const day = tl.items.find((x) => x.kind === "day");
  const hook = ease(day ? day.at - 0.45 : tl.typing.find((x) => !x.draft)!.from), win = tl.items.find((x) => x.label)!;
  const head = ease(tl.typing.find((x) => x.text === win.text)!.from);
  const ty = tl.typing.find((x) => now >= x.from && now < x.to);
  const deleting = !!ty?.draft && now >= ty.hold, doubt = !!ty?.draft && now >= ty.typed;
  const n = !ty ? 0 : deleting ? Math.ceil(ty.text.length * (1 - (now - ty.hold) / (ty.to - ty.hold))) : Math.min(ty.text.length, Math.ceil((ty.text.length * (now - ty.from)) / (ty.typed - ty.from)));
  const typed = ty ? ty.text.slice(0, n) : "";
  const hit = deleting ? "del" : ty && now < ty.typed && frame % 3 < 2 ? typed.slice(-1).toLowerCase() : "";
  const dots = tl.dots.some((d) => now >= d.from && now < d.to);
  const warn = ty?.draft ? fade(frame, f(ty.typed) - 2, f(ty.typed) + 4) : 0;
  const rule = fade(frame, 4, 24);
  return (
    <AbsoluteFill>
      <Paper>
        <div style={{ position: "absolute", left: BOX.left, top: BOX.top, width: BOX.width, height: BOX.bottom - BOX.top, display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexShrink: 0 }}>
            <Chip /><span style={{ fontFamily: mono, fontSize: 26, color: C.inkSoft }}>example chat</span>
          </div>
          <div style={{ display: "grid", gridTemplateRows: `${head}fr`, flexShrink: 0, opacity: head ** 2 }}>
            <div style={{ minHeight: 0, overflow: "hidden" }}>
              <div style={{ padding: "34px 0 22px" }}><Statement parts={s.headline} size={92} />
                <div style={{ height: 8, width: `${rule * 38}%`, background: C.cobalt, borderRadius: 4, marginTop: 14 }} />
              </div>
            </div>
          </div>
          <Header s={s} mood={tl.mood} />
          <div style={{ flex: 1, minHeight: 0, margin: "0 -40px", padding: "0 40px 26px", overflow: "hidden", display: "flex", flexDirection: "column", justifyContent: "flex-end", maskImage: "linear-gradient(transparent 0, #000 70px)" }}>
            {tl.items.filter((m) => now >= m.at - 0.04).map((m, i) => <Message key={i} m={m} hook={hook} />)}
            {dots && <div style={{ flexShrink: 0, marginTop: 20 }}><Dots /></div>}
          </div>
          <div style={{ position: "relative", flexShrink: 0, display: "flex", alignItems: "flex-end", gap: 16 }}>
            {warn > 0 && <div style={{ position: "absolute", right: 130, top: -38, zIndex: 2, background: C.red, color: "#fff", fontFamily: sans, fontWeight: 800, fontSize: 30, padding: "7px 18px 9px", borderRadius: 10, opacity: warn, transform: `rotate(-2deg) scale(${1.3 - 0.3 * warn})` }}>almost sent</div>}
            <div style={{ flex: 1, minHeight: 92, boxSizing: "border-box", background: C.card, border: `3px solid ${doubt ? C.red : C.line}`, borderRadius: 40, padding: "15px 30px 17px", fontFamily: sans, fontWeight: 500, fontSize: 46, lineHeight: 1.18, letterSpacing: "-0.015em", color: doubt ? C.red : C.ink }}>
              {typed || <span style={{ color: C.inkSoft, opacity: 0.6 }}>Your reply</span>}
              <i style={{ display: "inline-block", width: 4, height: 46, marginLeft: 4, verticalAlign: "-8px", background: C.cobalt, opacity: ty || frame % 30 < 16 ? 1 : 0 }} />
            </div>
            <div style={{ width: 92, height: 92, borderRadius: 46, background: typed && !doubt ? C.cobalt : C.line, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20V4M5 11l7-7 7 7" /></svg>
            </div>
          </div>
        </div>
        <Keyboard hit={hit} />
      </Paper>
      {now >= tl.end && <EndCard s={s} from={f(tl.end)} />}
      {tl.items.filter((m) => m.at > 0 && m.kind !== "day").map((m, i) => (
        <Sequence key={i} from={f(m.at)} durationInFrames={30} layout="none"><Audio src={staticFile(m.kind === "me" ? "sfx/swipe.wav" : "sfx/notify.wav")} volume={m.kind === "me" ? 0.5 : 0.6} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
