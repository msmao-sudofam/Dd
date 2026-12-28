// Covers for the reels. Change words in covers.json, then:
//   node covers/render.mjs                     every cover, plus the two grid previews
//   node covers/render.mjs w01-never-pretty    just these, plus the previews
// Needs Playwright (npm i -g playwright). Set CHROME_PATH to use a Chrome you already have.
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url)), OUT = path.join(HERE, "out");
const req = createRequire(import.meta.url);
let pw; try { pw = req("playwright"); } catch { pw = req(path.join(execSync("npm root -g").toString().trim(), "playwright")); }
const { covers } = JSON.parse(fs.readFileSync(path.join(HERE, "covers.json"), "utf8"));
const only = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const GROUND = ["paper", "ink", "paper", "cobalt"]; // by posting order: in 3 columns, no two touching tiles match, however many posts go up
const font = (fam, file, w, st = "normal") => `@font-face{font-family:'${fam}';font-weight:${w};font-style:${st};src:url(data:font/woff2;base64,${fs.readFileSync(path.join(HERE, "../public/fonts", file)).toString("base64")}) format('woff2')}`;
const html = `<!doctype html><meta charset="utf-8"><style>${font("Inter Tight", "InterTight-var.woff2", "100 900")}${font("Instrument Serif", "InstrumentSerif-Italic.woff2", 400, "italic")}*{margin:0}svg{display:block}</style><svg id="c" width="1080" height="1920" viewBox="0 0 1080 1920" xmlns="http://www.w3.org/2000/svg"></svg><script>${fs.readFileSync(path.join(HERE, "cover.js"), "utf8")}</script>`;

fs.mkdirSync(OUT, { recursive: true });
const browser = await pw.chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
page.on("pageerror", (e) => { console.error("PAGE ERROR", e.message); process.exitCode = 1; });
await page.setContent(html);
await page.evaluate(() => Promise.all([document.fonts.load('900 100px "Inter Tight"', "Ag"), document.fonts.load('italic 400 100px "Instrument Serif"', "Ag")]));
const todo = covers.map((c, i) => ({ ...c, i })).filter((c) => !only.length || only.includes(c.id));
for (const c of todo) {
  await page.evaluate(([c, g, i]) => window.draw(c, g, i), [c, c.ground || GROUND[c.i % 4], c.i]);
  // Anything that leaves the frame sideways, or drops below the 3:4 crop, is reported.
  const off = await page.evaluate(() => [...document.querySelectorAll("#c text")].map((t) => [t.textContent, t.getBoundingClientRect()]).filter(([, r]) => r.left < 20 || r.right > 1070 || r.top < 200 || r.bottom > 1720).map(([s, r]) => `${s} (${Math.round(r.left)}..${Math.round(r.right)}, ${Math.round(r.top)}..${Math.round(r.bottom)})`));
  if (off.length) console.log("near the edge:", c.id, off.join(" | "));
  await page.screenshot({ path: path.join(OUT, c.id + ".jpg"), type: "jpeg", quality: 93, clip: { x: 0, y: 0, width: 1080, height: 1920 } });
}
// Profile grid mock: newest first, 3:4 tiles, with where Instagram puts its own icons.
const grid = async (list, tile, file) => {
  const h = Math.round((tile * 4) / 3), rows = Math.ceil(list.length / 3), gap = 4;
  const cells = [...list].reverse().map((c) => `<div class="t"><img src="data:image/jpeg;base64,${fs.readFileSync(path.join(OUT, c.id + ".jpg")).toString("base64")}"><svg class="r" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5" fill="#fff"/><path d="M10 9l6 3.5-6 3.5z" fill="#0009"/></svg><svg class="p" viewBox="0 0 24 24"><path d="M7 4l12 8-12 8z" fill="none" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"/></svg></div>`).join("");
  const p = await browser.newPage({ viewport: { width: tile * 3 + gap * 2, height: rows * (h + gap) - gap } });
  await p.setContent(`<style>*{margin:0;box-sizing:border-box}body{background:#fff;display:grid;grid-template-columns:repeat(3,${tile}px);gap:${gap}px}.t{position:relative;width:${tile}px;height:${h}px;overflow:hidden}img{width:100%;height:100%;object-fit:cover;display:block}.r{position:absolute;right:5%;top:4%;width:12%;opacity:.95;filter:drop-shadow(0 0 2px #0006)}.p{position:absolute;left:5%;bottom:4%;width:12%;filter:drop-shadow(0 0 2px #0008)}</style>${cells}`, { waitUntil: "load" });
  await p.screenshot({ path: path.join(OUT, file), type: "jpeg", quality: 88, fullPage: true });
  await p.close();
};
if (!process.argv.includes("--no-grid")) {
  await grid(covers.slice(0, 30), 360, "grid-preview.jpg");
  await grid(covers, 260, "grid-preview-all.jpg");
}
await browser.close();
console.log(`${todo.length} covers -> ${path.relative(process.cwd(), OUT)}`);
