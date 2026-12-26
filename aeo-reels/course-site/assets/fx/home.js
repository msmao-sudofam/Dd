// Close & Keep sales page motion: living gradient background, the "after the yes" tunnel,
// method chapters that wipe over each other, the week rail, and in-view video playback.
// Everything still reads with no JS, no WebGL (?nogl) or reduced motion.
import { mountShader } from './runtime.js';
import { fragment } from './glsl.js';
import { startGL, program, texture } from './gl.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const inOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const noGL = document.documentElement.classList.contains('no-gl');
const top = $('.top');

/* ---------------------------------------------------------------- living gradient */
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const MOODS = {
  night: ['#07080c', '#0d1024', '#1f2170', '#3d3bf3'],
  cobalt: ['#07080c', '#11134a', '#2f2db8', '#5a58ff'],
  citrus: ['#07080c', '#141a08', '#3a4d10', '#9fc22a'],
};
for (const k in MOODS) MOODS[k] = MOODS[k].map(hex);
const moodSecs = $$('[data-mood]');
let target = MOODS.night;
const now = MOODS.night.map((c) => c.slice());
let lastT = performance.now();
let bg = null;
if (!noGL) {
  try {
    bg = mountShader($('#bg'), {
      fragment, period: 90, maxDpr: 1.25, still: 0.18,
      init(gl, prog) {
        const u = ['u_c0', 'u_c1', 'u_c2', 'u_c3'].map((n) => gl.getUniformLocation(prog, n));
        const grain = gl.getUniformLocation(prog, 'u_grain');
        return (g) => {
          const t = performance.now();
          const dt = Math.min(0.1, (t - lastT) / 1000);
          lastT = t;
          const k = reduced.matches ? 1 : 1 - Math.exp(-dt * 2.2);
          for (let i = 0; i < 4; i++) {
            for (let j = 0; j < 3; j++) now[i][j] += (target[i][j] - now[i][j]) * k;
            g.uniform3fv(u[i], now[i]);
          }
          g.uniform1f(grain, 0.06);
        };
      },
    });
  } catch (e) { console.warn(e); bg = null; }
}
const pickMood = () => {
  const line = innerHeight * 0.6;
  let m = 'night';
  for (const s of moodSecs) if (s.getBoundingClientRect().top <= line) m = s.dataset.mood;
  target = MOODS[m] || MOODS.night;
  bg?.redraw?.();
};

