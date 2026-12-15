import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, HANDLE, SERIES, mono, sans, serif, shadow } from "./theme";

export const useSpring = (delay: number, damping = 16, mass = 0.7) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping, mass, stiffness: 140 } });
};

export const fade = (frame: number, a: number, b: number) =>
  interpolate(frame, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });

/** Paper background with a faint dot grid and a slow light drift. */
export const Paper: React.FC<{ children?: React.ReactNode; dark?: boolean }> = ({ children, dark }) => {
  const frame = useCurrentFrame();
  const x = 50 + Math.sin(frame / 90) * 12;
  const bg = dark ? C.night : C.paper;
  const dot = dark ? "rgba(255,255,255,0.07)" : "rgba(16,19,28,0.07)";
  return (
    <AbsoluteFill style={{ background: bg }}>
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(${dot} 1.6px, transparent 1.6px)`,
          backgroundSize: "36px 36px",
          maskImage: "linear-gradient(to bottom, transparent 0%, black 25%, black 75%, transparent 100%)",
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(60% 40% at ${x}% 35%, ${dark ? "rgba(61,59,243,0.28)" : "rgba(61,59,243,0.07)"}, transparent 70%)`,
        }}
      />
      {children}
    </AbsoluteFill>
  );
};

/** Series chrome: brand chip top-left, handle top-right, progress bar at the bottom. */
export const Chrome: React.FC<{ dur: number; dark?: boolean }> = ({ dur, dark }) => {
  const frame = useCurrentFrame();
  const p = Math.min(1, frame / (dur - 1));
  const fg = dark ? "#fff" : C.ink;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: 120, left: 72, display: "flex", gap: 12, alignItems: "center" }}>
        <div
          style={{
            fontFamily: sans, fontWeight: 800, fontSize: 30, letterSpacing: 2, color: C.ink,
            background: C.citrus, padding: "10px 18px", borderRadius: 999,
          }}
        >
          {SERIES}
        </div>
        <div style={{ fontFamily: mono, fontSize: 26, color: dark ? "#9BA0B5" : C.muted }}>/ playbook</div>
      </div>
      <div style={{ position: "absolute", top: 132, right: 72, fontFamily: mono, fontSize: 26, color: fg, opacity: 0.6 }}>
        {HANDLE}
      </div>
      <div style={{ position: "absolute", bottom: 150, left: 72, right: 72, height: 6, borderRadius: 3, background: dark ? "#ffffff1f" : "#10131c14" }}>
        <div style={{ width: `${p * 100}%`, height: "100%", borderRadius: 3, background: C.cobalt }} />
      </div>
    </AbsoluteFill>
  );
};

type Part = { t: string; style?: "serif" | "bold" | "muted" | "hl" | "cobalt" };

/** Line of words that rise in one by one. Mixes italic serif with heavy sans. */
export const Words: React.FC<{ parts: Part[]; delay: number; size: number; stagger?: number; align?: "center" | "left"; dark?: boolean; lh?: number }> = ({
  parts, delay, size, stagger = 3, align = "center", dark, lh = 1.08,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  let i = 0;
  const fg = dark ? "#fff" : C.ink;
  return (
    <div style={{ textAlign: align, fontSize: size, lineHeight: lh, color: fg }}>
      {parts.map((part, pi) =>
        part.t.split(" ").map((w, wi) => {
          const d = delay + i++ * stagger;
          const s = spring({ frame: frame - d, fps, config: { damping: 15, mass: 0.6 } });
          const st = part.style;
          const base: React.CSSProperties = {
            display: "inline-block",
            marginRight: "0.24em",
            transform: `translateY(${(1 - s) * 40}px)`,
            opacity: s,
            fontFamily: st === "serif" || st === "muted" ? serif : sans,
            fontStyle: st === "serif" || st === "muted" ? "italic" : "normal",
            fontWeight: st === "serif" || st === "muted" ? 400 : 800,
            letterSpacing: st === "serif" || st === "muted" ? 0 : "-0.035em",
            color: st === "muted" ? C.muted : st === "cobalt" ? C.cobalt : fg,
            position: "relative",
          };
          if (st === "hl") {
            const hw = interpolate(frame, [d + 6, d + 16], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            return (
              <span key={`${pi}-${wi}`} style={{ ...base, color: C.ink }}>
                <span style={{ position: "absolute", left: "-0.08em", right: "-0.08em", bottom: "0.06em", height: "0.5em", background: C.citrus, zIndex: -1, clipPath: `inset(0 ${100 - hw}% 0 0)`, borderRadius: 6 }} />
                {w}
              </span>
            );
          }
          return <span key={`${pi}-${wi}`} style={base}>{w}</span>;
        }),
      )}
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

export const Center: React.FC<{ children: React.ReactNode; top?: number }> = ({ children, top }) => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: top === undefined ? "center" : "flex-start", paddingTop: top, paddingLeft: 80, paddingRight: 80, flexDirection: "column", gap: 40 }}>
    {children}
  </AbsoluteFill>
);

/** Crossfade helper: visible between in and out frames. */
export const Scene: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const frame = useCurrentFrame();
  if (frame < from - 1 || frame > to + 10) return null;
  const o = Math.min(fade(frame, from, from + 8), 1 - fade(frame, to, to + 10));
  const y = interpolate(frame, [to, to + 10], [0, -40], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ opacity: o, transform: `translateY(${y}px)` }}>{children}</AbsoluteFill>;
};
