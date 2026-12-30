// Runs a made-up example site as a pure function of time and scroll, so a reel can film it frame by frame.
// live.seek(t, scroll, go): t = seconds since the page opened, go = the second the hero film is let off its opening loop.
// Opened on its own in a browser it just plays and scrolls like a normal page.
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, ss = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const FPS = 24, $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const cache = new Map();
const frame = (n) => {
  if (!cache.has(n)) { const i = new Image(); i.src = `f/${String(n + 1).padStart(3, "0")}.jpg`; cache.set(n, i.decode().then(() => i)); if (cache.size > 24) cache.delete(cache.keys().next().value); }
  return cache.get(n);
};
/** Where a film stands: [frame, second frame, how much of the second]. Loops crossfade, which running water and hair hide. */
const loop = (t, a, b, fade) => { const len = b - a - fade, p = ((t % len) + len) % len, f = p < fade && t >= len ? 1 - p / fade : 0; return [a + p, a + p + len, f]; };
const filmAt = (cfg, t, go) => {
  const run = cfg.open + (t - go) * (cfg.speed || 1);
  if (cfg.still) return t < go ? [0, 0, 0] : run < cfg.end ? [run, 0, 0] : loop(run - cfg.end + 1.1, cfg.end - 1.6, cfg.end, 0.5);
  if (t < go) { const lead = loop(t, 0, cfg.open, 0.35); const near = clamp(1 - (go - t) / 0.3); return near > 0 ? [lead[0], cfg.open - (go - t), near] : lead; }
  return run < cfg.end ? [run, 0, 0] : loop(run - cfg.end + 0.0001, cfg.end - 1.6, cfg.end, 0.5);
};
const live = window.live = {
  film: null, paint: () => {},
  async seek(t, scroll, go = 0) {
    window.scrollTo(0, scroll);
    const y = window.scrollY, vh = innerHeight;
    for (const e of $$("[data-p]")) { const r = e.getBoundingClientRect(), [a, b] = e.dataset.p.split(" ").map(Number); e.style.setProperty("--p", ss(a, b, 1 - r.top / vh).toFixed(4)); }
    live.paint({ t, y, vh, go });
    if (live.film && y < vh * 1.1) {
      const c = $("#film"), g = c.getContext("2d"), n = live.film.frames - 1, [a, b, k] = filmAt(live.film, t, go);
      const [i, j] = await Promise.all([a, k ? b : a].map((s) => frame(clamp(Math.round(s * FPS), 0, n))));
      g.globalAlpha = 1; g.drawImage(i, 0, 0, c.width, c.height); if (k) { g.globalAlpha = k; g.drawImage(j, 0, 0, c.width, c.height); }
    }
  },
};
live.ready = new Promise((r) => addEventListener("load", r)).then(() => Promise.all([...document.fonts].map((f) => f.load()))).then(() => Promise.all([...document.images].map((i) => i.decode())));
if (window.top === window && !navigator.webdriver) live.ready.then(() => { const t0 = performance.now(), tick = async () => { await live.seek((performance.now() - t0) / 1000, scrollY, live.film?.hold ?? 0); requestAnimationFrame(tick); }; tick(); });