/* ---------------------------------------------------------------- tunnel */
const LINES = [
  'can you send the contract later', 'we will pay you next week', 'still waiting on the photos',
  'can we add one more page', 'who has the domain login', 'my nephew can just fix it',
  'isnt hosting included', 'can you do it cheaper', 'where do I send the content',
  'quick change, should be free right', 'we never signed anything', 'the payment link expired',
  'what is the monthly fee for again', 'cancel the care plan', 'site is down, who do I call',
  'can you just update our hours', 'send the invoice again', 'the old guy has our login',
  'can we add a blog too', 'we didnt get any calls', 'was that in the price',
  'can it look like their site', 'my partner wants changes', 'one more round of edits',
  'invoice overdue', 'can we pay half now', 'we are going with someone cheaper',
  'did you back it up', 'when does it go live', 'we changed our mind on the colors',
];
const HOT = /pay|invoice|cancel|price|cheaper|free|monthly|fee|signed|contract|half/;
const ROWS = 24;
function atlas(small) {
  const W = small ? 2048 : 4096, RH = small ? 32 : 64, FS = small ? 21 : 42;
  const c = document.createElement('canvas');
  c.width = W; c.height = ROWS * RH;
  const g = c.getContext('2d');
  g.font = `500 ${FS}px "JetBrains Mono", ui-monospace, monospace`;
  g.textBaseline = 'middle';
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let row = 0; row < ROWS; row++) {
    let x = rnd() * 400;
    const y = row * RH + RH / 2;
    while (x < W) {
      const q = LINES[Math.floor(rnd() * LINES.length)] + (rnd() < 0.55 ? '?' : '');
      g.fillStyle = HOT.test(q) ? '#ff6a5c' : `rgba(246,242,234,${0.45 + rnd() * 0.5})`;
      const w = g.measureText(q).width;
      g.fillText(q, x, y);
      if (x + w > W) g.fillText(q, x - W, y);
      x += w + FS * (1.6 + rnd() * 2.2);
    }
  }
  return c;
}
const FRAG = `#version 300 es
precision highp float;
uniform vec2 u_res;
uniform sampler2D u_atlas;
uniform float u_off, u_time, u_exit, u_blur;
out vec4 o;
vec4 tap(vec2 uv, vec2 dx, vec2 dy) { return textureGrad(u_atlas, uv, dx, dy); }
void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  p -= vec2(sin(u_time * 0.21), cos(u_time * 0.17)) * 0.035 * (1.0 - u_exit);
  float r = length(p);
  float a = atan(p.y, p.x) / 6.2831853;
  float z = 0.32 / max(r, 1e-3);
  vec2 uv = vec2(z * 0.08 + u_off, a + z * 0.01 + u_time * 0.004);
  vec2 dx = dFdx(uv), dy = dFdy(uv);
  dx.y -= round(dx.y); dy.y -= round(dy.y);
  vec4 t = tap(uv, dx, dy) * 0.55;
  t += tap(uv + vec2(u_blur * 0.33, 0.0), dx, dy) * 0.22;
  t += tap(uv + vec2(u_blur * 0.66, 0.0), dx, dy) * 0.14;
  t += tap(uv + vec2(u_blur, 0.0), dx, dy) * 0.09;
  float fog = smoothstep(0.015, 0.55, r);
  vec3 col = t.rgb * t.a * fog * (1.0 + 0.6 * u_blur * 20.0 * smoothstep(0.4, 1.2, r));
  col += vec3(0.02, 0.02, 0.06) * fog * (1.0 - u_exit);
  float e = u_exit;
  float gr = mix(0.05, 1.6, e * e);
  float glow = exp(-r * r / (gr * gr));
  vec3 lime = vec3(0.851, 1.0, 0.263);
  vec3 pale = vec3(0.96, 0.98, 0.86);
  col *= 1.0 - smoothstep(0.1, 0.8, e) * 0.95;
  col += mix(lime, pale, glow * glow) * glow * (0.45 + 0.55 * e);
  vec3 calm = mix(vec3(0.16, 0.2, 0.04), mix(lime, pale, 0.35), exp(-r * r * 0.7));
  col = mix(col, calm, smoothstep(0.55, 1.0, e));
  col *= 1.0 - 0.35 * smoothstep(0.5, 1.3, r) * (1.0 - e * 0.5);
  float n = fract(sin(dot(gl_FragCoord.xy + u_time, vec2(12.9898, 78.233))) * 43758.5453);
  col += (n - 0.5) * 0.02;
  o = vec4(col, 1.0);
}`;
const tun = $('#tunnel');
const beats = $$('.beat', tun);
const answer = $('.answer', tun);
const scrim = $('.scrim', tun);
const hint = $('.hint', tun);
const tunP = () => { const r = tun.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); };
const RANGES = [[-1, 0.14], [0.22, 0.36], [0.44, 0.6], [0.78, 2]];
function tunUI(p) {
  beats.forEach((b, i) => {
    const [lo, hi] = RANGES[i];
    const v = sstep(lo - 0.04, lo, p) * (1 - sstep(hi, hi + 0.04, p));
    b.style.opacity = v.toFixed(3);
    b.style.transform = `translateY(${((1 - v) * (p < lo ? 18 : -18)).toFixed(1)}px)`;
  });
  const a = sstep(0.8, 0.84, p);
  answer.style.opacity = a.toFixed(3);
  answer.style.transform = `translate(-50%,-50%) scale(${(0.94 + 0.06 * a).toFixed(4)})`;
  answer.classList.toggle('on', a > 0.5);
  const fade = (1 - sstep(0.62, 0.74, p)).toFixed(3);
  scrim.style.opacity = fade;
  hint.style.opacity = (1 - sstep(0.05, 0.15, p)).toFixed(3);
}
const st = { off: 0.1, time: 0, vel: 0, lastY: scrollY };
function tunFrame(gl, res, dt, still) {
  const p = tunP();
  if (!still) {
    const v = dt > 0 ? (scrollY - st.lastY) / dt / innerHeight : 0;
    st.vel += (clamp(v, -6, 6) - st.vel) * Math.min(1, dt * 5);
    st.off += (0.012 + 0.06 * st.vel) * dt * (1 - sstep(0.7, 0.95, p));
    st.time += dt;
  }
  st.lastY = scrollY;
  gl.useProgram(res.prog.p);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, res.atlas);
  const u = res.prog.u;
  gl.uniform1i(u.u_atlas, 0);
  gl.uniform2f(u.u_res, gl.drawingBufferWidth, gl.drawingBufferHeight);
  gl.uniform1f(u.u_off, st.off);
  gl.uniform1f(u.u_time, st.time);
  gl.uniform1f(u.u_exit, sstep(0.66, 0.9, p));
  gl.uniform1f(u.u_blur, still ? 0 : clamp(Math.abs(st.vel) * 0.012, 0, 0.05));
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  tunUI(p);
}
async function bootTunnel() {
  if (noGL) return;
  try { await document.fonts.load('500 42px "JetBrains Mono"'); } catch { /* system mono */ }
  const small = Math.min(innerWidth, innerHeight) < 700;
  const cv = atlas(small);
  const g = startGL($('#gl'), { watch: tun, maxDpr: 1.5, setup: (gl) => ({ prog: program(gl, FRAG), atlas: texture(gl, cv) }), frame: tunFrame });
  if (!g) { document.documentElement.classList.add('no-gl'); return; }
  addEventListener('scroll', g.kick, { passive: true });
}
bootTunnel();

