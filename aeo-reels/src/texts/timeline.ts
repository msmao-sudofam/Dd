// Turns a text-thread script into exact times. No React here, so validate.mjs checks the same numbers the reel plays.
// Scripts hold words only. Never write times in the JSON.
export const FPS = 30;
export const CPS = 16; // reading speed, characters a second
export const BEAT = 0.35; // breath after every message
export const END = 2.6; // end card, seconds

export type Part = { t: string; style?: "serif" | "hl" };
export type Beat =
  | { k: "owner"; text: string; mood: number; turn?: true; react?: "heart" | "!!" | "HA" | "OK"; pause?: number }
  | { k: "me"; text: string; win?: string }
  | { k: "draft"; text: string }
  | { k: "day"; text: string };
export type Script = {
  id: string; situation: string; headline: Part[]; owner: { name: string; trade: string };
  before?: string; beats: Beat[]; end: Part[]; caption: string;
};
export type Item = { kind: "owner" | "me" | "day"; text: string; at: number; first?: boolean; old?: boolean; label?: string; labelAt?: number; react?: string; reactAt?: number; seenAt?: number };
export type Typing = { text: string; from: number; typed: number; hold: number; to: number; draft: boolean };

export const CTA = "Free playbook: link in my bio";
export const plain = (p: Part[]) => p.map((x) => x.t).join(" ");
export const read = (s: string) => s.length / CPS + BEAT;

export const timeline = (s: Script) => {
  const items: Item[] = [], typing: Typing[] = [], dots: { from: number; to: number }[] = [], mood: { at: number; v: number }[] = [];
  if (s.before) items.push({ kind: "me", text: s.before, at: -9, old: true });
  let t = 0, turn = 0, lastAt = 0;
  s.beats.forEach((b, i) => {
    if (b.k === "owner") {
      const me = items.filter((x) => x.kind === "me").at(-1);
      if (i > 0 && me && !me.old && s.beats[i - 1].k === "me") me.seenAt = me.at + 0.7;
      if (b.react && me) { me.react = b.react; me.reactAt = t; t += 0.55; }
      if (b.pause) { dots.push({ from: t, to: t + b.pause * 0.45 }); t += b.pause; } // dots start, stop, start again
      if (i > 0) dots.push({ from: Math.max(lastAt + 0.5, t - 0.9), to: t });
      items.push({ kind: "owner", text: b.text, at: i ? t : -9, first: i === 0 });
      mood.push({ at: i ? t + 0.15 : 0.1, v: b.mood });
      if (b.turn) turn = t + 0.9;
      lastAt = t;
      t += i ? read(b.text) : Math.max(read(b.text), (plain(s.headline).length + b.text.length) / 25 + 0.2);
    } else if (b.k === "me") {
      const typed = t + Math.max(0.5, b.text.length / 45), at = typed + 0.12;
      typing.push({ text: b.text, from: t, typed, hold: at, to: at, draft: false });
      const it: Item = { kind: "me", text: b.text, at };
      t = at + read(b.text);
      if (b.win) { it.label = b.win; it.labelAt = at + (b.text.length / CPS) * 0.75; t = Math.max(t, it.labelAt + read(b.win)); }
      items.push(it);
      lastAt = at;
    } else if (b.k === "draft") {
      const typed = t + b.text.length / CPS, hold = typed + 0.6, to = hold + b.text.length / 55;
      typing.push({ text: b.text, from: t, typed, hold, to, draft: true });
      t = to + 0.2;
    } else { items.push({ kind: "day", text: b.text, at: t }); mood.push({ at: t, v: 0.04 }); lastAt = t; t += read(b.text); }
  });
  const end = t + 0.25;
  return { items, typing, dots, mood, turn, end, total: end + END, frames: Math.round((end + END) * FPS) };
};
