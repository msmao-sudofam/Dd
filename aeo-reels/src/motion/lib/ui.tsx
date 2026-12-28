// Flat type and the closing comment card, shared by the motion reels.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, mono, sans, serif, shadow } from "../../lib/theme";
import { ez, span } from "./stage";

export type MotionReel = { id: string; component: React.FC; frames: number };
export const HANDLE = "@thewebsiteclosers";

export type Bit = string | { t: string; s?: "serif" | "mark" | "strike" | "soft" };
/** Headline whose words rise into place one after another. at 0 with `still` it is simply there on frame 0. */
export const Say: React.FC<{ bits: Bit[]; at: number; out?: number; size?: number; y?: number; color?: string; step?: number; still?: boolean; align?: "center" | "left"; width?: number; strikeAt?: number }> = ({ bits, at, out = 1e9, size = 112, y = 260, color = C.ink, step = 2.5, still, align = "center", width = 940, strikeAt }) => {
  const f = useCurrentFrame(); if (f < at - 1 || f > out + 8) return null;
  const gone = span(f, out, out + 7, ez.in); let i = 0;
  return (
    <div style={{ position: "absolute", left: (1080 - width) / 2, width, top: y, textAlign: align, fontSize: size, lineHeight: 1.02, color, opacity: 1 - gone, transform: `translateY(${-gone * 40}px)` }}>
      {bits.map((b, bi) => {
        const o = typeof b === "string" ? { t: b, s: undefined } : b;
        return o.t.split(" ").filter(Boolean).map((w, wi) => {
          const k = still ? 1 : span(f, at + i * step, at + i * step + 9, ez.expo); i++;
          const st = strikeAt ?? at + 14; const mark = o.s === "mark" ? span(f, at + i * step + 4, at + i * step + 13, ez.out) : 0; const cut = o.s === "strike" ? span(f, st, st + 8, ez.out) : 0;
          return (
            <span key={`${bi}-${wi}`} style={{ display: "inline-block", position: "relative", marginRight: "0.23em", opacity: k, transform: `translateY(${(1 - k) * 46}px)`, fontFamily: o.s === "serif" ? serif : sans, fontStyle: o.s === "serif" ? "italic" : "normal", fontWeight: o.s === "serif" ? 400 : o.s === "soft" ? 500 : 800, letterSpacing: o.s === "serif" ? "-0.01em" : "-0.035em", color: o.s === "mark" ? C.ink : o.s === "soft" ? C.muted : undefined }}>
              {o.s === "mark" && <span style={{ position: "absolute", left: "-0.1em", right: "-0.1em", top: "0.1em", bottom: "0.0em", background: C.citrus, zIndex: -1, transformOrigin: "0 50%", transform: `scaleX(${mark})`, borderRadius: 8 }} />}
              {w}
              {o.s === "strike" && <span style={{ position: "absolute", left: "-0.06em", right: "-0.06em", top: "52%", height: "0.09em", background: C.red, transformOrigin: "0 50%", transform: `scaleX(${cut})` }} />}
            </span>
          );
        });
      })}
    </div>
  );
};

/** Last screen of every reel: a sheet of paper slides up, the keyword types itself into a comment box, Send is pressed.
 *  Lasts about 75 frames from `at`. Typing starts at at+22 (3 frames a letter), Send lands at at+22+3*letters+6. */
/** false = every reel ends on "Link in bio". Turn on only once the DM bot has answered a stranger's comment (dm-bot/LAUNCH-CHECK.md, step 7). */
export const BOT_LIVE = false;
export const CtaSheet: React.FC<{ at: number; pre: string; big: string; sub: string; keyword: string }> = ({ at, pre, big, sub, keyword }) => {
  const f = useCurrentFrame(); if (f < at) return null;
  const up = span(f, at, at + 14, ez.expo), word = BOT_LIVE ? keyword : "playbook", step = BOT_LIVE ? 3 : 2, typed = Math.max(0, Math.min(word.length, Math.floor((f - at - 22) / step))), send = at + 22 + word.length * step + 6;
  const press = Math.max(0, 1 - Math.abs(f - send) / 4), sent = f >= send; const rise = (d: number) => span(f, at + d, at + d + 12, ez.expo);
  return (
    <AbsoluteFill style={{ background: C.paper, transform: `translateY(${(1 - up) * 1960}px)`, boxShadow: "0 -30px 80px rgba(16,19,28,.18)" }}>
      <div style={{ position: "absolute", left: 80, right: 80, top: 220, height: 1280, display: "flex", flexDirection: "column", justifyContent: "center", gap: 84 }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontFamily: serif, fontStyle: "italic", fontSize: 66, color: C.inkSoft, opacity: rise(5), transform: `translateY(${(1 - rise(5)) * 40}px)` }}>{pre}</div>
        <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 124, lineHeight: 0.98, letterSpacing: "-0.04em", color: C.ink, marginTop: 18, opacity: rise(8), transform: `translateY(${(1 - rise(8)) * 40}px)` }}>{big}</div>
        <div style={{ fontFamily: sans, fontWeight: 500, fontSize: 42, lineHeight: 1.3, color: C.inkSoft, marginTop: 30, opacity: rise(11), transform: `translateY(${(1 - rise(11)) * 40}px)` }}>{sub}</div>
      </div>
      <div style={{ margin: "0 10px", opacity: rise(14), transform: `translateY(${(1 - rise(14)) * 60}px)` }}>
        <div style={{ background: C.card, borderRadius: 999, border: `2px solid ${C.line}`, boxShadow: shadow, height: 136, display: "flex", alignItems: "center", padding: "0 18px 0 50px", gap: 20 }}>
          <span style={{ fontFamily: sans, fontSize: 42, color: C.muted }}>{BOT_LIVE ? "Comment" : "Link in bio:"}</span>
          <span style={{ flex: 1, fontFamily: sans, fontWeight: 800, fontSize: 54, letterSpacing: "-0.01em", color: C.ink }}>
            {typed > 0 && <span style={{ background: C.citrus, borderRadius: 10, padding: "4px 14px" }}>{word.slice(0, typed)}</span>}
            <span style={{ display: "inline-block", width: 4, height: 54, background: C.cobalt, marginLeft: 6, verticalAlign: "middle", opacity: sent || Math.floor((f - at) / 8) % 2 ? 0 : 1 }} />
          </span>
          <span style={{ width: 100, height: 100, borderRadius: 100, background: sent ? C.cobalt : C.ink, display: "grid", placeItems: "center", transform: `scale(${1 - press * 0.12})` }}>
            <svg width="46" height="46" viewBox="0 0 24 24"><path d={BOT_LIVE ? "M12 20V5M5.5 11.5L12 5l6.5 6.5" : "M6 18L18 6M8.5 6H18v9.5"} stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </span>
        </div>
        <div style={{ textAlign: "center", marginTop: 40, fontFamily: mono, fontSize: 32, color: C.muted }}>{HANDLE}</div>
      </div>
      </div>
    </AbsoluteFill>
  );
};
