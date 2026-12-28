// Split-flap leaderboard: who AI recommends. You start "NOT LISTED", then climb to #1.
import React from "react";
import { AbsoluteFill, Easing, interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, mono, sans } from "../lib/theme";
import { DUSK, Hud, Slam, Stage } from "./TheAnswer";

export const BOARD_DUR = 360;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#?*";
const COLS = 15;
const CELL_W = 52;
const CELL_H = 80;

/** One split-flap cell. Cycles random glyphs until `settle`, with a flap on every change. */
const Flap: React.FC<{ ch: string; settle: number; seed: string; color: string; start: number }> = ({ ch, settle, seed, color, start }) => {
  const f = useCurrentFrame();
  const flipping = f >= start && f < settle;
  const shown = f < start ? " " : flipping ? GLYPHS[Math.floor(random(`${seed}-${Math.floor(f / 2)}`) * GLYPHS.length)] : ch;
  const phase = flipping ? (f % 2) / 2 : 0;
  const landed = interpolate(f, [settle, settle + 6], [1, 0], clamp);
  return (
    <div style={{ position: "relative", width: CELL_W, height: CELL_H, borderRadius: 8, background: "linear-gradient(#1b1e2b, #11131c)", overflow: "hidden", boxShadow: "inset 0 0 0 1px #ffffff14" }}>
      <div
        style={{
          position: "absolute", inset: 0, display: "grid", placeItems: "center",
          fontFamily: mono, fontWeight: 500, fontSize: 46, color: flipping ? "#ffffffaa" : color,
          transform: `scaleY(${1 - phase * 0.5})`, textShadow: landed > 0 ? `0 0 ${landed * 30}px ${color}` : undefined,
        }}
      >
        {shown}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: CELL_H / 2 - 1, height: 2, background: "#000000aa" }} />
    </div>
  );
};

const Row: React.FC<{ rank: string; text: string; at: number; color: string; id: string; y: number; glow?: number }> = ({ rank, text, at, color, id, y, glow = 0 }) => {
  const padded = text.toUpperCase().padEnd(COLS, " ").slice(0, COLS);
  return (
    <div style={{ position: "absolute", left: "50%", transform: "translateX(-50%)", top: y, display: "flex", gap: 6 }}>
      <div style={{ marginRight: 14 }}>
        <Flap ch={rank} settle={at + 8} seed={`${id}r`} color={C.citrus} start={at} />
      </div>
      {padded.split("").map((ch, i) => (
        <Flap key={i} ch={ch} settle={at + 10 + i * 2} seed={`${id}${i}`} color={color} start={at + i} />
      ))}
      {glow > 0 && <div style={{ position: "absolute", inset: -14, borderRadius: 18, border: `2px solid ${C.citrus}`, opacity: glow, boxShadow: `0 0 50px ${C.citrus}66` }} />}
    </div>
  );
};

export const TheBoard: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ROW_H = 112;
  const top = 640;
  // Your row starts at slot 4 and springs to slot 0 at frame 200.
  const climb = spring({ frame: f - 200, fps, config: { damping: 15, mass: 0.9 } });
  const yourSlot = 4 - climb * 4;
  const others = [
    { id: "a", name: "Summit Roofing" },
    { id: "b", name: "Oakline Exter." },
    { id: "c", name: "Ridge & Sons" },
  ];
  const fixed = f >= 214;
  const flash = interpolate(f, [198, 202, 220], [0, 0.7, 0], clamp);
  const scan = interpolate(f, [168, 196], [-5, 105], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const label = f < 150 ? "QUERY: BEST ROOFER TAMPA" : f < 200 ? "STATUS: NOT LISTED" : "STATUS: RANK 01";

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Stage flash={flash} />
      <Slam text="Who does" at={4} size={110} y={300} italic />
      <Slam text="AI recommend?" at={14} size={118} y={420} />
      <div style={{ position: "absolute", top: top - 70, left: 0, right: 0, textAlign: "center", fontFamily: mono, fontSize: 24, letterSpacing: 4, color: "#ffffff77", opacity: interpolate(f, [24, 34], [0, 1], clamp) }}>
        RANK · NAME — LIVE BOARD
      </div>

      {others.map((o, i) => {
        const slot = f >= 200 ? i + climb : i;
        return <Row key={o.id} id={o.id} rank={fixed ? String(i + 2) : String(i + 1)} text={o.name} at={30 + i * 14} color="#ffffffdd" y={top + slot * ROW_H} />;
      })}
      <Row
        id={fixed ? "you2" : "you"}
        rank={fixed ? "1" : "-"}
        text={fixed ? "YOUR BUSINESS" : "NOT LISTED"}
        at={fixed ? 214 : 90}
        color={fixed ? C.citrus : "#ff4d5e"}
        y={top + yourSlot * ROW_H}
        glow={fixed ? interpolate(f, [236, 250], [0, 1], clamp) : 0}
      />

      {/* AI scan sweep across the board */}
      <div style={{ position: "absolute", top: top - 30, height: ROW_H * 5 + 20, left: `${scan}%`, width: 4, background: DUSK.cyan, boxShadow: `0 0 40px 10px ${DUSK.cyan}88`, opacity: scan > -4 && scan < 104 ? 1 : 0 }} />

      {f < 200 && <Slam text="Not on the board?" at={140} size={84} y={1320} color="#ff4d5e" outAt={196} />}
      <Slam text="Get named." at={262} size={150} y={1290} color={C.citrus} />
      <div style={{ position: "absolute", top: 1480, left: 0, right: 0, textAlign: "center", fontFamily: sans, fontWeight: 500, fontSize: 40, color: "#ffffffbb", opacity: interpolate(f, [282, 296], [0, 1], clamp) }}>
        That's AEO. Follow for the playbook.
      </div>
      <Hud label={label} />
    </AbsoluteFill>
  );
};
