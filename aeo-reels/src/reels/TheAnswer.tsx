// Flagship motion piece. Night stage, dusk light, instrument marks.
// Story: the web used to be ten links -> now AI gives one answer -> be the name it says.
import React from "react";
import { AbsoluteFill, Easing, interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, HANDLE, mono, sans, serif } from "../lib/theme";

export const ANSWER_DUR = 480;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const lerp = (f: number, a: number, b: number, from: number, to: number, e = ease) =>
  interpolate(f, [a, b], [from, to], { ...clamp, easing: e });

export const DUSK = { blue: "#3D3BF3", violet: "#7B4DFF", cyan: "#6CD1FE", ink: "#05060B" };

/* ---------- stage ---------- */

export const Stage: React.FC<{ flash: number }> = ({ flash }) => {
  const f = useCurrentFrame();
  const a = 50 + Math.sin(f / 70) * 18;
  const b = 30 + Math.cos(f / 55) * 10;
  return (
    <AbsoluteFill style={{ background: DUSK.ink }}>
      <AbsoluteFill style={{ background: `radial-gradient(70% 45% at ${a}% ${b}%, ${DUSK.blue}55, transparent 70%)` }} />
      <AbsoluteFill style={{ background: `radial-gradient(60% 40% at ${100 - a}% ${100 - b}%, ${DUSK.violet}44, transparent 70%)` }} />
      <AbsoluteFill style={{ background: `radial-gradient(40% 25% at 50% 50%, rgba(255,255,255,${flash * 0.9}), transparent 70%)` }} />
      {/* film grain: SVG turbulence, seed changes per frame */}
      <AbsoluteFill style={{ opacity: 0.09, mixBlendMode: "screen" }}>
        <svg width="100%" height="100%">
          <filter id="g">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={f % 30} />
          </filter>
          <rect width="100%" height="100%" filter="url(#g)" />
        </svg>
      </AbsoluteFill>
      {/* vignette */}
      <AbsoluteFill style={{ background: "radial-gradient(90% 70% at 50% 50%, transparent 55%, rgba(0,0,0,0.75))" }} />
    </AbsoluteFill>
  );
};

/** Instrument frame: corner ticks, ruler, live mono readouts. */
export const Hud: React.FC<{ label: string }> = ({ label }) => {
  const f = useCurrentFrame();
  const tc = `${String(Math.floor(f / 30)).padStart(2, "0")}:${String(f % 30).padStart(2, "0")}`;
  const cap: React.CSSProperties = { position: "absolute", fontFamily: mono, fontSize: 22, color: "#ffffff88", letterSpacing: 2 };
  const corner = (s: React.CSSProperties) => <div style={{ position: "absolute", width: 34, height: 34, borderColor: "#ffffff55", borderStyle: "solid", ...s }} />;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {corner({ top: 90, left: 60, borderWidth: "2px 0 0 2px" })}
      {corner({ top: 90, right: 60, borderWidth: "2px 2px 0 0" })}
      {corner({ bottom: 120, left: 60, borderWidth: "0 0 2px 2px" })}
      {corner({ bottom: 120, right: 60, borderWidth: "0 2px 2px 0" })}
      <div style={{ ...cap, top: 104, left: 112 }}>● REC {tc}</div>
      <div style={{ ...cap, top: 104, right: 112 }}>{label}</div>
      <div style={{ ...cap, bottom: 134, left: 112 }}>{HANDLE}</div>
      <div style={{ ...cap, bottom: 134, right: 112 }}>AEO / 01</div>
      {/* side ruler */}
      <div style={{ position: "absolute", right: 70, top: 400, bottom: 400, width: 14 }}>
        {Array.from({ length: 41 }).map((_, i) => (
          <div key={i} style={{ position: "absolute", right: 0, top: `${(i / 40) * 100}%`, width: i % 5 === 0 ? 14 : 7, height: 1.5, background: "#ffffff44" }} />
        ))}
        <div style={{ position: "absolute", right: 18, top: `${((f * 0.7) % 100)}%`, width: 10, height: 10, background: C.citrus, transform: "rotate(45deg)" }} />
      </div>
    </AbsoluteFill>
  );
};

