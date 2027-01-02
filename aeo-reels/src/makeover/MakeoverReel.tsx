// Makeover reel: a made-up business's old homepage on a phone, three marked problems, the wipe to the new page, the same spots fixed.
// One JSON per reel in ./data, same beats[].vo and dur shape as the script reels. Its `pages` block is written by sites/capture.py.
import React, { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, Audio, Easing, Img, Loop, OffthreadVideo, Sequence, cancelRender, continueRender, delayRender, getStaticFiles, interpolate, staticFile, useCurrentFrame } from "remotion";
import { ReelScript, beatFrames, reelFrames } from "../engine/ScriptReel";
import { Card, Paper, Part, Scene, Typed, Words, fade, useSpring } from "../lib/kit";
import { C, mono, sans, shadow } from "../lib/theme";

type Box = { x: number; y: number; w: number; h: number; fixed?: boolean };
/** A living first screen: `overs` are its words on a clear background, over a looping video or photos that change color. */
type Hero = { h: number; overs: string[]; video?: string; imgs?: string[] };
/** `live` is a page from public/makeover/live, run by its own seek(); its boxes count from the top of the screen. */
type Page = { live?: string; img: string; theme: string; h: number; spots: Record<string, Box>; bar?: { img: string; h: number }; slider?: { y: number; h: number; imgs: string[] }; hero?: Hero };
type Beat = { k: "hook" | "scroll" | "problem" | "swap" | "hero" | "fix" | "line" | "cta"; vo: string; lines?: { parts: Part[]; size?: number; at?: number }[]; spot?: string; label?: string; to?: number; go?: number };
export type Makeover = { id: string; title: string; tag: string; caption: string; site: string; pages: { before: Page; after: Page }; beats: Beat[]; dur: number[] };

const frames = (s: Makeover) => beatFrames(s as unknown as ReelScript);
export const makeoverFrames = (s: Makeover) => reelFrames(s as unknown as ReelScript);

// Phone screen in css px. The page sits under the status bar.
const SW = 390, SH = 844, TOP = 54, VIEW = SH - TOP;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = Easing.bezier(0.7, 0, 0.16, 1);
const MOVE = 27; // frames a camera move takes
const OPEN = [28, 50]; // the reel opens on the finished page, then the handle drags the old one back over it

/** Camera: screen point (u, v) sits at canvas point (cx, cy), at z canvas px per css px, with the page scrolled by `scroll`. */
type Cam = { u: number; v: number; z: number; cx: number; cy: number; scroll: number };
const REST: Cam = { u: SW / 2, v: 0, z: 1.66, cx: 540, cy: 556, scroll: 0 };
const mix = (a: Cam, b: Cam, t: number): Cam => {
  const l = (p: number, q: number) => p + (q - p) * t;
  return { u: l(a.u, b.u), v: l(a.v, b.v), z: a.z * (b.z / a.z) ** t, cx: l(a.cx, b.cx), cy: l(a.cy, b.cy), scroll: l(a.scroll, b.scroll) };
};
/** 0 to 1 in n thumb swipes: each one starts fast and coasts to a stop. */
const flicks = (t: number, n: number) => Array.from({ length: n }, (_, j) => Easing.bezier(0.3, 0.25, 0.1, 1)(clamp(t * n - j)) / n).reduce((a, b) => a + b, 0);
const barLift = (scroll: number) => clamp((scroll - 330) / 90); // the sticky bar arrives once the hero button has scrolled away
/** Where a marked box starts on the phone screen, whatever the scroll. */
const boxTop = (p: Page, b: Box, scroll: number) => (p.live ? b.y - (b.fixed ? 0 : scroll) : b.fixed ? SH - p.bar!.h * barLift(scroll) + b.y : TOP + b.y - scroll);

const pageOf = (s: Makeover, b: Beat) => (b.k === "problem" ? s.pages.before : s.pages.after);

