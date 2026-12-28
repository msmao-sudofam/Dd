// node carousels/b/render.mjs [prompts niche offer client]   builds the HTML, checks it, writes carousels/out/<id>/NN.png
// Text under 34 px, clipped text and overlapping text blocks are reported and fail the run.
import { createRequire } from "node:module";
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
let pw; try { pw = require("playwright"); } catch { pw = require(path.join(execSync("npm root -g").toString().trim(), "playwright")); }
const ids = process.argv.slice(2).length ? process.argv.slice(2) : ["prompts", "niche", "offer", "client"];
const browser = await pw.chromium.launch();
let bad = 0;
for (const id of ids) {
  const { html } = await import(pathToFileURL(path.join(here, "src", id + ".mjs")).href);
  fs.mkdirSync(path.join(here, "html"), { recursive: true });
  const file = path.join(here, "html", id + ".html"); fs.writeFileSync(file, html);
  const pageW = 1080, pageH = 1350;
  const page = await browser.newPage({ viewport: { width: pageW, height: pageH }, deviceScaleFactor: 1 });
  page.on("pageerror", (e) => { console.log(id, "PAGE ERROR", e.message); bad++; });
  await page.goto(pathToFileURL(file).href);
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => window.__draw && window.__draw());
  const faces = await page.evaluate(() => [...document.fonts].filter((f) => f.status === "error" || f.status === "loading").map((f) => f.family + " " + f.style + " " + f.status));
  // Shrink-to-fit blocks: data-fit="min,max" picks the largest whole px size that fits the box.
  await page.evaluate(() => {
    for (const el of document.querySelectorAll("[data-fit]")) {
      const [min, max] = el.dataset.fit.split(",").map(Number); let s = max;
      const set = (v) => { el.style.setProperty("--fs", v + "px"); el.style.fontSize = v + "px"; };
      for (set(s); s > min && (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1); set(--s));
      el.dataset.size = s;
    }
  });
  const report = await page.evaluate(() => {
    const out = [], words = [], cv = document.createElement("canvas").getContext("2d");
    const walk = document.createTreeWalker(document.getElementById("strip"), NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) {
      const t = walk.currentNode; if (!t.textContent.trim()) continue;
      const el = t.parentElement; if (el.closest("[data-prop],style,script")) continue; // scenery, not copy
      const cs = getComputedStyle(el), size = parseFloat(cs.fontSize), min = el.closest("[data-small]") ? 30 : 34;
      const slide = el.closest(".slide"), i = slide ? +slide.dataset.i : 0, L = (i - 1) * 1080;
      if (size < min) out.push(`slide ${i}: ${size}px is too small "${t.textContent.trim().slice(0, 40)}"`);
      cv.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      for (const m of t.textContent.matchAll(/\S+/g)) {
        const r = document.createRange(); r.setStart(t, m.index); r.setEnd(t, m.index + m[0].length);
        const g = cv.measureText(cs.textTransform === "uppercase" ? m[0].toUpperCase() : m[0]);
        for (const q of r.getClientRects()) { // real glyph box: baseline from the font box, then the ink above and below it
          const base = q.top + q.height * g.fontBoundingBoxAscent / (g.fontBoundingBoxAscent + g.fontBoundingBoxDescent);
          const w = { i, s: m[0], l: q.left, r: q.right, t: base - g.actualBoundingBoxAscent, b: base + g.actualBoundingBoxDescent, block: el.closest("[data-block]") || el };
          words.push(w);
          if (slide && !el.closest("[data-bleed]") && (w.l < L + 40 || w.r > L + 1042 || w.t < 40 || w.b > 1316)) out.push(`slide ${i}: near or over the edge "${w.s}" [${Math.round(w.l - L)},${Math.round(w.t)} to ${Math.round(w.r - L)},${Math.round(w.b)}]`);
        }
      }
    }
    for (const el of document.querySelectorAll("[data-fit]")) if (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1) out.push(`overflow "${el.textContent.trim().slice(0, 40)}" ${el.scrollHeight}>${el.clientHeight}`);
    for (const el of document.querySelectorAll("[data-lines]")) {
      const r = document.createRange(); r.selectNodeContents(el); const tops = [];
      for (const q of r.getClientRects()) if (q.width > 1 && !tops.some((y) => Math.abs(y - q.bottom) < q.height * 0.4)) tops.push(q.bottom);
      if (tops.length !== +el.dataset.lines) out.push(`wraps to ${tops.length} lines, wanted ${el.dataset.lines}: "${el.textContent.trim().slice(0, 40)}"`);
    }
    const hit = new Set();
    for (let a = 0; a < words.length; a++) for (let b = a + 1; b < words.length; b++) {
      const A = words[a], B = words[b]; if (A.block === B.block || A.block.contains(B.block) || B.block.contains(A.block)) continue;
      if (A.l + 2 < B.r && B.l + 2 < A.r && A.t + 2 < B.b && B.t + 2 < A.b) hit.add(`slide ${A.i || B.i}: "${A.s}" touches "${B.s}"`);
    }
    return { out: [...new Set([...out, ...hit])], fits: [...document.querySelectorAll("[data-fit]")].map((e) => e.dataset.size).join(",") };
  });
  for (const f of faces) report.out.push("font not loaded: " + f);
  const n = +(await page.evaluate(() => document.body.dataset.n));
  const dir = path.join(here, "..", "out", id); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  for (let i = 0; i < n; i++) {
    await page.evaluate((x) => { document.getElementById("strip").style.transform = `translateX(${-x}px)`; }, i * 1080);
    await page.screenshot({ path: path.join(dir, String(i + 1).padStart(2, "0") + ".png"), clip: { x: 0, y: 0, width: pageW, height: pageH } });
  }
  bad += report.out.length;
  console.log(`${id}: ${n} slides, fitted sizes ${report.fits || "none"}${report.out.length ? "\n  " + report.out.join("\n  ") : ", checks clean"}`);
  await page.close();
}
await browser.close();
process.exit(bad ? 1 : 0);
