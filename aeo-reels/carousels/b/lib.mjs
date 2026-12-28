// Shared pieces for the bold carousel set. Every carousel is one wide strip (n x 1080), sliced into slides,
// so props can cross the edge between two slides.
import fs from "node:fs";

export const W = 1080, H = 1350;
export const C = {
  paper: "#F6F2EA", paperDeep: "#ECE6DA", card: "#FFFFFF", ink: "#10131C", inkSoft: "#3A3F4E", muted: "#8C90A0", line: "#DDD6C8",
  cobalt: "#3D3BF3", cobaltDeep: "#2C2ACB", cobaltSoft: "#E6E5FF", citrus: "#D9FF43", red: "#E5484D", night: "#0B0D14",
};
export const HANDLE = "@thewebsiteclosers";

const css = `
@font-face{font-family:"Inter Tight";src:url("../../../public/fonts/InterTight-var.woff2") format("woff2");font-weight:100 900}
@font-face{font-family:"Instrument Serif";src:url("../../../public/fonts/InstrumentSerif.woff2") format("woff2");font-style:normal}
@font-face{font-family:"Instrument Serif";src:url("../../../public/fonts/InstrumentSerif-Italic.woff2") format("woff2");font-style:italic}
@font-face{font-family:"JetBrains Mono";src:url("../../../public/fonts/JetBrainsMono-var.woff2") format("woff2");font-weight:100 800}
*{margin:0;padding:0;box-sizing:border-box}
html,body{background:#000}
.strip{position:relative;height:${H}px;overflow:hidden;font-family:"Inter Tight",sans-serif;color:${C.paper};-webkit-font-smoothing:antialiased}
.slide{position:absolute;top:0;width:${W}px;height:${H}px}
.abs{position:absolute}
.mono{font-family:"JetBrains Mono",monospace}
.serif{font-family:"Instrument Serif",serif;font-style:italic;font-weight:400;letter-spacing:0}
.big{font-weight:850;letter-spacing:-.045em;line-height:.88}
.chrome{position:absolute;left:64px;right:64px;top:52px;display:flex;justify-content:space-between;font-weight:600;font-size:34px;line-height:40px;letter-spacing:-.01em}
.hl{background:${C.citrus};color:${C.ink};padding:0 .12em .02em;border-radius:.08em;box-decoration-break:clone;-webkit-box-decoration-break:clone}
`;

// Handle only: Instagram draws its own "1/10" over the top right corner, so that corner stays empty.
export const chrome = (color = C.paper, dim = 0.8) => `<div class="chrome" style="color:${color};opacity:${dim}"><span>${HANDLE}</span></div>`;

/** Last slide. With a word: a comment box with the keyword typed in (only once the DM bot is on). Without: "Link in my bio". */
export const commentBox = (word, { x = 80, y = 800, w = 920, size = 64, h = 148, shadow = "0 0 0 0 transparent" } = {}) => `
<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;border-radius:${h}px;background:${C.card};box-shadow:${shadow};display:flex;align-items:center;padding:0 56px;gap:24px">
  ${word ? `<span style="font-size:${Math.round(size * 0.72)}px;color:#6A6F80;font-weight:450;letter-spacing:-.01em">comment</span>` : ""}
  <span style="font-size:${size}px;font-weight:850;letter-spacing:-.02em;color:${C.ink};background:${C.citrus};border-radius:10px;padding:2px 16px 6px;line-height:1.1">${word || "Link in my bio"}</span>
  ${word ? `<span style="width:6px;height:${Math.round(size * 1.1)}px;background:${C.cobalt};margin-left:-12px"></span>` : ""}
</div>`;
export const sendPill = ({ x, y, label = "Send", bg = C.ink, color = C.paper }) =>
  `<div class="abs" style="left:${x}px;top:${y}px;background:${bg};color:${color};font-weight:750;font-size:44px;letter-spacing:-.01em;border-radius:99px;padding:20px 52px 24px;line-height:1">${label}</div>`;

export const page = ({ id, n, bg, extraCss = "", under = "", slides, over = "" }) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>${id}</title><style>${css}${extraCss}</style></head>
<body data-n="${n}"><div class="strip" id="strip" style="width:${W * n}px;background:${bg}">
${under}
${slides.map((s, i) => `<section class="slide" data-i="${i + 1}" style="left:${i * W}px">${s}</section>`).join("\n")}
${over}
</div></body></html>`;

/** Small seeded generator, so hand-made wobble is the same on every render. */
export const rng = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
export const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Reads playbook/chapters/prompts.md, so slides always show the exact text people get. */
export const readPrompts = () => {
  const md = fs.readFileSync(new URL("../../playbook/chapters/prompts.md", import.meta.url), "utf8");
  const out = {}; let job = "";
  for (const chunk of md.split(/^(?=##+ )/m)) {
    const h2 = chunk.match(/^## (.+)/); if (h2) job = h2[1].trim();
    const m = chunk.match(/^### (\d+)\. (.+)\n/); if (!m) continue;
    out[+m[1]] = { n: +m[1], title: m[2].trim(), job, text: chunk.match(/```text\n([\s\S]*?)```/)[1].trimEnd(), check: chunk.match(/\*\*Check:\*\* (.+)/)[1].trim() };
  }
  return out;
};