/** The shot a beat holds, `f` frames into it. */
const shot = (s: Makeover, b: Beat, f: number, len: number): Cam => {
  const push = 1 + 0.00022 * f;
  if (b.k === "scroll") return { ...REST, scroll: b.to! * (s.pages.before.h - VIEW) * flicks(clamp((f - 10) / (len * 0.78)), 3) };
  const live = s.pages.after.live ? s.pages.after.h - SH : 0; // how far the live page scrolls
  if (b.k === "line") { // the rest of the new site goes by under the card
    const from = live ? shot(s, s.beats[s.beats.indexOf(b) - 1], 1e4, 200).scroll : 0;
    return { ...REST, cy: 912, scroll: from + (live - from) * Easing.inOut(Easing.quad)(clamp((f - MOVE) / (len - MOVE - 10))) };
  }
  if (b.k === "cta") return { ...REST, z: 1.12, cx: 786, cy: 800 };
  if (b.k === "hook") return { ...REST, z: REST.z * push * (1 + 0.3 * (1 - Easing.out(Easing.cubic)(clamp(f / 26)))) };
  if (!b.spot) return { ...REST, z: REST.z * push };
  const p = pageOf(s, b), box = p.spots[b.spot];
  if (p.live && box.fixed) return { u: SW / 2, v: box.y + box.h / 2, z: 1.9, cx: 540, cy: 1420, scroll: live * 0.58 * Easing.bezier(0.4, 0, 0.6, 1)(clamp((f - MOVE + 8) / (len - MOVE - 4))) }; // the whole site goes by, the button stays
  const scroll = p.live ? (box.y + box.h < SH - 40 ? 0 : box.y + box.h / 2 - 400) : box.fixed ? 430 + 1250 * flicks(clamp((f - MOVE) / (len - MOVE)), 2) : clamp(box.y + box.h / 2 - 330, 0, p.h - VIEW);
  return { u: box.x + box.w / 2, v: boxTop(p, box, scroll) + box.h / 2, z: Math.min(850 / box.w, 960 / box.h, 3.6) * push, cx: 510, cy: box.fixed ? 1060 : 800, scroll };
};

const LIFT = 150; // the footage sits this much higher than the screen, so its subject clears the headline
const HOLD = 40, POUR = 26; // frames a photo holds, and frames the next one takes to pour down over it
const HeroShot: React.FC<{ hero: Hero; scroll: number; since: number }> = ({ hero, scroll, since }) => {
  const imgs = hero.imgs ?? [], n = Math.max(imgs.length, 1), t = Math.max(0, since - 30);
  const at = Math.floor(t / (HOLD + POUR)), pour = n > 1 ? ease(clamp((t % (HOLD + POUR) - HOLD) / POUR)) : 0, cur = at % n, next = (cur + 1) % n;
  const box: React.CSSProperties = { position: "absolute", left: 0, top: 0, width: SW, height: TOP + hero.h, objectFit: "cover" };
  const zoom = (k: number) => `scale(${1.03 + 0.0007 * (t - k * (HOLD + POUR) + HOLD + POUR)})`;
  return (
    <div style={{ ...box, top: -scroll, overflow: "hidden" }}>
      {hero.video && <Loop durationInFrames={478}><OffthreadVideo src={staticFile(`makeover/${hero.video}`)} muted style={{ ...box, top: -LIFT, objectPosition: "42% 50%", transform: `scale(${1 + 0.0009 * Math.min(t, 420)})`, transformOrigin: "35% 62%" }} /></Loop>}
      {imgs.length > 0 && <Img src={staticFile(`makeover/${imgs[cur]}`)} style={{ ...box, transform: zoom(at) }} />}
      {pour > 0 && <Img src={staticFile(`makeover/${imgs[next]}`)} style={{ ...box, transform: zoom(at + 1), maskImage: `linear-gradient(#000 ${pour * 130 - 30}%, transparent ${pour * 130}%)` }} />}
      <div style={{ ...box, height: 210, background: "linear-gradient(rgba(16,13,10,.5), transparent)" }} />
      {hero.overs.map((o, i) => <Img key={o} src={staticFile(`makeover/${o}`)} style={{ position: "absolute", left: 0, top: TOP, width: SW, opacity: i === cur ? (pour < 0.45 ? 1 : 0) : i === next && pour >= 0.45 ? 1 : 0 }} />)}
    </div>
  );
};

