import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, SERIES, mono, sans, serif, shadow } from "./theme";

export const useSpring = (delay: number, damping = 16, mass = 0.7) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping, mass, stiffness: 140 } });
};

export const fade = (frame: number, a: number, b: number) =>
  interpolate(frame, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });

/** Paper background: warm paper, two faint concentric rings behind the centre, a slow light drift. */
export const Paper: React.FC<{ children?: React.ReactNode; dark?: boolean }> = ({ children, dark }) => {
  const frame = useCurrentFrame();
  const x = 50 + Math.sin(frame / 110) * 6;
  const ring = dark ? "rgba(255,255,255,0.05)" : "rgba(16,19,28,0.035)";
  return (
    <AbsoluteFill style={{ background: dark ? C.night : C.paper }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${x}% 46%, transparent 0 300px, ${ring} 301px 303px, transparent 304px 430px, ${ring} 431px 433px, transparent 434px)` }} />
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${x}% 46%, rgba(255,255,255,0.55), transparent 420px)` }} />
      {children}
    </AbsoluteFill>
  );
};

/** Series chrome: topic chip top-left, part counter top-right, a small note bottom-left whose rule fills as the reel plays. */
export const Chrome: React.FC<{ dur: number; dark?: boolean; tag?: string; counter?: string; note?: string }> = ({ dur, dark, tag, counter, note }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const tall = height > width; // Instagram covers the top 250 px, the bottom 400 px and the right 120 px of a reel
  const type = tall ? 36 : 28, side = tall ? 132 : 72;
  const p = Math.min(1, frame / (dur - 1));
  const soft = dark ? "#9BA0B5" : C.muted;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: tall ? 270 : 120, left: 72, fontFamily: sans, fontWeight: 800, fontSize: type, letterSpacing: 2, color: C.ink, background: C.citrus, padding: "9px 18px", borderRadius: 10 }}>{tag ?? SERIES}</div>
      {counter && <div style={{ position: "absolute", top: tall ? 280 : 128, right: side, fontFamily: mono, fontSize: type, color: soft }}>{counter.replace("/", " / ")}</div>}
      <div style={{ position: "absolute", bottom: tall ? 440 : 150, left: 72, right: side }}>
        {note && <div style={{ fontFamily: sans, fontWeight: 600, fontSize: type, color: dark ? "#fff" : C.inkSoft, marginBottom: 14 }}>{note}</div>}
        <div style={{ height: 3, background: dark ? "#ffffff1f" : "#10131c14" }}>
          <div style={{ width: `${p * 100}%`, height: "100%", background: C.cobalt }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

export type Part = { t: string; style?: "serif" | "bold" | "muted" | "hl" | "cobalt" | "pill" | "box" };

/** Line of words that land one by one, each sharpening out of a blur. Light grey setup words, heavy keywords, italic serif for feeling. */
export const Words: React.FC<{ parts: Part[]; delay: number; size: number; stagger?: number; align?: "center" | "left"; dark?: boolean; lh?: number }> = ({
  parts, delay, size, stagger = 4, align = "center", dark, lh = 1.12,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  let i = 0;
  const fg = dark ? "#fff" : C.ink;
  return (
    <div style={{ textAlign: align, fontSize: size, lineHeight: lh, color: fg }}>
      {parts.map((part, pi) => {
        const st = part.style;
        const whole = st === "pill" || st === "box"; // these land as one unit
        const words = whole ? [part.t] : part.t.split(" ");
        return words.map((w, wi) => {
          const d = delay + i++ * stagger;
          const s = spring({ frame: frame - d, fps, config: { damping: 18, mass: 0.6, stiffness: 160 } });
          const serifish = st === "serif";
          const base: React.CSSProperties = {
            display: "inline-block", marginRight: "0.24em", position: "relative",
            transform: `translateY(${(1 - s) * 22}px)`, opacity: s, filter: `blur(${Math.max(0, 1 - s) * 12}px)`,
            fontFamily: serifish ? serif : sans,
            fontStyle: serifish ? "italic" : "normal",
            fontWeight: serifish ? 400 : st === "muted" ? 400 : 800,
            letterSpacing: serifish ? 0 : st === "muted" ? "-0.02em" : "-0.035em",
            color: st === "muted" ? C.muted : st === "cobalt" ? C.cobalt : fg,
          };
          const k = `${pi}-${wi}`;
          if (st === "hl") {
            const hw = interpolate(frame, [d + 6, d + 16], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            return (
              <span key={k} style={{ ...base, color: C.ink }}>
                <span style={{ position: "absolute", left: "-0.08em", right: "-0.08em", bottom: "0.06em", height: "0.5em", background: C.citrus, zIndex: -1, clipPath: `inset(0 ${100 - hw}% 0 0)`, borderRadius: 6 }} />
                {w}
              </span>
            );
          }
          if (st === "pill") return <span key={k} style={{ ...base, background: C.ink, color: "#fff", padding: "0.12em 0.55em 0.16em", borderRadius: 999, fontSize: "0.86em", boxShadow: shadow }}>{w}</span>;
          if (st === "box") {
            const o = fade(frame, d + 4, d + 14);
            const c = (pos: React.CSSProperties, bw: string) => <span style={{ position: "absolute", width: "0.32em", height: "0.32em", border: `0.05em solid ${fg}`, borderWidth: bw, opacity: o, ...pos }} />;
            return (
              <span key={k} style={{ ...base, padding: "0 0.18em" }}>
                {c({ left: "-0.1em", top: "-0.06em" }, "0.05em 0 0 0.05em")}{c({ right: "-0.1em", top: "-0.06em" }, "0.05em 0.05em 0 0")}
                {c({ right: "-0.1em", bottom: "-0.02em" }, "0 0.05em 0.05em 0")}{c({ left: "-0.1em", bottom: "-0.02em" }, "0 0 0.05em 0.05em")}
                {w}
              </span>
            );
          }
          return <span key={k} style={base}>{w}</span>;
        });
      })}
    </div>
  );
};

export const Card: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ background: C.card, borderRadius: 32, boxShadow: shadow, border: `1.5px solid ${C.line}`, ...style }}>{children}</div>
);