/* ---------- scene 1: the noise of questions ---------- */

const QUESTIONS = [
  "best roofer near me", "who fixes tile roofs fast", "dentist open saturday", "plumber same day tampa",
  "is this med spa legit", "best tacos downtown", "who installs solar near me", "emergency vet nearby",
  "top rated lawyer for car accident", "cheap gym no contract", "kid friendly dentist", "best HVAC company",
  "who does kitchen remodels", "brunch with outdoor seating", "mobile car detailing", "pest control reviews",
];

const QueryRain: React.FC<{ out: number }> = ({ out }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ opacity: 1 - out, filter: `blur(${out * 12}px)` }}>
      {Array.from({ length: 6 }).map((_, col) => {
        const speed = 2 + random(`s${col}`) * 3;
        const x = 70 + col * 165;
        return (
          <div key={col} style={{ position: "absolute", left: x, top: -1200 + ((f * speed + col * 230) % 1200), width: 150 }}>
            {Array.from({ length: 40 }).map((_, i) => {
              const q = QUESTIONS[(i * 7 + col * 3) % QUESTIONS.length];
              const lit = random(`l${col}-${i}-${Math.floor(f / 6)}`) > 0.93;
              return (
                <div key={i} style={{ fontFamily: mono, fontSize: 17, lineHeight: "60px", whiteSpace: "nowrap", color: lit ? C.citrus : "#ffffff30" }}>
                  ? {q}
                </div>
              );
            })}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** Big statement that slams in with a chromatic split. */
export const Slam: React.FC<{ text: string; at: number; size: number; y: number; italic?: boolean; color?: string; outAt?: number }> = ({ text, at, size, y, italic, color = "#fff", outAt = 9999 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - at, fps, config: { damping: 14, mass: 0.6, stiffness: 180 } });
  const out = lerp(f, outAt, outAt + 10, 0, 1);
  const split = (1 - s) * 30 + out * 20;
  const base: React.CSSProperties = {
    position: "absolute", left: 0, right: 0, top: y, textAlign: "center", fontSize: size, lineHeight: 1,
    fontFamily: italic ? serif : sans, fontStyle: italic ? "italic" : "normal", fontWeight: italic ? 400 : 800,
    letterSpacing: italic ? 0 : "-0.05em",
    transform: `scale(${1.4 - s * 0.4 + out * 0.3})`, opacity: s * (1 - out), filter: `blur(${(1 - s) * 16 + out * 10}px)`,
  };
  if (f < at) return null;
  return (
    <>
      <div style={{ ...base, color: "#ff2d55", transform: `${base.transform} translateX(${-split}px)`, mixBlendMode: "screen", opacity: base.opacity as number * 0.8 }}>{text}</div>
      <div style={{ ...base, color: DUSK.cyan, transform: `${base.transform} translateX(${split}px)`, mixBlendMode: "screen", opacity: base.opacity as number * 0.8 }}>{text}</div>
      <div style={{ ...base, color }}>{text}</div>
    </>
  );
};

/* ---------- scene 2: ten links fly past, collapse into one ---------- */

const Tunnel: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame() - start;
  if (f < 0 || f > 150) return null;
  const collapse = lerp(f, 80, 115, 0, 1, Easing.in(Easing.cubic));
  return (
    <AbsoluteFill style={{ perspective: 900, perspectiveOrigin: "50% 50%" }}>
      {Array.from({ length: 10 }).map((_, i) => {
        const z = -2600 + (f * 34) - i * 260;
        const ang = (i / 10) * Math.PI * 2 + f / 40;
        const r = 330 * (1 - collapse);
        const x = Math.cos(ang) * r;
        const y = Math.sin(ang) * r * 1.4;
        const zz = z * (1 - collapse) + -400 * collapse;
        const o = interpolate(z, [-2600, -1800, 200, 500], [0, 1, 1, 0], clamp) * (1 - collapse * 0.9);
        return (
          <div
            key={i}
            style={{
              position: "absolute", left: "50%", top: "50%", width: 560, height: 120, marginLeft: -280, marginTop: -60,
              transform: `translate3d(${x}px, ${y}px, ${zz}px) rotateY(${Math.cos(ang) * 25}deg)`,
              opacity: o, borderRadius: 22, border: "1.5px solid #ffffff40",
              background: "linear-gradient(135deg, #ffffff14, #ffffff05)", backdropFilter: "blur(6px)",
              display: "flex", alignItems: "center", gap: 20, padding: "0 28px", boxSizing: "border-box",
            }}
          >
            <div style={{ fontFamily: mono, fontSize: 26, color: C.citrus }}>{String(i + 1).padStart(2, "0")}</div>
            <div style={{ flex: 1 }}>
              <div style={{ height: 14, width: `${70 - (i % 4) * 10}%`, borderRadius: 7, background: "#8fa2ff88", marginBottom: 12 }} />
              <div style={{ height: 10, width: `${90 - (i % 3) * 15}%`, borderRadius: 5, background: "#ffffff30" }} />
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** Converging particle field. */
const Particles: React.FC<{ converge: number; burst: number }> = ({ converge, burst }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <svg width="1080" height="1920" style={{ position: "absolute" }}>
        {Array.from({ length: 260 }).map((_, i) => {
          const sx = random(`x${i}`) * 1080;
          const sy = random(`y${i}`) * 1920;
          const drift = Math.sin(f / 40 + i) * 14;
          const delay = random(`d${i}`) * 0.35;
          const c = Math.min(1, Math.max(0, (converge - delay) / (1 - delay)));
          const ce = c * c * (3 - 2 * c);
          const ang = random(`a${i}`) * Math.PI * 2;
          const dist = burst * (300 + random(`r${i}`) * 900);
          const x = sx + drift + (540 - sx) * ce + Math.cos(ang) * dist;
          const y = sy + (960 - sy) * ce + Math.sin(ang) * dist;
          const r = 1.2 + random(`z${i}`) * 2.6;
          const col = i % 9 === 0 ? C.citrus : i % 3 === 0 ? DUSK.cyan : "#ffffff";
          return <circle key={i} cx={x} cy={y} r={r * (1 + burst)} fill={col} opacity={0.25 + random(`o${i}`) * 0.6} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** The answer core: rotating instrument rings around a glowing point. */
const Core: React.FC<{ s: number; spin: number }> = ({ s, spin }) => {
  if (s <= 0.001) return null;
  const ring = (r: number, dash: string, w: number, rot: number, color: string) => (
    <circle cx="300" cy="300" r={r} fill="none" stroke={color} strokeWidth={w} strokeDasharray={dash} transform={`rotate(${rot} 300 300)`} />
  );
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "absolute", width: 900, height: 900, borderRadius: 900, background: `radial-gradient(circle, ${DUSK.blue}aa, transparent 60%)`, transform: `scale(${s})`, filter: "blur(30px)" }} />
      <svg width="600" height="600" style={{ transform: `scale(${s})` }}>
        {ring(270, "2 10", 2, spin * 0.5, "#ffffff55")}
        {ring(230, "120 30 8 30", 3, -spin, DUSK.cyan)}
        {ring(190, "4 6", 6, spin * 1.6, "#ffffff22")}
        {ring(150, "300 640", 4, spin * 2.2, C.citrus)}
        {Array.from({ length: 72 }).map((_, i) => {
          const a = (i / 72) * Math.PI * 2 + spin / 90;
          const r1 = 285, r2 = i % 6 === 0 ? 300 : 292;
          return <line key={i} x1={300 + Math.cos(a) * r1} y1={300 + Math.sin(a) * r1} x2={300 + Math.cos(a) * r2} y2={300 + Math.sin(a) * r2} stroke="#ffffff66" strokeWidth={1.5} />;
        })}
        <circle cx="300" cy="300" r="46" fill="#fff" />
        <circle cx="300" cy="300" r="90" fill="none" stroke="#fff" strokeOpacity={0.3} strokeWidth={1} />
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- scene 3: the answer ---------- */

const ANSWER = "For a tile roof in Tampa, call **Summit Roofing.** Fast storm repairs and clear pricing.";

const AnswerPanel: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - at, fps, config: { damping: 16, mass: 0.8 } });
  if (f < at) return null;
  const n = Math.max(0, Math.floor((f - at - 10) * 1.6));
  const plain = ANSWER.replace(/\*\*/g, "");
  const parts = ANSWER.split("**");
  let used = 0;
  const scan = lerp(f, at + 75, at + 105, -10, 110, Easing.inOut(Easing.cubic));
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div
        style={{
          width: 900, padding: "48px 52px", borderRadius: 36, position: "relative", overflow: "hidden",
          background: "linear-gradient(160deg, #ffffff1c, #ffffff08)", border: "1.5px solid #ffffff38",
          boxShadow: `0 40px 120px -20px ${DUSK.blue}aa`,
          transform: `perspective(1200px) rotateX(${(1 - s) * 30}deg) translateY(${(1 - s) * 200}px) scale(${0.85 + s * 0.15})`, opacity: s,
        }}
      >
        <div style={{ fontFamily: mono, fontSize: 22, color: "#ffffff77", letterSpacing: 3, marginBottom: 26 }}>✦ AI ANSWER · 1 RESULT</div>
        <div style={{ fontFamily: sans, fontWeight: 500, fontSize: 48, lineHeight: 1.3, color: "#ffffffdd" }}>
          {parts.map((p, i) => {
            const take = Math.max(0, Math.min(p.length, n - used));
            used += p.length;
            if (!take) return null;
            return i % 2 ? (
              <span key={i} style={{ fontWeight: 800, color: C.ink, background: C.citrus, borderRadius: 8, padding: "0 8px", boxShadow: `0 0 40px ${C.citrus}88` }}>{p.slice(0, take)}</span>
            ) : (
              <span key={i}>{p.slice(0, take)}</span>
            );
          })}
          {n < plain.length && <span style={{ display: "inline-block", width: 5, height: 46, background: DUSK.cyan, marginLeft: 4, verticalAlign: "middle" }} />}
        </div>
        {/* verification scan line */}
        <div style={{ position: "absolute", top: 0, bottom: 0, left: `${scan}%`, width: 3, background: C.citrus, boxShadow: `0 0 30px 8px ${C.citrus}88`, opacity: scan > -5 && scan < 105 ? 1 : 0 }} />
      </div>
      <div style={{ marginTop: 56, display: "flex", gap: 18, opacity: lerp(f, at + 100, at + 112, 0, 1) }}>
        {["Summit ✓", "Ridge ✕", "Oakline ✕", "You ?"].map((t, i) => (
          <div key={i} style={{ fontFamily: mono, fontSize: 26, padding: "12px 20px", borderRadius: 999, border: `1.5px solid ${i === 0 ? C.citrus : "#ffffff40"}`, color: i === 0 ? C.citrus : i === 3 ? "#fff" : "#ffffff66", transform: `translateY(${lerp(f, at + 100 + i * 3, at + 116 + i * 3, 30, 0)}px)` }}>{t}</div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- scene 4: be the answer ---------- */

const Assemble: React.FC<{ text: string; at: number; size: number; y: number; italic?: boolean; color?: string }> = ({ text, at, size, y, italic, color = "#fff" }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", top: y, left: 0, right: 0, textAlign: "center", whiteSpace: "nowrap" }}>
      {text.split("").map((ch, i) => {
        const d = at + i * 2;
        const p = lerp(f, d, d + 18, 0, 1);
        const rx = (random(`ax${text}${i}`) - 0.5) * 900 * (1 - p);
        const ry = (random(`ay${text}${i}`) - 0.5) * 900 * (1 - p);
        const rot = (random(`ar${text}${i}`) - 0.5) * 180 * (1 - p);
        return (
          <span
            key={i}
            style={{
              display: "inline-block", fontSize: size, lineHeight: 1, color,
              fontFamily: italic ? serif : sans, fontStyle: italic ? "italic" : "normal", fontWeight: italic ? 400 : 800,
              letterSpacing: italic ? 0 : "-0.05em", whiteSpace: "pre",
              transform: `translate(${rx}px, ${ry}px) rotate(${rot}deg) scale(${0.3 + p * 0.7})`, opacity: p, filter: `blur(${(1 - p) * 14}px)`,
              textShadow: color === C.citrus ? `0 0 60px ${C.citrus}aa` : undefined,
            }}
          >
            {ch}
          </span>
        );
      })}
    </div>
  );
};

/* ---------- timeline ---------- */

export const TheAnswer: React.FC = () => {
  const f = useCurrentFrame();
  const converge = lerp(f, 150, 215, 0, 1, Easing.inOut(Easing.cubic));
  const burst = lerp(f, 240, 270, 0, 1, Easing.out(Easing.cubic)) * (1 - lerp(f, 300, 340, 0, 1));
  const coreS = lerp(f, 190, 225, 0, 1) * (1 - lerp(f, 240, 256, 0, 1, Easing.in(Easing.cubic)));
  const flash = interpolate(f, [238, 242, 262], [0, 1, 0], clamp);
  const shake = f > 238 && f < 256 ? (random(`sh${f}`) - 0.5) * 22 * (1 - (f - 238) / 18) : 0;
  const zoom = 1 + lerp(f, 0, 90, 0.08, 0) + lerp(f, 200, 240, 0, 0.12) - lerp(f, 240, 250, 0, 0.12);
  const label = f < 90 ? "INPUT: QUESTIONS" : f < 240 ? "PROCESS: 10 → 1" : f < 380 ? "OUTPUT: ONE NAME" : "YOUR MOVE";
  const answerOut = lerp(f, 372, 384, 0, 1);

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Stage flash={flash} />
      <AbsoluteFill style={{ transform: `translate(${shake}px, ${shake * 0.6}px) scale(${zoom})` }}>
        {f < 110 && <QueryRain out={lerp(f, 80, 105, 0, 1)} />}
        <Slam text="People stopped" at={6} size={120} y={720} outAt={82} />
        <Slam text="searching." at={16} size={150} y={850} italic outAt={82} />

        <Tunnel start={88} />
        <Slam text="10 links" at={96} size={170} y={260} outAt={160} />
        <Slam text="became" at={150} size={110} y={1480} italic outAt={225} />
        <Slam text="ONE answer." at={170} size={150} y={1600} color={C.citrus} outAt={232} />

        {f > 140 && f < 360 && <Particles converge={converge} burst={burst} />}
        <Core s={coreS} spin={f * 3} />

        {f < 386 && <AbsoluteFill style={{ opacity: 1 - answerOut, transform: `scale(${1 + answerOut * 0.2})` }}><AnswerPanel at={252} /></AbsoluteFill>}

        {f >= 384 && (
          <>
            <Assemble text="Be the name" at={386} size={140} y={720} />
            <Assemble text="AI says." at={404} size={190} y={880} italic color={C.citrus} />
            <div style={{ position: "absolute", top: 1170, left: 0, right: 0, textAlign: "center", fontFamily: mono, fontSize: 30, letterSpacing: 4, color: "#ffffffaa", opacity: lerp(f, 436, 450, 0, 1) }}>
              FOLLOW FOR THE AEO PLAYBOOK →
            </div>
          </>
        )}
      </AbsoluteFill>
      <Hud label={label} />
    </AbsoluteFill>
  );
};
