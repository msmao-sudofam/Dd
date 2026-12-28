// node profile-kit/render.mjs covers|pins|stories   draws every .frame in <name>.html to out/profile-kit/<name>/<id>.jpg
// Fails when text leaves the safe area, sits in a sticker zone, collides, is too small, or has an em dash.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
const here = path.dirname(fileURLToPath(import.meta.url)), name = process.argv[2];
const { chromium } = createRequire('C:/Users/Moqui/skilltest/package.json')('playwright');
const out = path.join(here, '../out/profile-kit', name);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  page.on('pageerror', e => { console.error(e.message); process.exitCode = 1; });
  await page.goto(pathToFileURL(path.join(here, name + '.html')).href);
  await page.evaluate(() => Promise.all([...document.fonts].map(f => f.load())));
  const bad = await page.evaluate(story => [...document.querySelectorAll('.frame')].flatMap(f => {
    const F = f.getBoundingClientRect(), bad = [], seen = [], zone = f.querySelector('.zone')?.getBoundingClientRect();
    const top = story ? 250 : 40, bottom = story ? 1580 : F.height - 40;
    const walk = document.createTreeWalker(f, NodeFilter.SHOW_TEXT);
    for (let n; (n = walk.nextNode());) {
      if (!n.data.trim() || n.parentElement.closest('style,[data-art]')) continue;
      const say = `"${n.data.trim().slice(0, 30)}"`, size = parseFloat(getComputedStyle(n.parentElement).fontSize), r = document.createRange();
      if (/\u2014/.test(n.data)) bad.push('em dash ' + say);
      if (size < 28) bad.push(`too small ${size}px ${say}`);
      r.selectNodeContents(n);
      const block = n.parentElement.closest('.h,p,div,td,li,span.b') ;
      for (const c of r.getClientRects()) {
        const b = { l: c.left - F.left, r: c.right - F.left, t: c.top - F.top + size * .2, b: c.bottom - F.top - size * .2, block, say };
        if (b.l < 48 || b.r > F.width - 48) bad.push(`too wide ${say}`);
        if (b.t < top || b.b > bottom) bad.push(`outside safe area ${Math.round(b.t)}-${Math.round(b.b)} ${say}`);
        if (zone && b.b > zone.top - F.top && b.t < zone.bottom - F.top) bad.push(`in sticker zone ${say}`);
        for (const o of seen) if (o.block !== b.block && b.l < o.r - 2 && b.r > o.l + 2 && b.t < o.b - 2 && b.b > o.t + 2) bad.push(`collision ${o.say} ${say}`);
        seen.push(b);
      }
    }
    // A box laid over text that isn't its own, or over the thread, hides something.
    for (const x of f.querySelectorAll('.solid,.owner,.you,.sheet,.tag,.bubble,.phone')) {
      const X = x.getBoundingClientRect(), hits = o => o.left < X.right && o.right > X.left && o.top < X.bottom && o.bottom > X.top;
      for (const t of f.querySelectorAll('p,h3,.h,.word,.foot,.top,.line,.num,.zone,.head')) if (!t.contains(x) && !x.contains(t) && hits(t.getBoundingClientRect())) bad.push(`box over .${t.className || t.tagName} "${t.textContent.trim().slice(0, 30)}"`);
    }
    return [...new Set(bad)].map(b => f.id + ': ' + b);
  }), name === 'stories');
  for (const f of await page.locator('.frame').all()) await f.screenshot({ path: path.join(out, await f.getAttribute('id') + '.jpg'), type: 'jpeg', quality: 92 });
  console.log(await page.locator('.frame').count(), 'frames ->', out);
  if (bad.length) { console.error(bad.join('\n')); process.exitCode = 1; }
} finally { await browser.close(); }
