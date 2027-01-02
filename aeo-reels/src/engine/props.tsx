// Illustrated props that sit under a beat's words and act out what the voice says.
// Every value is computed from the frame, so renders are exact and repeatable.
import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Card, fade, useSpring } from "../lib/kit";
import { C, mono, sans, serif, shadow } from "../lib/theme";

export type SiteData = { name: string; rows: string[]; button: string };
export type Prop =
  | { p: "slider"; left: string; right: string; from?: number; to: number }
  | { p: "person"; label?: string; mark?: "?" | "!" | "✓" }
  | { p: "people"; a: string; b: string }
  | { p: "flow"; steps: string[] }
  | { p: "grid"; n: number; on: number; icon?: "person" | "send" | "mail" }
  | { p: "tag"; text: string; sub?: string }
  | { p: "bars"; values: number[]; label?: string }
  | { p: "chips"; items: string[]; on?: number }
  | { p: "site"; focus?: number; label?: { n: string; title: string; sub?: string }; tint?: string }
  | { p: "arrow" };

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Enters from below out of a blur. */
const Enter: React.FC<{ d: number; children: React.ReactNode; rot?: number; style?: React.CSSProperties }> = ({ d, children, rot = 0, style }) => {
  const s = useSpring(d, 16);
  return <div style={{ opacity: s, transform: `translateY(${(1 - s) * 90}px) rotate(${(1 - s) * rot}deg)`, filter: `blur(${Math.max(0, 1 - s) * 10}px)`, ...style }}>{children}</div>;
};

const PersonIcon: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <circle cx="50" cy="34" r="18" fill={color} />
    <path d="M18 92c0-20 14-34 32-34s32 14 32 34z" fill={color} />
  </svg>
);
const SendIcon: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24"><path d="M3 11.5L21 3l-8.5 18-2.2-7.3z" fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" /></svg>
);
const MailIcon: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke={color} strokeWidth={2} /><path d="M3.5 6l8.5 7 8.5-7" fill="none" stroke={color} strokeWidth={2} /></svg>
);

/** A phone showing a small fictional business site. The focused block lifts and gets a numbered label card above the phone. */
export const Site: React.FC<{ site: SiteData; d: number; focus?: number; label?: { n: string; title: string; sub?: string }; tint?: string; fd?: number }> = ({ site, d, focus = 0, label, tint, fd }) => {
  const frame = useCurrentFrame();
  const hero = tint ?? "#2E3A2F";
  const blocks = site.rows;
  const lo = fade(frame, (fd ?? d) + 10, (fd ?? d) + 20);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
      {label && (
        <div style={{ opacity: lo, transform: `translateY(${(1 - lo) * -20}px)`, filter: `blur(${Math.max(0, 1 - lo) * 6}px)` }}>
          <Card style={{ width: 760, padding: "24px 32px", display: "flex", gap: 20, alignItems: "center" }}>
            <div style={{ width: 58, height: 58, flex: "none", borderRadius: 58, background: C.ink, color: C.citrus, display: "grid", placeItems: "center", fontFamily: mono, fontWeight: 700, fontSize: 26 }}>{label.n}</div>
            <div>
              <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 40, color: C.ink, letterSpacing: "-0.03em" }}>{label.title}</div>
              {label.sub && <div style={{ fontFamily: serif, fontStyle: "italic", fontSize: 32, color: C.muted }}>{label.sub}</div>}
            </div>
          </Card>
        </div>
      )}
      <Enter d={d} rot={-6}>
        <div style={{ zoom: 1.32, width: 470, padding: 16, borderRadius: 66, background: C.ink, boxShadow: shadow }}>
          <div style={{ borderRadius: 52, background: C.card, overflow: "hidden", paddingBottom: 20 }}>
            <div style={{ height: 50, display: "grid", placeItems: "center" }}><div style={{ width: 120, height: 30, borderRadius: 20, background: C.ink }} /></div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 26px 16px" }}>
              <div style={{ display: "flex", gap: 10, alignItems: "center", fontFamily: sans, fontWeight: 800, fontSize: 24, color: C.ink }}>
                <div style={{ width: 24, height: 24, borderRadius: 24, background: hero }} />{site.name}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>{[0, 1, 2].map((i) => <div key={i} style={{ width: 28, height: 3, background: C.ink }} />)}</div>
            </div>
            <div style={{ margin: "0 18px", borderRadius: 22, background: hero, padding: "28px 24px", color: "#fff" }}>
              <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 34, lineHeight: 1.05, letterSpacing: "-0.03em" }}>{site.name}</div>
              <div style={{ fontFamily: sans, fontSize: 18, opacity: 0.75, margin: "8px 0 18px" }}>Local, licensed, insured</div>
              <div style={{ display: "inline-block", background: "#fff", color: C.ink, fontFamily: sans, fontWeight: 700, fontSize: 20, padding: "10px 20px", borderRadius: 999 }}>{site.button}</div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12, padding: "14px 18px 0" }}>
              {blocks.map((r, i) => {
                const on = focus === i + 1;
                const k = on ? fade(frame, (fd ?? d) + 12, (fd ?? d) + 22) : 0;
                return (
                  <div key={i} style={{ minHeight: 74, borderRadius: 16, background: on ? C.card : C.paperDeep, display: "flex", alignItems: "center", padding: "0 20px", fontFamily: sans, fontWeight: 600, fontSize: 21, color: C.inkSoft,
                    outline: on ? `4px solid ${C.cobalt}` : "none", outlineOffset: 4, transform: `scale(${1 + k * 0.05})`, boxShadow: on ? shadow : "none",
                    opacity: focus === 0 || on ? 1 : 0.45 }}>{r}</div>
                );
              })}
            </div>
          </div>
        </div>
      </Enter>
    </div>
  );
};