/** Hand-drawn X that strokes itself in. */
export const DrawX: React.FC<{ delay: number; size: number; color?: string }> = ({ delay, size, color = C.red }) => {
  const frame = useCurrentFrame();
  const a = interpolate(frame, [delay, delay + 8], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const b = interpolate(frame, [delay + 6, delay + 14], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ overflow: "visible" }}>
      <path d="M12 14 L88 86" stroke={color} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={a} fill="none" />
      <path d="M88 12 L14 88" stroke={color} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={b} fill="none" />
    </svg>
  );
};

export const Check: React.FC<{ delay: number; size?: number }> = ({ delay, size = 56 }) => {
  const s = useSpring(delay, 12);
  return (
    <div style={{ width: size, height: size, borderRadius: size, background: C.ink, display: "grid", placeItems: "center", transform: `scale(${s})` }}>
      <svg width={size * 0.5} height={size * 0.5} viewBox="0 0 24 24"><path d="M4 12.5l5 5L20 6.5" stroke={C.citrus} strokeWidth={3.2} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </div>
  );
};

/** Text that types itself, with a blinking caret. Supports **bold** spans. */
export const Typed: React.FC<{ text: string; start: number; cps?: number; size?: number; color?: string; boldColor?: string }> = ({
  text, start, cps = 38, size = 40, color = C.inkSoft, boldColor = C.ink,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const plain = text.replace(/\*\*/g, "");
  const n = Math.max(0, Math.floor(((frame - start) / fps) * cps));
  const done = n >= plain.length;
  const segs = text.split("**");
  let used = 0;
  const out: React.ReactNode[] = [];
  segs.forEach((seg, i) => {
    const take = Math.max(0, Math.min(seg.length, n - used));
    used += seg.length;
    if (take <= 0) return;
    const bold = i % 2 === 1;
    out.push(
      <span key={i} style={bold ? { fontWeight: 800, color: boldColor, background: C.citrus, borderRadius: 6, padding: "0 6px" } : undefined}>
        {seg.slice(0, take)}
      </span>,
    );
  });
  const caretOn = !done || Math.floor(frame / 15) % 2 === 0;
  return (
    <div style={{ fontFamily: sans, fontWeight: 500, fontSize: size, lineHeight: 1.42, color }}>
      {out}
      {frame >= start && <span style={{ display: "inline-block", width: 4, height: size * 0.95, background: C.cobalt, marginLeft: 4, verticalAlign: "middle", opacity: caretOn ? 1 : 0 }} />}
    </div>
  );
};

/** AI answer engine card: question chip on top, answer typing below. Brand-neutral, not a copy of any product UI. */
export const AnswerCard: React.FC<{ q: string; a: string; delay: number; width?: number; footer?: React.ReactNode }> = ({ q, a, delay, width = 900, footer }) => {
  const s = useSpring(delay);
  return (
    <Card style={{ width, padding: 44, transform: `translateY(${(1 - s) * 80}px) scale(${0.94 + s * 0.06})`, opacity: s }}>
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 30 }}>
        <div style={{ fontFamily: sans, fontWeight: 500, fontSize: 36, background: C.paperDeep, color: C.ink, padding: "18px 26px", borderRadius: "28px 28px 6px 28px", maxWidth: 680 }}>{q}</div>
      </div>
      <div style={{ display: "flex", gap: 22 }}>
        <div style={{ width: 56, height: 56, flex: "none", borderRadius: 16, background: C.cobalt, display: "grid", placeItems: "center" }}>
          <svg width="30" height="30" viewBox="0 0 24 24"><path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z" fill="#fff" /></svg>
        </div>
        <Typed text={a} start={delay + 14} />
      </div>
      {footer}
    </Card>
  );
};

