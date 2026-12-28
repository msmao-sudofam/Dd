// node carousels/render/render.mjs [ids...]   no ids = every file in carousels/data
// An id is the start of a file name (c01). carousels/test works too and lands in out/carousels/_test.
// Exits 1 and names the slide when copy overflows, collides, leaves an orphan or goes under the smallest type size.
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../..');
const { chromium } = createRequire('C:/Users/Moqui/skilltest/package.json')('playwright');

const files = dir => readdirSync(path.join(root, 'carousels', dir)).filter(f => f.endsWith('.json')).sort().map(f => ({ f, dir }));
const want = process.argv.slice(2);
const jobs = want.length
  ? want.map(id => [...files('data'), ...files('test')].find(j => j.f.startsWith(id)) ?? (console.error(`No carousel file starts with "${id}"`), process.exit(1)))
  : files('data');

const browser = await chromium.launch({ args: ['--font-render-hinting=none'] });
let failed = 0;
try {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1350 } });
  const sheet = await browser.newPage({ viewport: { width: 1740, height: 600 } });
  for (const { f, dir } of jobs) {
    const data = JSON.parse(readFileSync(path.join(root, 'carousels', dir, f), 'utf8'));
    const out = path.join(root, 'out/carousels', dir === 'test' ? '_test' : '', data.id);
    await page.goto(pathToFileURL(path.join(here, 'template.html')).href);
    const { count, bad, sizes } = await page.evaluate(d => build(d), data);
    rmSync(out, { recursive: true, force: true });
    mkdirSync(out, { recursive: true });
    const shots = [];
    for (let i = 0; i < count; i++) {
      shots.push(await page.screenshot({ path: path.join(out, String(i + 1).padStart(2, '0') + '.jpg'), type: 'jpeg', quality: 92, fullPage: true, clip: { x: i * 1080, y: 0, width: 1080, height: 1350 } }));
    }
    // Slides sit almost edge to edge so the thread can be checked across them.
    const cols = count > 8 ? 5 : 4, w = Math.floor(1740 / cols) - 3;
    await sheet.setContent(`<style>body{margin:0;background:#10131C;display:flex;flex-wrap:wrap;gap:24px 3px}img{width:${w}px;display:block}</style>`
      + shots.map(b => `<img src="data:image/jpeg;base64,${b.toString('base64')}">`).join(''));
    await sheet.screenshot({ path: path.join(out, '_sheet.jpg'), type: 'jpeg', quality: 88, fullPage: true });
    if (bad.length) failed++;
    console.log(`${bad.length ? 'FAIL' : 'ok  '} ${data.id}: ${count} slides, fit ${sizes.join(' ')}`);
    for (const b of bad) console.log(`     slide ${b.slide}: ${b.problem}`);
  }
} finally {
  await browser.close();
}
if (failed) { console.error(`${failed} of ${jobs.length} carousels failed`); process.exitCode = 1; }