export const PropView: React.FC<{ prop: Prop; d: number; len: number; site?: SiteData }> = ({ prop, d, len, site }) => {
  const frame = useCurrentFrame();
  const t = (a: number, b: number) => interpolate(frame, [d + a, d + b], [0, 1], clamp);
  switch (prop.p) {
    case "slider": {
      const k = interpolate(frame, [d + 10, d + Math.max(24, len * 0.4)], [prop.from ?? 0.08, prop.to], clamp);
      return (
        <Enter d={d}>
          <div style={{ width: 760 }}>
            <div style={{ position: "relative", height: 12, borderRadius: 6, background: C.paperDeep }}>
              <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${k * 100}%`, borderRadius: 6, background: C.ink }} />
              <div style={{ position: "absolute", left: `${k * 100}%`, top: "50%", width: 56, height: 56, marginLeft: -28, marginTop: -28, borderRadius: 56, background: C.ink, border: `8px solid ${C.card}`, boxShadow: shadow }} />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 30, fontFamily: sans, fontWeight: 700, fontSize: 38, color: C.inkSoft }}>
              <span>{prop.left}</span><span>{prop.right}</span>
            </div>
          </div>
        </Enter>
      );
    }
    case "person": {
      const m = useSpring(d + 10, 10);
      return (
        <Enter d={d} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
          <div style={{ position: "relative" }}>
            <PersonIcon size={230} color={C.ink} />
            {prop.mark && <div style={{ position: "absolute", right: -10, top: 0, width: 86, height: 86, borderRadius: 86, background: C.citrus, color: C.ink, display: "grid", placeItems: "center", fontFamily: sans, fontWeight: 800, fontSize: 52, transform: `scale(${m})`, border: `6px solid ${C.paper}` }}>{prop.mark}</div>}
          </div>
          {prop.label && <div style={{ fontFamily: mono, fontSize: 30, color: C.muted }}>{prop.label}</div>}
        </Enter>
      );
    }
    case "people": {
      const ar = t(12, 24);
      const who = (x: string, dark: boolean) => (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
          <div style={{ width: 190, height: 190, borderRadius: 190, background: dark ? C.ink : C.paperDeep, display: "grid", placeItems: "center", border: `5px solid ${C.ink}` }}><PersonIcon size={130} color={dark ? C.paper : C.muted} /></div>
          <div style={{ fontFamily: mono, fontSize: 30, color: C.inkSoft }}>{x}</div>
        </div>
      );
      return (
        <Enter d={d} style={{ display: "flex", alignItems: "center", gap: 30 }}>
          {who(prop.a, false)}
          <svg width="150" height="40" viewBox="0 0 150 40" style={{ marginBottom: 46 }}>
            <path d="M5 20H135" stroke={C.ink} strokeWidth={5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ar} fill="none" />
            <path d="M120 6l16 14-16 14" stroke={C.ink} strokeWidth={5} fill="none" opacity={ar} />
          </svg>
          <div style={{ opacity: t(18, 26) }}>{who(prop.b, true)}</div>
        </Enter>
      );
    }
    case "flow": {
      const n = prop.steps.length;
      const span = Math.max(30, len * 0.6);
      return (
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", rowGap: 30, maxWidth: 940 }}>
          {prop.steps.map((x, i) => {
            const di = d + Math.round((span / n) * i);
            const ar = interpolate(frame, [di - 8, di], [0, 1], clamp);
            return (
              <React.Fragment key={i}>
                {i > 0 && (
                  <svg width="70" height="30" viewBox="0 0 70 30" style={{ opacity: ar }}>
                    <path d="M4 15H60" stroke={C.ink} strokeWidth={4} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ar} fill="none" />
                    <path d="M50 5l12 10-12 10" stroke={C.ink} strokeWidth={4} fill="none" />
                  </svg>
                )}
                <Enter d={di}>
                  <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 34, padding: "22px 30px", borderRadius: 999, background: i === n - 1 ? C.ink : C.card, color: i === n - 1 ? "#fff" : C.ink, border: `2px solid ${C.ink}`, boxShadow: shadow }}>{x}</div>
                </Enter>
              </React.Fragment>
            );
          })}
        </div>
      );
    }
    case "grid": {
      const cols = prop.n <= 8 ? Math.min(prop.n, 4) : 5;
      const span = Math.max(30, len * 0.55);
      const Icon = prop.icon === "send" ? SendIcon : prop.icon === "mail" ? MailIcon : PersonIcon;
      const lit = (i: number) => i < prop.on;
      return (
        <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, 140px)`, gap: 26 }}>
          {Array.from({ length: prop.n }, (_, i) => {
            const di = d + Math.round((span / prop.n) * i);
            const on = lit(i) ? fade(frame, d + span, d + span + 10) : 0;
            return (
              <Enter key={i} d={di}>
                <div style={{ position: "relative", width: 140, height: 140, borderRadius: 140, display: "grid", placeItems: "center", background: on ? C.ink : C.card, border: `3px solid ${on ? C.ink : C.line}`, boxShadow: shadow }}>
                  <Icon size={prop.icon && prop.icon !== "person" ? 62 : 90} color={on ? C.citrus : C.muted} />
                </div>
              </Enter>
            );
          })}
        </div>
      );
    }
    case "tag": {
      const sw = Math.sin(Math.max(0, frame - d) / 7) * 6 * Math.exp(-Math.max(0, frame - d) / 22);
      return (
        <Enter d={d}>
          <div style={{ transform: `rotate(${sw - 4}deg)`, transformOrigin: "50% 0" }}>
            <div style={{ width: 400, padding: "90px 30px 50px", background: C.ink, color: "#fff", clipPath: "polygon(50% 0, 100% 18%, 100% 100%, 0 100%, 0 18%)", borderRadius: 18, textAlign: "center", position: "relative" }}>
              <div style={{ position: "absolute", left: "50%", top: 40, width: 34, height: 34, marginLeft: -17, borderRadius: 34, background: C.paper }} />
              <div style={{ fontFamily: serif, fontStyle: "italic", fontSize: Math.min(64, 832 / Math.max(...prop.text.split(" ").map((w) => w.length))), lineHeight: 1 }}>{prop.text}</div>
              {prop.sub && <div style={{ fontFamily: mono, fontSize: 26, opacity: 0.6, marginTop: 14 }}>{prop.sub}</div>}
            </div>
          </div>
        </Enter>
      );
    }
    case "bars": {
      const mx = Math.max(...prop.values);
      return (
        <Enter d={d} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 26, height: 300 }}>
            {prop.values.map((v, i) => {
              const g = interpolate(frame, [d + 6 + i * 6, d + 22 + i * 6], [0, 1], clamp);
              const last = i === prop.values.length - 1;
              return <div key={i} style={{ width: 96, height: (v / mx) * 300 * g, borderRadius: 14, background: last ? C.cobalt : C.paperDeep, border: last ? "none" : `2px solid ${C.line}` }} />;
            })}
          </div>
          {prop.label && <div style={{ fontFamily: mono, fontSize: 30, color: C.muted }}>{prop.label}</div>}
        </Enter>
      );
    }
    case "chips": {
      const span = Math.max(24, len * 0.5);
      return (
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 18, maxWidth: 940 }}>
          {prop.items.map((x, i) => {
            const di = d + Math.round((span / prop.items.length) * i);
            const on = prop.on === i + 1;
            return (
              <Enter key={i} d={di}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: sans, fontWeight: 700, fontSize: 34, padding: "16px 28px", borderRadius: 999, background: on ? C.ink : C.card, color: on ? "#fff" : C.inkSoft, border: `2px solid ${on ? C.ink : C.line}`, boxShadow: shadow }}>
                  <span style={{ fontFamily: mono, fontSize: 24, opacity: 0.6 }}>{i + 1}</span>{x}
                </div>
              </Enter>
            );
          })}
        </div>
      );
    }
    case "site":
      return site ? <Site site={site} d={d} focus={prop.focus} label={prop.label} tint={prop.tint} /> : null;
    case "arrow": {
      const a = t(0, 12);
      return (
        <svg width="60" height="120" viewBox="0 0 60 120">
          <path d="M30 6V104" stroke={C.ink} strokeWidth={5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - a} fill="none" />
          <path d="M12 88l18 20 18-20" stroke={C.ink} strokeWidth={5} fill="none" opacity={a} />
        </svg>
      );
    }
  }
};
