// node carousels/a/render.mjs <site|dm|price|call|all> [--only 1,4] [--passes 64] [--scale 0.5] [--sheet path.png] [--draft]
// Step 1 prints the artwork (art.html blocks) to PNG. Step 2 renders the 3D scene, one slide at a time. Final slides land in carousels/out/<keyword>/.
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { execSync, execFileSync } from "node:child_process"; import { createRequire } from "node:module"; import { fileURLToPath } from "node:url";
const require = createRequire(import.meta.url); let pw; try { pw = require("playwright"); } catch { pw = require(path.join(execSync("npm root -g").toString().trim(), "playwright")); }
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, "../..");
const arg = process.argv.slice(2), opt = (k, d) => { const i = arg.indexOf("--" + k); return i < 0 ? d : arg[i + 1]; };
const COUNT = { site: 10, dm: 10, price: 10, call: 10 };
const kws = arg[0] === "all" ? Object.keys(COUNT) : [arg[0]], draft = arg.includes("--draft");
const passes = +opt("passes", draft ? 10 : 64), scale = +opt("scale", draft ? 0.5 : 1), sheet = opt("sheet");
const mime = { ".js": "text/javascript", ".mjs": "text/javascript", ".html": "text/html", ".css": "text/css", ".png": "image/png", ".woff2": "font/woff2", ".svg": "image/svg+xml" };
const srv = http.createServer((q, s) => { const f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { "content-type": mime[path.extname(f)] ?? "application/octet-stream" }); fs.createReadStream(f).pipe(s); }).listen(0);
const base = `http://127.0.0.1:${srv.address().port}`;
const browser = await pw.chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
for (const kw of kws) {
  const cache = path.join(HERE, ".cache", kw); fs.mkdirSync(cache, { recursive: true });
  const a = await browser.newPage({ viewport: { width: 1400, height: 1400 }, deviceScaleFactor: 2 });
  a.on("pageerror", (e) => console.log("ART ERR", e.message));
  await a.goto(`${base}/carousels/a/${kw}/art.html`); await a.evaluate(() => document.fonts.ready);
  const bad = await a.evaluate(() => [...document.querySelectorAll(".art")].flatMap((el) => { const r = el.getBoundingClientRect(), out = []; for (const t of el.querySelectorAll("*")) { if (t.closest("svg") || t.hasAttribute("data-bleed") || t.closest("[data-bleed]")) continue; const own = [...t.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()); if (!own) continue; const b = t.getBoundingClientRect(), fs = parseFloat(getComputedStyle(t).fontSize) * (+el.dataset.k || 1); if (b.left < r.left - 1 || b.right > r.right + 1 || b.top < r.top - 1 || b.bottom > r.bottom + 1) out.push(`${el.dataset.n}: "${t.textContent.trim().slice(0, 40)}" leaves its sheet`); if (fs < 34) out.push(`${el.dataset.n}: "${t.textContent.trim().slice(0, 40)}" is ${fs.toFixed(0)}px`); } return out; }));
  bad.forEach((b) => console.log("CHECK", b));
  const names = await a.evaluate(() => [...document.querySelectorAll(".art")].map((e) => e.dataset.n));
  for (const n of names) await a.locator(`.art[data-n="${n}"]`).screenshot({ path: path.join(cache, n + ".png"), omitBackground: true });
  await a.close();
  const p = await browser.newPage({ viewport: { width: 1100, height: 1400 } });
  p.on("pageerror", (e) => console.log("SCENE ERR", e.message)); p.on("console", (m) => { if (["error", "warning"].includes(m.type()) && !/GPU stall|GL Driver/.test(m.text())) console.log("SCENE", m.text().slice(0, 300)); });
  await p.goto(`${base}/carousels/a/stage.html?kw=${kw}&scale=${scale}&v=${Date.now()}&art=${encodeURIComponent(JSON.stringify(names))}`);
  await p.waitForFunction(() => window.READY, null, { timeout: 180000 });
  const list = opt("only") ? opt("only").split(",").map((x) => +x - 1) : Array.from({ length: COUNT[kw] }, (_, i) => i);
  const dir = draft ? path.join(cache, "draft") : path.join(ROOT, "carousels/out", kw); fs.mkdirSync(dir, { recursive: true });
  const t0 = Date.now();
  for (const i of list) { const d = await p.evaluate(([i, n]) => window.tile(i, n), [i, passes]); fs.writeFileSync(path.join(dir, String(i + 1).padStart(2, "0") + ".png"), Buffer.from(d.split(",")[1], "base64")); process.stdout.write(`${kw} ${i + 1} (${((Date.now() - t0) / 1000).toFixed(0)}s) `); }
  console.log(); await p.close();
  if (sheet) execFileSync("python3", ["-c", `
import sys
from PIL import Image
d, out, ids = sys.argv[1], sys.argv[2], [int(x) for x in sys.argv[3].split(",")]
w, h, g = 432, 540, 0
ims = [Image.open(f"{d}/{i+1:02d}.png").convert("RGB").resize((w, h), Image.LANCZOS) for i in ids]
cols = min(5, len(ims)); rows = -(-len(ims) // cols)
s = Image.new("RGB", (cols * w, rows * h + (rows - 1) * 24), "#808080")
for k, im in enumerate(ims): s.paste(im, ((k % cols) * w, (k // cols) * (h + 24)))
s.save(out)`, dir, sheet.replace("%", kw), list.join(",")]);
}
await browser.close(); srv.close();
