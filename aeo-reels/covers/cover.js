// Runs inside the browser page. draw(cover, groundName, index) fills the 1080x1920 SVG with one cover.
// Main content stays between y 400 and y 1540: Instagram's 3:4 grid crop is y 240 to 1680, and its own icons sit top-right and bottom-left.
const G = {
  paper: { bg: "#F6F2EA", fg: "#10131C", soft: "#DDD6C8", obj: "#10131C", objFg: "#F6F2EA", shade: "#DDD6C8", acc: "#3D3BF3", accFg: "#FFFFFF", bad: "#E5484D", them: "#FFFFFF", themFg: "#10131C", body: "#10131C", num: "#3D3BF3" },
  ink: { bg: "#10131C", fg: "#F6F2EA", soft: "#3A3F4E", obj: "#F6F2EA", objFg: "#10131C", shade: "#3A3F4E", acc: "#3D3BF3", accFg: "#FFFFFF", bad: "#E5484D", them: "#F6F2EA", themFg: "#10131C", body: "#3A3F4E", num: "#F6F2EA" },
  cobalt: { bg: "#3D3BF3", fg: "#FFFFFF", soft: "#6967F6", obj: "#F6F2EA", objFg: "#10131C", shade: "#2826BE", acc: "#10131C", accFg: "#FFFFFF", bad: "#10131C", them: "#F6F2EA", themFg: "#10131C", body: "#10131C", num: "#FFFFFF" },
};
const RED = "#E5484D", HL = "#D9FF43", INK = "#10131C", LINE = "#DDD6C8", WHITE = "#FFFFFF", COBALT = "#3D3BF3";
const F = {
  black: { fam: "Inter Tight", w: 900, ls: -0.035, cap: 0.727 },
  sans: { fam: "Inter Tight", w: 850, ls: -0.035, cap: 0.727 },
  serif: { fam: "Instrument Serif", w: 400, ls: -0.012, cap: 0.7, it: "italic" },
};
const ctx = document.createElement("canvas").getContext("2d");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const wid = (s, f, size = 100) => { ctx.font = `${f.it || "normal"} ${f.w} 100px "${f.fam}"`; ctx.letterSpacing = `${f.ls * 100}px`; return (ctx.measureText(s).width - f.ls * 100) * size / 100; };
const parse = (l) => l.split(/(~[^~]+~|\*[^*]+\*)/g).filter(Boolean).map((t) => t[0] === "~" ? { t: t.slice(1, -1), k: "x" } : t[0] === "*" ? { t: t.slice(1, -1), k: "h" } : { t });
const plain = (l) => l.replace(/[~*]/g, "");
const T = (s, x, y, size, f, fill, extra = "") => `<text x="${x}" y="${y}" xml:space="preserve" style="font-family:'${f.fam}';font-weight:${f.w};font-style:${f.it || "normal"};font-size:${size}px;letter-spacing:${f.ls}em" fill="${fill}" ${extra}>${esc(s)}</text>`;
const R = (x, y, w, h, r, fill, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`;
const rot = (d, x, y, inner) => `<g transform="rotate(${d} ${x} ${y})">${inner}</g>`;

/** One line of tokens at a baseline. Struck words get a bar on top, highlighted words a citrus block behind. */
function line(tokens, x, y, size, f, g, o = {}) {
  let cx = x, back = "", mid = "", top = "";
  const cap = f.cap * size;
  tokens.forEach((k, i) => {
    const w = wid(k.t, f, size);
    if (k.k === "h") back += R(cx - size * 0.05, y - cap - size * 0.075, wid(k.t.trim(), f, size) + size * 0.1, cap + size * 0.15, size * 0.05, HL);
    mid += T(k.t, cx, y, size, f, k.k === "h" ? INK : o.fill || g.fg);
    if (k.k === "x") top += rot(-3.2, cx + w / 2, y - cap / 2, R(cx - size * 0.09, y - cap / 2 - size * 0.065, w + size * 0.18, size * 0.13, size * 0.02, o.bar || g.bad));
    cx += w + f.ls * size;
  });
  return back + mid + top;
}
/** Text block, one size for all lines. y is the cap top of the first line (or, with fromBottom, the last baseline). */
function block(text, { x = 64, y, w = 952, max = 220, maxH = 9999, lh = 0.98, f = F.sans, g, fill, bar, fromBottom, center, upper }) {
  const L = text.split("|").map((l) => (upper ? l.toUpperCase() : l));
  let s = max;
  for (const l of L) s = Math.min(s, (w / wid(plain(l), f)) * 100);
  s = Math.min(s, maxH / (f.cap + lh * (L.length - 1)));
  const h = s * (f.cap + lh * (L.length - 1));
  const y0 = fromBottom ? y - h + f.cap * s : y + f.cap * s;
  const out = L.map((l, i) => line(parse(l), center ? x + (w - wid(plain(l), f, s)) / 2 : x, y0 + i * lh * s, s, f, g, { fill, bar })).join("");
  return { out, s, h, top: y0 - f.cap * s, bottom: y0 + lh * s * (L.length - 1) };
}
/** Chat bubble with one tight corner. */
const bub = (x, y, w, h, side, fill, r = 72) => {
  const a = Math.min(r, h / 2), bl = side === "l" ? 14 : a, br = side === "r" ? 14 : a;
  return `<path d="M${x + a} ${y}H${x + w - a}Q${x + w} ${y} ${x + w} ${y + a}V${y + h - br}Q${x + w} ${y + h} ${x + w - br} ${y + h}H${x + bl}Q${x} ${y + h} ${x} ${y + h - bl}V${y + a}Q${x} ${y} ${x + a} ${y}Z" fill="${fill}"/>`;
};
/** Bubble sized to its message. Returns the svg and where it ends. */
function msg(text, { y, side = "l", max = 190, fill, color, g, bar, shade, maxW = 800, edge = 56 }) {
  const probe = block(text, { x: 0, y: 0, w: maxW, max, g, lh: 1.04 });
  const L = text.split("|"), tw = Math.max(...L.map((l) => wid(plain(l), F.sans, probe.s)));
  const px = probe.s * 0.36, py = probe.s * 0.4, w = tw + px * 2, h = probe.h + py * 2;
  const x = side === "l" ? edge : 1080 - edge - w;
  const t = block(text, { x: x + px, y: y + py, w: maxW, max: probe.s, g, lh: 1.04, fill: color, bar });
  return { out: (shade ? bub(x + 14, y + 18, w, h, side, shade) : "") + bub(x, y, w, h, side, fill) + t.out, x, y, w, h, bottom: y + h, s: probe.s };
}
const dots = (cx, cy, r, gap, fill) => [-1, 0, 1].map((i) => `<circle cx="${cx + i * gap}" cy="${cy}" r="${r}" fill="${fill}"/>`).join("");
const cross = (cx, cy, s, col, w) => `<path d="M${cx - s} ${cy - s}L${cx + s} ${cy + s}M${cx + s} ${cy - s}L${cx - s} ${cy + s}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
const check = (cx, cy, s, col, w) => `<path d="M${cx - s} ${cy + s * 0.05}L${cx - s * 0.25} ${cy + s * 0.75}L${cx + s} ${cy - s * 0.7}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
const star = (cx, cy, r, fill, stroke = "none", sw = 0) => { let p = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.45 : r; p += `${i ? "L" : "M"}${(cx + Math.cos(a) * q).toFixed(1)} ${(cy + Math.sin(a) * q).toFixed(1)}`; } return `<path d="${p}Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`; };
const mail = (x, y, w, h, fill, lineCol) => R(x, y, w, h, 16, fill) + `<path d="M${x + 14} ${y + 16}L${x + w / 2} ${y + h * 0.6}L${x + w - 14} ${y + 16}" stroke="${lineCol}" stroke-width="10" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`;
const miniSite = (x, y, w, h, fill, bar, hero) => R(x, y, w, h, 24, fill) + [0, 1, 2].map((i) => `<circle cx="${x + 30 + i * 26}" cy="${y + 30}" r="8" fill="${bar}"/>`).join("") + R(x + 22, y + 58, w - 44, h * 0.34, 12, hero) + R(x + 22, y + h * 0.34 + 84, w - 80, 20, 10, bar) + R(x + 22, y + h * 0.34 + 120, w - 120, 20, 10, bar) + R(x + 22, y + h - 76, w * 0.5, 48, 24, hero);

const LAYOUT = {
  strike(c, g) {
    const L = c.text.split("|").map((l) => l.toUpperCase()), f = F.black, gap = 46;
    let sz = L.map((l) => Math.min(500, (948 / wid(plain(l), f)) * 100));
    const tot = (z) => z.reduce((a, b) => a + b * f.cap, 0) + gap * (L.length - 1);
    if (tot(sz) > 1100) { const k = (1100 - gap * (L.length - 1)) / (tot(sz) - gap * (L.length - 1)); sz = sz.map((s) => s * k); }
    let y = 978 - tot(sz) / 2, out = "";
    L.forEach((l, i) => { y += sz[i] * f.cap; out += line(parse(l), 64, y, sz[i], f, g); y += gap; });
    return out;
  },
  quote(c, g, i) {
    const blank = c.mode === "blank", f = F.serif, side = i % 2 ? 1 : -1;
    const n = c.text.split("|").length;
    if (blank) {
      const t = block(c.text, { y: 1530, fromBottom: true, g, max: 250, f: F.black, lh: 0.95 });
      const by = 400, bh = t.top - 190 - by;
      return R(56, by, 968, bh, 120, g.obj) + `<path d="M640 ${by + bh - 60}L900 ${by + bh - 60}L880 ${by + bh + 130}Z" fill="${g.obj}"/>` + t.out;
    }
    const probe = block(c.text, { x: 0, y: 0, w: 830, max: n === 2 ? 350 : 318, maxH: 760, f, g, lh: 0.88 });
    const bh = probe.h + 330, by = 960 - (bh + 130) / 2, bx = 48, bw = 984;
    const tail = side < 0 ? `M180 ${by + bh - 40}L150 ${by + bh + 158}L430 ${by + bh - 40}Z` : `M900 ${by + bh - 40}L930 ${by + bh + 158}L650 ${by + bh - 40}Z`;
    const mark = `<g transform="translate(${bx + 62} ${by + 62}) scale(1.55)" fill="${g.obj === INK ? HL : COBALT}"><path d="M0 74C0 30 22 6 58 0L64 20C46 26 38 36 38 48H60V100H0Z"/><path d="M78 74C78 30 100 6 136 0L142 20C124 26 116 36 116 48H138V100H78Z"/></g>`;
    const t = block(c.text, { x: bx + 66, y: by + 262, w: 850, max: probe.s, f, g, lh: 0.88, fill: g.objFg });
    const cy = (t.top + t.bottom) / 2;
    const bar = c.mode === "bad" ? rot(-7, 540, cy, R(20, cy - 32, 1040, 64, 10, RED)) : "";
    return R(bx, by, bw, bh, 118, g.obj) + `<path d="${tail}" fill="${g.obj}"/>` + mark + t.out + bar;
  },
  chat(c, g) {
    const m = c.mode, themO = { g, fill: g.them, color: g.themFg, shade: g.bg === "#F6F2EA" ? LINE : null };
    const me = { g, fill: g.acc, color: g.accFg };
    if (m === "typing") {
      const n = c.msg.split("|").length, a = msg(c.msg, { ...themO, y: 0, max: 230 }), y = 950 - (a.h + 230) / 2;
      const b = msg(c.msg, { ...themO, y, max: 230 }), yy = b.bottom + 56;
      return b.out + bub(1080 - 56 - 330, yy, 330, 174, "r", g.acc) + dots(1080 - 56 - 165, yy + 87, 24, 78, g.accFg);
    }
    if (m === "them") {
      const a = msg(c.msg, { ...themO, y: 440, max: 190, maxW: 860 });
      return a.out + block(c.text, { y: a.bottom + 130, g, max: 330, maxH: 1530 - a.bottom - 130, f: F.black, lh: 0.92 }).out;
    }
    if (m === "design") {
      const y = 420, w = 640, x = 1080 - 56 - w;
      const mine = bub(x, y, w, 330, "r", g.acc) + [0.78, 0.62, 0.44].map((k, i) => R(x + 56, y + 66 + i * 76, (w - 112) * k + 60, 42, 21, i === 2 ? "#FFFFFF" : "#8C8AF8")).join("");
      return mine + msg(c.msg, { ...themO, y: y + 330 + 70, max: 225 }).out;
    }
    if (m === "silence") {
      const a = msg(c.msg, { ...themO, y: 420, max: 210 });
      const q = msg("?", { ...me, y: a.bottom + 70, side: "r", max: 200 }), q2 = msg("??", { ...me, y: q.bottom + 34, side: "r", max: 200 });
      return a.out + q.out + q2.out;
    }
    if (m === "repeat") {
      const t = block(c.text, { y: 1530, fromBottom: true, g, max: 235, f: F.black, lh: 0.95 });
      let out = "", y = 150; const h = msg(c.msg, { ...themO, y: 0, max: 122, maxW: 900 }).h;
      for (let i = 0; y + h < t.top - 70; i++) { out += msg(c.msg, { g, y, max: 122, maxW: 900, fill: i === 3 ? g.acc : g.soft, color: i === 3 ? g.accFg : g.fg }).out; y += h + 28; }
      return out + t.out;
    }
    if (m === "bad") {
      const fill = g.bg === "#F6F2EA" ? INK : "#F6F2EA", color = fill === INK ? "#F6F2EA" : INK;
      const a = msg(c.msg, { g, y: 0, side: "r", max: 250, maxW: 780, fill, color }), y = 965 - a.h / 2;
      const b = msg(c.msg, { g, y, side: "r", max: 250, maxW: 780, fill, color, edge: 90 }), cy = y + b.h / 2;
      return b.out + rot(-9, 540, cy, R(b.x - 60, cy - 34, b.w + 120, 68, 12, RED)) + `<circle cx="${b.x + 20}" cy="${y + b.h + 40}" r="96" fill="${g.bg}"/><circle cx="${b.x + 20}" cy="${y + b.h + 40}" r="78" fill="${RED}"/>` + cross(b.x + 20, y + b.h + 40, 27, "#fff", 18);
    }
    if (m === "copy") {
      const t = block(c.text, { y: 430, g, max: 270, f: F.black, lh: 0.95 }), y = t.bottom + 110, h = 1560 - y;
      const fill = g.obj, bar = fill === INK ? "#3A3F4E" : LINE, rows = 4, step = (h - 150) / rows, bh = Math.min(74, step * 0.56);
      return t.out + bub(56, y, 968, h, "l", fill, 90) + [0.62, 0.92, 0.8, 0.5].map((k, i) => R(130, y + 84 + i * step, 800 * k, bh, bh / 2, i === 3 ? HL : bar)).join("")
        + `<g fill="none" stroke="${g.objFg}" stroke-width="14" stroke-linejoin="round"><rect x="838" y="${y + 74}" width="80" height="94" rx="16"/><path d="M866 ${y + 74}V${y + 58}Q866 ${y + 44} 880 ${y + 44}H934Q950 ${y + 44} 950 ${y + 60}V${y + 124}Q950 ${y + 140} 934 ${y + 140}H918"/></g>`;
    }
    if (m === "stack") {
      const t = block(c.text, { y: 430, g, max: 262, f: F.black, lh: 0.95 }), y0 = t.bottom + 96, step = (1560 - y0) / c.n, h = step * 0.76;
      const ws = [560, 690, 500, 640, 760, 580, 460];
      return t.out + Array.from({ length: c.n }, (_, i) => { const y = y0 + i * step, on = i === c.on - 1, w = ws[i % 7];
        return bub(64, y, on ? 860 : w, h, "l", on ? g.acc : g.soft, 40) + (on ? check(64 + 860 - 66, y + h / 2, 26, HL, 15) + R(110, y + h / 2 - 15, 560, 30, 15, "#FFFFFF") : R(104, y + h / 2 - 12, w - 200, 24, 12, g.bg)); }).join("");
    }
    if (m === "ghost") {
      const a = msg(c.msg, { ...me, y: 440, side: "r", max: 190 });
      const t = block(c.text, { y: 1530, fromBottom: true, g, max: 300, f: F.black });
      const y = a.bottom + 60, h = t.top - 110 - y;
      return a.out + `<g fill="none" stroke="${g.soft}" stroke-width="12" stroke-dasharray="6 30" stroke-linecap="round"><rect x="62" y="${y}" width="560" height="${h}" rx="72"/></g>` + t.out;
    }
    return "";
  },
  number(c, g) {
    const f = F.black;
    if (c.blocks) {
      const N = c.blocks, cols = { 12: 4, 7: 4, 10: 5, 16: 4, 3: 3, 28: 7 }[N] || 4, rows = Math.ceil(N / cols);
      const t = block(c.text, { y: 430, g, max: 220, f, lh: 0.97 }), y0 = t.bottom + 96, availH = 1570 - y0, gap = N > 20 ? 16 : 24;
      let cw = (952 - gap * (cols - 1)) / cols, ch = (availH - gap * (rows - 1)) / rows;
      if (c.shape === "mail") ch = Math.min(ch, cw * 0.72); else if (c.shape !== "site") ch = Math.min(ch, cw * 1.02);
      const on = new Set(c.on || []);
      return t.out + Array.from({ length: N }, (_, i) => {
        const x = 64 + (i % cols) * (cw + gap), y = y0 + Math.floor(i / cols) * (ch + gap), hot = on.has(i + 1), d = c.days, s = Math.min(cw, ch);
        if (c.shape === "mail") return mail(x, y, cw, ch, g.num, g.bg);
        if (c.shape === "site") return miniSite(x, y, cw, ch, g.bg === "#F6F2EA" ? "#FFFFFF" : g.obj, LINE, COBALT);
        if (hot) return R(x, y, cw, ch, s * 0.16, HL) + check(x + cw / 2, y + ch / 2, s * 0.22, INK, s * 0.1);
        const empty = c.hollow, num = c.count ? T(String(i + 1), x + cw / 2, y + ch / 2 + s * 0.17, s * 0.47, f, g.bg, 'text-anchor="middle"') : "";
        return (empty ? R(x + 6, y + 6, cw - 12, ch - 12, s * 0.16, "none", `stroke="${g.soft}" stroke-width="12"`) + cross(x + cw / 2, y + ch / 2, s * 0.13, g.soft, 14) : R(x, y, cw, ch, s * 0.16, g.num)) + num;
      }).join("");
    }
    if (c.mode === "dial") {
      const cx = 540, cy = 800, r = 340, sw = 92, a0 = 135, sweep = 270, k = Number(c.big) / 100;
      const pt = (a) => [cx + r * Math.cos((a * Math.PI) / 180), cy + r * Math.sin((a * Math.PI) / 180)].map((v) => v.toFixed(1)).join(" ");
      const arc = (a, b, col) => `<path d="M${pt(a)}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${pt(b)}" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" fill="none"/>`;
      return arc(a0, a0 + sweep, g.soft) + arc(a0, a0 + sweep * k, RED) + T(c.big, cx, cy + 128, 400, f, g.fg, 'text-anchor="middle"') + block(c.text, { y: 1530, fromBottom: true, g, max: 200, f, lh: 0.97 }).out;
    }
    if (c.mode === "stars") {
      const w = wid(c.big, f), s = (960 / w) * 100, y = 400 + s * f.cap;
      return T(c.big, 52, y, s, f, g.num) + [0, 1, 2, 3, 4].map((i) => star(150 + i * 195, y + 150, 100, INK)).join("") + block(c.text, { y: 1530, fromBottom: true, g, max: 200, f }).out;
    }
    if (c.mode === "onestar") {
      return [0, 1, 2, 3, 4].map((i) => star(156 + i * 192, 560, i ? 82 : 104, i ? "none" : RED, i ? g.soft : "none", 14)).join("") + block(c.text.replace("|nobody ", "|nobody|"), { y: 1530, fromBottom: true, g, max: 300, f, lh: 0.95 }).out;
    }
    const L = c.text.split("|");
    if (c.big.length === 1) {
      const rest = L.slice(1).join("|"), t = rest ? block(rest, { y: 1530, fromBottom: true, g, max: 235, f, lh: 0.95 }) : { out: "", top: 1530 };
      const cap = t.top - 90 - 395, s = cap / f.cap, dw = wid(c.big, f, s), x2 = 40 + dw + 34;
      const u = block(L[0], { x: x2, y: t.top - 90, w: 1030 - x2, max: 230, f, g, fromBottom: true });
      if (u.s < 90) { // no room beside the digit for a readable word: put every line under it
        const all = block(c.text, { y: 1530, fromBottom: true, g, max: 235, f, lh: 0.95 });
        return T(c.big, 40, all.top - 90, (all.top - 90 - 395) / f.cap, f, g.num) + all.out;
      }
      return T(c.big, 40, t.top - 90, s, f, g.num) + u.out + t.out;
    }
    const t = block(c.text, { y: 1530, fromBottom: true, g, max: 250, f, lh: 0.95 }), room = t.top - 100 - 400;
    const s = Math.min((985 / wid(c.big, f)) * 100, room / f.cap), y = 400 + room / 2 + (s * f.cap) / 2;
    return T(c.big, 44, y, s, f, g.num) + t.out;
  },
  split(c, g) {
    const f = F.black, B = c.ground2 || { "#F6F2EA": { bg: INK, fg: "#F6F2EA" }, "#10131C": { bg: COBALT, fg: "#FFFFFF" }, "#3D3BF3": { bg: INK, fg: "#FFFFFF" } }[g.bg];
    const half = (txt, sub, cy, fill, hot) => {
      const t = block(txt, { x: 0, y: 0, w: 930, max: 330, f, g, lh: 0.94 }), sb = sub ? block(sub, { x: 0, y: 0, w: 900, max: 190, f, g }) : null;
      const h = t.h + (sb ? sb.h + 66 : 0), y = cy - h / 2, a = block(txt, { x: 64, y, w: 930, max: t.s, f, g, lh: 0.94, fill: hot || fill });
      return a.out + (sb ? block(sub, { x: 68, y: a.bottom + 66, w: 900, max: 190, f, g, fill }).out : "");
    };
    const pill = c.pill ? (() => { const s = 150, w = wid(c.pill, f, s) + 120; return R(1080 - w - 56, 960 - 118, w, 236, 118, HL) + T(c.pill, 1080 - w + 4, 960 + 54, s, f, INK); })() : "";
    return `<path d="M0 1060L1080 860V1920H0Z" fill="${B.bg}"/>` + half(c.a, c.a2, 665, g.fg) + half(c.b, c.b2, 1290, B.fg, c.pill ? null : HL) + pill;
  },
  tag(c, g) {
    const f = F.black, fill = g.obj, fg = g.objFg, L = c.tag.split("|");
    const hang = (cx, top, w, h, r, txt, fl, tx, opt = {}) => {
      const x = cx - w / 2, cut = w * 0.2, d = `M${x + cut} ${top}H${x + w - cut}L${x + w} ${top + cut}V${top + h - 40}Q${x + w} ${top + h} ${x + w - 40} ${top + h}H${x + 40}Q${x} ${top + h} ${x} ${top + h - 40}V${top + cut}Z`;
      const hy = top + w * 0.12, hr = w * 0.045;
      const t = block(txt, { x: x + w * 0.08, y: 0, w: w * 0.84, max: w * 0.4, f, g, center: true, lh: 0.94, upper: true }), ty = top + cut * 0.75 + (h - cut * 0.75 - t.h) / 2;
      const tt = block(txt, { x: x + w * 0.08, y: ty, w: w * 0.84, max: t.s, f, g, center: true, lh: 0.94, fill: tx, upper: true }), cy = (tt.top + tt.bottom) / 2;
      const string = `<path d="M${cx} ${hy}C${cx + 30} ${top * 0.6} ${cx - 40} ${top * 0.3} ${cx + 10} -20" stroke="${opt.str || g.fg}" stroke-width="12" fill="none" stroke-linecap="round"/>`;
      return rot(r, cx, 0, `<path d="${d}" transform="translate(18 24)" fill="${g.shade}"/><path d="${d}" fill="${fl}"/><circle cx="${cx}" cy="${hy}" r="${hr}" fill="${g.bg}"/>` + tt.out
        + (opt.bad ? rot(-12, cx, cy, R(cx - w * 0.5 - 30, cy - 36, w + 60, 72, 12, RED)) : "")
        + (opt.stamp ? rot(-13, cx, cy, (() => { const s = 168, sw = wid(opt.stamp.toUpperCase(), f, s); return R(cx - sw / 2 - 46, cy - 118, sw + 92, 236, 26, fl) + R(cx - sw / 2 - 46, cy - 118, sw + 92, 236, 26, "none", `stroke="${RED}" stroke-width="20"`) + T(opt.stamp.toUpperCase(), cx - sw / 2, cy + 60, s, f, RED); })()) + "" : "") + string);
    };
    if (c.mode === "two") {
      const t = block(c.text, { y: 1530, fromBottom: true, g, max: 200, f });
      return hang(250, 430, 380, 430, 5, c.tag, g.soft, g.fg) + hang(735, 560, 600, 640, -4, c.tag2, fill, HL) + t.out;
    }
    const words = c.text;
    if (c.pos === "top") {
      const t = block(words, { y: 430, g, max: 250, f, lh: 0.95 }), top = t.bottom + 120, h = 1540 - top, w = 1000, x = 130, cut = h * 0.3, cy = top + h / 2;
      const d = `M${x + cut} ${top}H${x + w}V${top + h}H${x + cut}L${x} ${top + h - cut}V${top + cut}Z`;
      const tt = block(c.tag, { x: x + cut + 70, y: 0, w: 1030 - x - cut - 90, max: h * 0.5, f, g, upper: true, lh: 0.94 });
      const t2 = block(c.tag, { x: x + cut + 70, y: cy - tt.h / 2, w: 1030 - x - cut - 90, max: tt.s, f, g, upper: true, lh: 0.94, fill: c.mode === "bad" ? fg : fill === INK ? HL : fg });
      return t.out + rot(-4, 540, cy, `<path d="${d}" transform="translate(0 26)" fill="${g.shade}"/><path d="${d}" fill="${fill}"/><circle cx="${x + cut * 0.75}" cy="${cy}" r="38" fill="${g.bg}"/><path d="M${x + cut * 0.75} ${cy}C${x - 20} ${cy - 70} 40 ${cy + 60} -80 ${cy - 10}" stroke="${g.fg}" stroke-width="12" fill="none" stroke-linecap="round"/>` + t2.out
        + (c.mode === "bad" ? rot(-7, 640, cy, R(x + cut + 10, cy - 36, 1100 - x - cut, 72, 12, RED)) : ""));
    }
    const t = block(words, { y: 1530, fromBottom: true, g, max: 210, f, lh: 0.97 });
    return hang(540, 330, 780, t.top - 110 - 330, -5, c.tag, fill, fill === INK && !c.mode ? HL : fg, { bad: c.mode === "bad", stamp: c.mode === "stamp" ? c.stamp : null }) + t.out;
  },
  list(c, g) {
    const f = F.black, t = block(c.text, { y: 430, g, max: 240, f, lh: 0.96 }), y0 = t.bottom + 100, n = c.rows.length;
    const sheet = g.bg === "#F6F2EA" ? "#FFFFFF" : "#F6F2EA", H = 1640 - y0, step = Math.min(250, (H - 40) / n), bs = Math.min(150, step * 0.68), oneV = c.rows.filter((r) => r[0] === "v").length === 1;
    const rows = c.rows.map((r, i) => {
      const y = y0 + 64 + i * step, k = r[0], label = r.slice(2), x = 190, cx = x + bs / 2, cy = y + bs / 2, w = [660, 560, 700, 600, 680, 540, 640][i % 7];
      const boxFill = k === "v" ? (oneV ? HL : INK) : "none", mark = k === "v" ? check(cx, cy, bs * 0.26, oneV ? INK : "#fff", bs * 0.13) : k === "x" ? cross(cx, cy, bs * 0.2, RED, bs * 0.13) : "";
      return R(x + 5, y + 5, bs - 10, bs - 10, bs * 0.2, boxFill, k === "v" ? "" : `stroke="${INK}" stroke-width="${Math.max(9, bs * 0.08)}"`) + mark
        + (label ? T(label, x + bs + 54, cy + bs * 0.4, bs * 1.1, f, INK) : R(x + bs + 48, cy - bs * 0.2, w, bs * 0.4, bs * 0.2, LINE));
    }).join("");
    return t.out + rot(-4, 540, y0 + 400, R(118 + 22, y0 + 20, 1200, 1500, 34, g.shade) + R(118, y0, 1200, 1500, 34, sheet) + rows);
  },
  phone(c, g) {
    const f = F.black, t = block(c.text, { y: 430, g, max: 230, f, lh: 0.96 }), y = t.bottom + 96, x = 170, w = 740, sx = x + 30, sy = y + 30, sw = w - 60;
    const s = c.screen, bar = LINE, L = [];
    if (s === "broken") L.push(R(sx + 40, sy + 60, sw - 80, 84, 42, "#ECE6DA"), T("404", sx + sw / 2, sy + 440, 330, f, RED, 'text-anchor="middle"'), R(sx + 130, sy + 520, sw - 260, 40, 20, bar), R(sx + 200, sy + 590, sw - 400, 40, 20, bar));
    if (s === "call") L.push(T(c.time, sx + sw / 2, sy + 270, 210, f, INK, 'text-anchor="middle"'), `<circle cx="${sx + sw / 2}" cy="${sy + 500}" r="150" fill="${RED}"/>`, `<g transform="translate(${sx + sw / 2} ${sy + 500}) rotate(135) scale(5.6)"><path d="M-15 -11C-13 -14 -9 -14 -7 -11L-5 -7C-4 -5 -5 -3 -7 -2C-5 3 -2 6 3 8C4 6 6 5 8 6L12 8C15 10 15 14 12 16C4 21 -20 -2 -15 -11Z" fill="#fff"/></g>`);
    if (s === "grid") { L.push(`<circle cx="${sx + 130}" cy="${sy + 140}" r="84" fill="${COBALT}"/>`, R(sx + 260, sy + 84, 330, 44, 22, INK), R(sx + 264, sy + 160, 330, 64, 14, "none", `stroke="${RED}" stroke-width="10" stroke-dasharray="26 18"`));
      const cs = (sw - 24) / 3; for (let i = 0; i < 9; i++) L.push(R(sx + (i % 3) * (cs + 12), sy + 280 + Math.floor(i / 3) * (cs + 12), cs, cs, 0, ["#10131C", "#DDD6C8", "#3D3BF3", "#DDD6C8", "#3A3F4E", "#DDD6C8", "#3D3BF3", "#10131C", "#DDD6C8"][i])); }
    if (s === "nobutton") L.push(R(sx + 40, sy + 60, 240, 44, 22, INK), R(sx + 40, sy + 140, sw - 80, 210, 28, "#DDD6C8"), R(sx + 40, sy + 390, sw - 180, 40, 20, bar), R(sx + 55, sy + 480, sw - 110, 170, 85, "none", `stroke="${RED}" stroke-width="14" stroke-dasharray="34 24"`), T("?", sx + sw / 2, sy + 612, 130, f, RED, 'text-anchor="middle"'));
    if (s === "search") { L.push(R(sx + 36, sy + 80, sw - 72, 150, 75, "none", `stroke="${INK}" stroke-width="12"`), `<circle cx="${sx + 120}" cy="${sy + 148}" r="30" fill="none" stroke="${INK}" stroke-width="12"/><path d="M${sx + 142} ${sy + 172}l24 24" stroke="${INK}" stroke-width="13" stroke-linecap="round"/>`, R(sx + 200, sy + 132, 330, 46, 23, INK));
      [560, 470, 520, 420].forEach((v, i) => L.push(R(sx + 50, sy + 300 + i * 120, v, 34, 17, i ? bar : COBALT), R(sx + 50, sy + 348 + i * 120, v - 130, 24, 12, "#ECE6DA")));
      L.push(rot(-8, sx + sw / 2, sy + 155, R(sx - 60, sy + 125, sw + 120, 62, 12, RED))); }
    if (s === "link") L.push(bub(sx + 110, sy + 70, sw - 150, 420, "r", COBALT, 50), R(sx + 146, sy + 106, sw - 222, 226, 24, "#F6F2EA"), R(sx + 176, sy + 136, 250, 34, 17, INK), R(sx + 176, sy + 196, 340, 100, 14, LINE), R(sx + 150, sy + 378, 390, 38, 19, "#fff"), R(sx + 150, sy + 430, 390, 10, 5, "#fff"), bub(sx + 40, sy + 540, 300, 150, "l", "#ECE6DA", 50), T("…?", sx + 190, sy + 645, 130, f, INK, 'text-anchor="middle"'));
    return R(x + 24, y + 26, w, 1500, 112, g.shade === g.body ? "#1C2130" : g.shade) + R(x, y, w, 1500, 112, g.body) + `<clipPath id="scr"><rect x="${sx}" y="${sy}" width="${sw}" height="1440" rx="84"/></clipPath>` + R(sx, sy, sw, 1440, 84, "#FFFFFF") + `<g clip-path="url(#scr)">${L.join("")}</g>` + t.out;
  },
};
window.draw = (c, ground, i) => {
  const g = G[ground];
  document.getElementById("c").innerHTML = `<rect width="1080" height="1920" fill="${g.bg}"/>` + LAYOUT[c.layout](c, g, i);
};