type LiveWindow = Window & { live: { ready: Promise<void>; seek: (t: number, scroll: number, go: number) => Promise<void> } };
/** The real page in a frame. Every reel frame waits until the page has drawn that moment. */
const Live: React.FC<{ src: string; t: number; go: number; scroll: number }> = ({ src, t, go, scroll }) => {
  const ref = useRef<HTMLIFrameElement>(null), [up, setUp] = useState(false);
  const [boot] = useState(() => delayRender(`open ${src}`));
  useLayoutEffect(() => {
    if (!up) return;
    const h = delayRender(`draw ${src}`), w = ref.current!.contentWindow as LiveWindow;
    let off = false; const done = () => { if (!off) { off = true; continueRender(h); } };
    w.live.seek(t, scroll, go).then(() => requestAnimationFrame(() => requestAnimationFrame(done)), cancelRender);
    return done;
  }, [up, t, scroll, go, src]);
  return <iframe ref={ref} src={staticFile(`makeover/live/${src}/index.html`)} style={{ position: "absolute", left: 0, top: 0, width: SW, height: SH, border: 0 }} scrolling="no"
    onLoad={() => (ref.current!.contentWindow as LiveWindow).live.ready.then(() => { setUp(true); continueRender(boot); }, cancelRender)} />;
};

const Page: React.FC<{ p: Page; scroll: number; clip?: string; tick: number; since?: number; go?: number }> = ({ p, scroll, clip, tick, since = 0, go = 0 }) => {
  const dark = parseInt(p.theme.slice(1, 3), 16) < 128;
  const ink = dark ? "#fff" : "#0b0b0b";
  const n = p.slider?.imgs.length ?? 1, turn = Math.floor(tick / 78), slid = ease(clamp(((tick % 78) - 64) / 14));
  return (
    <div style={{ position: "absolute", inset: 0, clipPath: clip, background: p.theme }}>
      {p.live ? <Live src={p.live} t={since / 30} go={go} scroll={scroll} /> : <Img src={staticFile(`makeover/${p.img}`)} style={{ position: "absolute", left: 0, top: TOP - scroll, width: SW }} />}
      {p.hero && <HeroShot hero={p.hero} scroll={scroll} since={since} />}
      {p.slider && (
        <div style={{ position: "absolute", left: 0, top: TOP + p.slider.y - scroll, width: SW, height: p.slider.h, overflow: "hidden" }}>
          {p.slider.imgs.map((src, i) => {
            const at = (i - (turn % n) + n) % n; // 0 is on screen, 1 comes in next
            return <Img key={src} src={staticFile(`makeover/${src}`)} style={{ position: "absolute", top: 0, left: 0, width: SW, transform: `translateX(${at === 0 ? -slid * SW : at === 1 ? (1 - slid) * SW : SW}px)` }} />;
          })}
        </div>
      )}
      {p.bar && <Img src={staticFile(`makeover/${p.bar.img}`)} style={{ position: "absolute", left: 0, top: SH - p.bar.h * barLift(scroll), width: SW }} />}
      <div style={{ position: "absolute", left: 0, top: 0, width: SW, height: TOP, color: ink }}>
        <div style={{ position: "absolute", inset: 0, background: p.theme, opacity: p.live ? 0 : p.hero ? clamp((scroll - 6) / 50) : 1 }} />
        <div style={{ position: "absolute", left: 50, top: 17, fontFamily: sans, fontWeight: 650, fontSize: 17, letterSpacing: "-0.02em" }}>9:41</div>
        <svg width={76} height={14} viewBox="0 0 76 14" style={{ position: "absolute", right: 26, top: 21 }} fill={ink}>
          {[4, 6.5, 9, 12].map((h, i) => <rect key={h} x={i * 4.8} y={12.5 - h} width={3.2} height={h} rx={0.9} />)}
          <path d="M33 2.2c2.7 0 5.1 1 6.9 2.7l-1.3 1.4A8 8 0 0 0 33 4.1a8 8 0 0 0-5.6 2.2l-1.3-1.4A10 10 0 0 1 33 2.2Zm0 3.8c1.6 0 3.1.6 4.2 1.6l-1.4 1.5A4 4 0 0 0 33 8a4 4 0 0 0-2.8 1.1l-1.4-1.5A6 6 0 0 1 33 6Zm0 3.8c.6 0 1.1.2 1.5.6L33 12l-1.5-1.6c.4-.4.9-.6 1.5-.6Z" />
          <rect x={48.6} y={1.1} width={22.8} height={11.3} rx={3.4} fill="none" stroke={ink} strokeOpacity={0.4} />
          <rect x={50.2} y={2.7} width={17} height={8.1} rx={2} /><rect x={72.6} y={4.8} width={1.5} height={4} rx={0.75} fillOpacity={0.45} />
        </svg>
      </div>
    </div>
  );
};