/** Little business card used for competitors. */
export const BizCard: React.FC<{ name: string; delay: number; rotate?: number; dim?: number }> = ({ name, delay, rotate = 0, dim = 0 }) => {
  const s = useSpring(delay, 13);
  return (
    <Card style={{ width: 290, padding: 26, transform: `translateY(${(1 - s) * 120}px) rotate(${rotate}deg)`, opacity: s * (1 - dim * 0.6) }}>
      <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 30, color: C.ink, marginBottom: 18 }}>⌂ {name}</div>
      <div style={{ height: 120, borderRadius: 18, background: C.paperDeep, marginBottom: 18, display: "grid", placeItems: "center" }}>
        <svg width="90" height="70" viewBox="0 0 90 70"><path d="M8 34 L45 6 L82 34 V64 H8Z" fill="none" stroke={C.inkSoft} strokeWidth="3" /><rect x="36" y="40" width="18" height="24" fill="none" stroke={C.inkSoft} strokeWidth="3" /></svg>
      </div>
      <div style={{ fontFamily: sans, fontSize: 24, color: C.muted, letterSpacing: 4 }}>★★★★★</div>
    </Card>
  );
};

export const Center: React.FC<{ children: React.ReactNode; top?: number }> = ({ children, top }) => {
  const { width, height } = useVideoConfig();
  if (width > height && top === undefined) return <WideFit>{children}</WideFit>;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: top === undefined ? "center" : "flex-start", paddingTop: top, paddingBottom: top === undefined && height > width ? 170 : undefined, paddingLeft: 80, paddingRight: 80, flexDirection: "column", gap: 40 }}>
      {children}
    </AbsoluteFill>
  );
};

/** 16:9 lessons: shrinks a stack that is too tall so it stays above the bottom label and below the week tag (y 175 to 870). */
const WideFit: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const ref = React.useRef<HTMLDivElement>(null);
  const [scale, setScale] = React.useState(1);
  React.useLayoutEffect(() => {
    const next = Math.min(1, 695 / (ref.current?.offsetHeight || 1));
    if (Math.abs(next - scale) > 0.001) setScale(next);
  });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", top: 175, height: 695 }}>
      <div ref={ref} style={{ flex: "none", width: 1760, display: "flex", flexDirection: "column", alignItems: "center", gap: 40, transform: `scale(${scale})` }}>{children}</div>
    </AbsoluteFill>
  );
};

/** One screen: sharpens in, drifts slightly closer while it holds, then greys out and blurs away. */
export const Scene: React.FC<{ from: number; to: number; fadeOut?: number; children: React.ReactNode }> = ({ from, to, fadeOut = 10, children }) => {
  const frame = useCurrentFrame();
  if (frame < from - 1 || frame > to + 10) return null;
  const inn = fade(frame, from, from + 7);
  const out = fade(frame, to, to + fadeOut);
  const push = interpolate(frame, [from, to], [1, 1.035], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ opacity: Math.min(inn, 1 - out), transform: `scale(${push - out * 0.02})`, filter: `blur(${(1 - inn) * 8 + out * 10}px) grayscale(${out})` }}>
      {children}
    </AbsoluteFill>
  );
};