/* ---------------------------------------------------------------- method wipes */
const stage = $('.method .stage');
const panels = $$('.panel', stage);
const bars = $$('.progress i', stage);
const progress = $('.progress', stage);
const COLORS = ['#F6F2EA', '#D9FF43', '#10131C', '#10131C'];
const f1 = (n) => n.toFixed(2);
const SHAPES = [
  null,
  (t, W, H) => `circle(${f1(t * Math.hypot(W, H) * 0.56)}px at 50% 55%)`,
  (t, W, H) => { const x = t * (W + H) * 1.02; return `polygon(0 0, ${f1(x)}px 0, ${f1(x - H)}px 100%, 0 100%)`; },
  (t) => `inset(0 ${f1(50 - 50 * t)}% 0 ${f1(50 - 50 * t)}%)`,
];
const scrub = !reduced.matches;
if (scrub) stage.classList.add('scrub');
function wipe() {
  if (!stage.classList.contains('scrub')) return;
  const r = stage.getBoundingClientRect();
  const p = clamp(-r.top / Math.max(1, r.height - innerHeight));
  const W = innerWidth, H = innerHeight;
  let active = 0;
  for (let k = 1; k < panels.length; k++) {
    const lo = (k - 1) / 3 + 0.06, hi = k / 3 - 0.06;
    const t = inOut(clamp((p - lo) / (hi - lo)));
    panels[k].style.clipPath = t <= 0 ? 'inset(50%)' : t >= 1 ? 'none' : SHAPES[k](t, W, H);
    panels[k].style.visibility = t <= 0 ? 'hidden' : 'visible';
    if (t > 0.5) active = k;
  }
  bars.forEach((b, i) => b.style.setProperty('--p', f1(clamp(p * 4 - i))));
  progress.style.color = COLORS[active];
}

/* ---------------------------------------------------------------- week rail */
$$('.week').forEach((w) => {
  const mins = $$('.min', w).map((m) => parseInt(m.textContent, 10) || 0);
  const chips = $('.chips', w);
  const lis = $$('li', w);
  if (lis.length > 4) {
    lis.slice(4).forEach((li) => li.classList.add('more'));
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'showall'; b.textContent = `Show all ${lis.length} lessons`;
    b.addEventListener('click', () => { const on = w.classList.toggle('all'); b.textContent = on ? 'Show fewer' : `Show all ${lis.length} lessons`; });
    $('ol', w).after(b);
  }
  chips.innerHTML = `<span>${mins.length} lesson${mins.length > 1 ? 's' : ''}</span><span>${mins.reduce((a, b) => a + b, 0)} min</span>`;
});
const rail = $('.rail');
$$('.rb').forEach((b) => b.addEventListener('click', () => {
  const card = $('.week', rail);
  rail.scrollBy({ left: +b.dataset.dir * (card.offsetWidth + 16) * (innerWidth > 1200 ? 2 : 1), behavior: reduced.matches ? 'auto' : 'smooth' });
}));

/* ---------------------------------------------------------------- videos play only in view */
const vids = $$('video');
const io = new IntersectionObserver((es) => es.forEach((e) => {
  const v = e.target;
  if (e.isIntersecting && !reduced.matches) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause();
}), { threshold: 0.35 });
vids.forEach((v) => io.observe(v));

/* ---------------------------------------------------------------- reveals, header, buy bar */
const rv = $$('.sec h2, .sec .lede, .incl li, .offer, .later, .fit .card, .curr .head h2, .end h2, .source');
rv.forEach((el) => el.classList.add('rv'));
const ro = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
rv.forEach((el) => ro.observe(el));
const bar = $('.bar');
const hero = $('.hero');
const priceSec = $('#price');
const endSec = $('.end');
const heroScreen = $('.hero-screen');
const wide = matchMedia('(min-width:980px)');
function heroGrow() {
  if (!wide.matches || reduced.matches) { heroScreen.style.transform = ''; return; }
  const k = clamp(scrollY / (innerHeight * 0.55));
  heroScreen.style.transform = `scale(${(0.88 + 0.12 * k).toFixed(4)})`;
}
function onScroll() {
  heroGrow();
  top.classList.toggle('solid', scrollY > 30);
  const pastHero = hero.getBoundingClientRect().bottom < 80;
  const onBuy = [priceSec, endSec].some((s) => { const r = s.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; });
  bar.classList.toggle('show', pastHero && !onBuy);
  pickMood();
  wipe();
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
reduced.addEventListener('change', () => { stage.classList.toggle('scrub', !reduced.matches); panels.forEach((p) => { p.style.clipPath = ''; p.style.visibility = ''; }); onScroll(); });
onScroll();

// QA: ?y=0.5 jumps to that fraction of the page
const qy = new URLSearchParams(location.search).get('y');
if (qy !== null) requestAnimationFrame(() => scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * +qy));