/** The phone: brushed metal rim, thin black border, side buttons, a soft shadow on the paper. */
const Phone: React.FC<{ cam: Cam; children: React.ReactNode }> = ({ cam, children }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: SW, height: SH, transformOrigin: "0 0", transform: `translate(${cam.cx - cam.u * cam.z}px, ${cam.cy - cam.v * cam.z}px) scale(${cam.z})` }}>
    {[[-15.8, 128, 26], [-15.8, 182, 50], [-15.8, 244, 50], [SW + 11.8, 206, 82]].map(([left, top, height]) => <div key={`${left}${top}`} style={{ position: "absolute", left, top, height, width: 4, borderRadius: 1.5, background: "linear-gradient(#6d6963, #a8a39c 12%, #98938c 88%, #57534e)" }} />)}
    <div style={{ position: "absolute", inset: -13.5, borderRadius: 66, background: "linear-gradient(97deg, #7d7871, #dedad4 1.5%, #a09b94 3.5%, #8c8780 30%, #b9b4ad 62%, #97928b 96.5%, #e4e0da 98.5%, #7a756f)", boxShadow: "0 1px 1px rgba(16,19,28,.5), 0 10px 18px -4px rgba(16,19,28,.28), 0 46px 60px -22px rgba(16,19,28,.42)" }} />
    <div style={{ position: "absolute", inset: -11, borderRadius: 63, background: "#050506", boxShadow: "inset 0 0 0 .8px #2c2b2a, 0 0 0 .6px rgba(0,0,0,.45)" }} />
    <div style={{ position: "absolute", inset: 0, borderRadius: 53, overflow: "hidden", background: "#000" }}>
      {children}
      <div style={{ position: "absolute", left: 133, top: 11, width: 124, height: 36, borderRadius: 20, background: "#000" }}><div style={{ position: "absolute", right: 11, top: 12, width: 12, height: 12, borderRadius: 12, background: "radial-gradient(circle at 40% 35%, #29315a, #0b0d18 60%, #000)" }} /></div>
      <div style={{ position: "absolute", left: 126, bottom: 8, width: 138, height: 5, borderRadius: 5, background: "#fff", mixBlendMode: "difference" }} />
    </div>
  </div>
);

/** Corner brackets drawn on the canvas from the same camera as the page, so they stay on the spot while everything moves. */
const Marker: React.FC<{ cam: Cam; p: Page; box: Box; from: number; to: number; label: string; badge: string; bad: boolean }> = ({ cam, p, box, from, to, label, badge, bad }) => {
  const frame = useCurrentFrame();
  const inn = useSpring(from, 15), tag = useSpring(from + 9, 15);
  const o = Math.min(clamp((frame - from) / 5), 1 - clamp((frame - to) / 7));
  if (o <= 0) return null;
  const gap = 18 + (1 - inn) * 46, y0 = cam.cy + (boxTop(p, box, cam.scroll) - cam.v) * cam.z, x0 = cam.cx + (box.x - cam.u) * cam.z;
  const l = x0 - gap, t = y0 - gap, r = x0 + box.w * cam.z + gap, b = y0 + box.h * cam.z + gap, a = Math.min(58, (b - t) * 0.3);
  const d = `M${l} ${t + a}V${t}H${l + a}M${r - a} ${t}H${r}V${t + a}M${r} ${b - a}V${b}H${r - a}M${l + a} ${b}H${l}V${b - a}`;
  const below = b + 40 + 112 < 1490;
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }} fill="none" strokeLinecap="square"><path d={d} stroke="#fff" strokeWidth={16} /><path d={d} stroke={C.cobalt} strokeWidth={9} /></svg>
      <div style={{ position: "absolute", left: 40, width: 940, top: below ? b + 40 : t - 40 - 112, display: "flex", justifyContent: "center", opacity: tag, transform: `translateY(${(1 - tag) * (below ? -34 : 34)}px)` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20, height: 112, padding: "0 40px 0 24px", background: C.card, borderRadius: 24, boxShadow: "0 24px 50px -14px rgba(16,19,28,.55), 0 2px 0 rgba(16,19,28,.08)", whiteSpace: "nowrap", fontFamily: sans, fontWeight: 800, fontSize: 54, letterSpacing: "-0.03em", wordSpacing: "0.09em", color: C.ink }}>
          <div style={{ width: 66, height: 66, borderRadius: 66, display: "grid", placeItems: "center", background: bad ? C.red : C.cobalt, color: "#fff", fontFamily: mono, fontSize: 38, fontWeight: 700, letterSpacing: 0 }}>
            {bad ? badge : <svg width={38} height={38} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round"><path d="m4.5 12.8 5 5L19.5 6.8" strokeDasharray={26} strokeDashoffset={26 * (1 - tag)} /></svg>}
          </div>
          {label.replace(/'/g, "’")}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Chip: React.FC<{ children: string; bg: string; fg: string }> = ({ children, bg, fg }) => (
  <div style={{ background: bg, color: fg, fontFamily: mono, fontWeight: 700, fontSize: 34, lineHeight: 1, padding: "13px 20px 14px", borderRadius: 10, boxShadow: `0 0 0 3px rgba(255,255,255,.92), ${shadow}` }}>{children}</div>
);

const curl = (parts: Part[]) => parts.map((p) => ({ ...p, t: p.t.replace(/'/g, "’") }));

export const MakeoverReel: React.FC<{ script: Makeover }> = ({ script: s }) => {
  const frame = useCurrentFrame();
  const fr = frames(s), starts = fr.map((_, i) => fr.slice(0, i).reduce((a, b) => a + b, 0));
  const cur = Math.max(0, starts.filter((x) => x <= frame).length - 1);
  const camOf = (i: number) => shot(s, s.beats[i], frame - starts[i], fr[i]);
  const cam = cur === 0 ? camOf(0) : mix(camOf(cur - 1), camOf(cur), ease(clamp((frame - starts[cur]) / MOVE)));

  // The wipe: a handle comes in from the right, waits at the middle so both pages can be compared, then finishes.
  const swap = s.beats.findIndex((b) => b.k === "swap"), q = (frame - starts[swap]) / fr[swap];
  const wipe = cur === 0 ? interpolate(frame, OPEN, [0, 1], { easing: ease, extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : interpolate(q, [0.26, 0.45, 0.6, 0.84], [1, 0.52, 0.48, 0], { easing: ease, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const hero = s.beats.findIndex((b) => b.k === "hero"), go = cur === 0 ? s.beats[0].go ?? 99 : hero < 0 ? 0 : (starts[hero] - starts[swap]) / 30 + s.beats[hero].go!; // when the opening film is let go
  const cta = s.beats.length - 1, both = ease(clamp((frame - starts[cta] - 4) / MOVE));

  const b = s.beats[cur], spotP = b.spot ? pageOf(s, b) : null;
  const dim = b.spot && !(spotP!.live && spotP!.spots[b.spot].fixed) ? (spotP!.live ? 0.28 : 0.5) * fade(frame, starts[cur] + MOVE - 8, starts[cur] + MOVE + 8) * (1 - clamp((frame - starts[cur] - fr[cur] + 5) / 5)) : 0;
  const scrollT = b.k === "scroll" ? clamp((frame - starts[cur] - 10) / (fr[cur] * 0.78)) * 3 : 3;
  const touch = (scrollT % 1) * 3.2; // the thumb is down for the first third of each swipe
  const spoken = new Set(getStaticFiles().map((f) => f.src.split("/reels/")[1])); // voice plays as soon as the voice script has made it

  return (
    <Paper>
      {both > 0 && <Phone cam={{ ...REST, z: 1.12, cx: 294 - (1 - both) * 620, cy: 800 }}><Page p={s.pages.before} scroll={0} tick={frame} /></Phone>}
      <Phone cam={cam}>
        {wipe > 0 && <Page p={s.pages.before} scroll={cam.scroll} tick={frame} />}
        {wipe < 1 && <Page p={s.pages.after} scroll={cam.scroll} clip={`inset(0 0 0 ${wipe * 100}%)`} tick={frame} since={cur === 0 ? frame + (s.pages.after.live ? 0 : 60) : frame - starts[swap]} go={go} />}
        {spotP && dim > 0 && <div style={{ position: "absolute", left: b.spot ? spotP.spots[b.spot].x - 5 : 0, top: boxTop(spotP, spotP.spots[b.spot!], cam.scroll) - 5, width: spotP.spots[b.spot!].w + 10, height: spotP.spots[b.spot!].h + 10, borderRadius: 4, boxShadow: `0 0 0 3000px rgba(11,13,20,${dim})` }} />}
        {scrollT < 3 && touch < 1.3 && <div style={{ position: "absolute", left: 268, top: 610 - 260 * Easing.out(Easing.quad)(clamp(touch)), width: 46, height: 46, borderRadius: 46, background: "rgba(16,19,28,.34)", border: "2px solid rgba(255,255,255,.85)", boxShadow: "0 3px 10px rgba(0,0,0,.35)", opacity: Math.min(clamp(touch * 6), clamp((1.3 - touch) * 4)) }} />}
        {wipe > 0 && wipe < 1 && (
          <div style={{ position: "absolute", left: wipe * SW - 2.5, top: 0, width: 5, height: SH, background: C.cobalt, boxShadow: "0 0 14px rgba(16,19,28,.45)" }}>
            <div style={{ position: "absolute", left: -24.5, top: 392, width: 54, height: 54, borderRadius: 54, background: C.cobalt, display: "grid", placeItems: "center", boxShadow: "0 4px 16px rgba(16,19,28,.5)" }}><svg width={30} height={20} viewBox="0 0 30 20" fill="none" stroke="#fff" strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round"><path d="M10 3 3 10l7 7M20 3l7 7-7 7" /></svg></div>
          </div>
        )}
      </Phone>

      {s.beats.map((x, i) => {
        if (!x.spot) return null;
        const p = pageOf(s, x), nth = s.beats.slice(0, i + 1).filter((y) => y.k === x.k).length;
        return <Marker key={i} cam={cam} p={p} box={p.spots[x.spot]} from={starts[i] + MOVE - 6} to={starts[i] + fr[i]} label={x.label!} badge={String(nth)} bad={x.k === "problem"} />;
      })}

      {s.beats.map((x, i) => x.lines && x.k !== "line" && x.k !== "cta" && (
        <Scene key={i} from={i === 0 ? -20 : starts[i]} to={starts[i] + fr[i] - 5}>
          <div style={{ position: "absolute", left: 60, right: 60, top: 312 }}>{x.lines.map((l, j) => <Words key={j} parts={curl(l.parts)} size={l.size ?? 92} lh={1.06} delay={i === 0 ? l.at ?? -40 : starts[i] + 6 + j * 9} />)}</div>
        </Scene>
      ))}

      {s.beats.map((x, i) => x.k === "line" && (
        <Scene key={i} from={starts[i] + 6} to={starts[i] + fr[i] - 5}>
          <div style={{ position: "absolute", left: 70, width: 900, top: 356 }}>
            <Card style={{ padding: "64px 52px 50px", borderRadius: 34 }}>
              <div style={{ position: "absolute", left: 48, top: -30, background: C.ink, color: "#fff", fontFamily: sans, fontWeight: 700, fontSize: 38, letterSpacing: "-0.02em", padding: "10px 26px 12px", borderRadius: 14 }}>Say this to the owner</div>
              {x.lines!.map((l, j) => <Words key={j} parts={curl(l.parts)} size={l.size ?? 68} lh={1.14} align="left" delay={starts[i] + Math.round(fr[i] * 0.2)} stagger={6} />)}
            </Card>
          </div>
        </Scene>
      ))}

      {s.beats.map((x, i) => x.k === "cta" && (
        <Scene key={i} from={starts[i] + 4} to={makeoverFrames(s) + 20}>
          <div style={{ position: "absolute", left: 60, right: 60, top: 312 }}>{x.lines!.map((l, j) => <Words key={j} parts={curl(l.parts)} size={l.size ?? 92} lh={1.06} delay={starts[i] + 8 + j * 9} />)}</div>
          <div style={{ position: "absolute", left: 190, width: 700, top: 552, boxSizing: "border-box", background: C.card, borderRadius: 999, boxShadow: shadow, padding: "26px 44px", display: "flex", justifyContent: "center", alignItems: "center", gap: 18, opacity: fade(frame, starts[i] + 24, starts[i] + 34) }}>
            <div style={{ fontFamily: sans, fontSize: 46, color: C.inkSoft }}>link in bio:</div><Typed text="**playbook**" start={starts[i] + 34} size={50} cps={9} />
          </div>
        </Scene>
      ))}

      <div style={{ position: "absolute", left: 60, top: 226, display: "flex", gap: 12 }}>
        <Chip bg={C.citrus} fg={C.ink}>{s.tag}</Chip>
        {both === 0 && (wipe > 0.5 ? <Chip bg={C.ink} fg="#fff">BEFORE</Chip> : <Chip bg={C.cobalt} fg="#fff">AFTER</Chip>)}
      </div>

      {s.beats.map((x, i) => (
        <React.Fragment key={i}>
          {spoken.has(`${s.id}/vo/${String(i + 1).padStart(2, "0")}.wav`) && <Sequence from={starts[i] + 2}><Audio src={staticFile(`reels/${s.id}/vo/${String(i + 1).padStart(2, "0")}.wav`)} /></Sequence>}
          {i > 0 && <Sequence from={starts[i]} durationInFrames={30}><Audio src={staticFile("sfx/swipe.wav")} volume={0.14} /></Sequence>}
          {x.spot && <Sequence from={starts[i] + MOVE - 6} durationInFrames={20}><Audio src={staticFile("sfx/click.wav")} volume={0.16} /></Sequence>}
          {i === 0 && <Sequence from={OPEN[0]} durationInFrames={45}><Audio src={staticFile("sfx/whoosh.wav")} volume={0.2} /></Sequence>}
          {x.k === "swap" && <Sequence from={starts[i] + Math.round(fr[i] * 0.6)} durationInFrames={45}><Audio src={staticFile("sfx/whoosh.wav")} volume={0.2} /></Sequence>}
          {x.k === "cta" && <Sequence from={starts[i] + 34} durationInFrames={30}><Audio src={staticFile("sfx/typing.wav")} volume={0.14} /></Sequence>}
        </React.Fragment>
      ))}
    </Paper>
  );
};
