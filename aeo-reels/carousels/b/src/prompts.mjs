// PROMPTS: a deck of index cards. Cards are dealt across the strip, so loose ones cross every edge.
import { C, W, H, page, chrome, commentBox, sendPill, readPrompts, esc, rng } from "../lib.mjs";
const P = readPrompts();
const SHOW = [11, 14, 19, 25, 29, 35];
const RULE = "#DAD9FF", N = 10;
const total = Object.keys(P).length;
const jobs = [...new Set(Object.values(P).map((p) => p.job))].map((job) => ({ job, count: Object.values(P).filter((p) => p.job === job).length }));

const blankCard = ({ x, y, w = 980, h = 640, r = 0, tone = C.card, head = 104, shadow = true }) => `
<div class="abs blank" data-prop style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;transform:rotate(${r}deg);background-color:${tone};${shadow ? "" : "box-shadow:none;"}
background-image:linear-gradient(${C.red},${C.red}),repeating-linear-gradient(to bottom,transparent 0 52px,${RULE} 52px 55px);background-size:100% 5px,100% ${h - head}px;background-position:0 ${head}px,0 ${head}px;background-repeat:no-repeat"></div>`;

const text = (t) => t.split("\n").map((l) => {
  if (!l.trim()) return `<p>&nbsp;</p>`;
  const m = l.match(/^(\d+\.|-) (.*)$/);
  const body = (s) => esc(s).replace(/\[[^\]]+\]/g, (b) => `<b>${b}</b>`);
  return m ? `<p class="li"><i>${m[1]}</i>${body(m[2])}</p>` : `<p>${body(l)}</p>`;
}).join("");
const up = (s) => s[0].toUpperCase() + s.slice(1);

const promptSlide = (n, k) => {
  const p = P[n], tabX = [44, 178, 312, 446, 312, 178][k];
  return `${chrome()}
<div class="tab" style="left:${tabX}px;top:116px"><span class="mono num">${p.n}</span><span class="job">${esc(p.job)}</span></div>
<div class="pcard" style="left:44px;top:180px;width:992px;height:1122px">
  <h2>${esc(p.title)}</h2>
  <div class="body" data-fit="32,41" data-small>${text(p.text)}</div>
  <div class="check"><span class="chip">Check</span><p>${esc(up(p.check))}</p></div>
</div>`;
};

const cover = `${chrome()}
<div class="abs" style="left:58px;top:196px;width:1050px;height:1080px;transform:rotate(-3deg);transform-origin:40% 50%">
  <div class="abs blank" style="inset:0;background-color:#fff;background-image:linear-gradient(${C.red},${C.red}),repeating-linear-gradient(to bottom,transparent 0 72px,${RULE} 72px 75px);background-size:100% 7px,100% 900px;background-position:0 134px,0 134px;background-repeat:no-repeat"></div>
  <div class="abs" style="left:44px;top:34px;font-size:66px;font-weight:750;letter-spacing:-.03em;color:${C.ink};white-space:nowrap">AI prompts for web designers</div>
  <div class="abs big" data-bleed style="left:14px;top:150px;font-size:690px;letter-spacing:-.075em;line-height:.8;color:${C.cobalt}">40</div>
  <div class="abs big" style="left:34px;top:676px;font-size:246px;letter-spacing:-.06em;color:${C.ink}">prompts</div>
  <div class="abs" style="left:46px;top:938px;font-size:62px;line-height:1;font-weight:600;letter-spacing:-.03em;color:${C.inkSoft};white-space:nowrap">Find, pitch and keep local clients</div>
</div>
<div class="abs" data-bleed style="left:800px;top:404px;transform:rotate(7deg);background:${C.citrus};color:${C.ink};font-size:104px;line-height:1;font-weight:850;letter-spacing:-.04em;padding:22px 34px 34px">free</div>`;

const index = `${chrome()}
<h1 class="abs big" data-lines="2" style="left:92px;top:112px;font-size:112px;line-height:1.21;width:960px">From finding them<br>to <span class="hl">keeping them</span></h1>
<p class="abs" style="left:96px;top:404px;font-size:46px;line-height:1;font-weight:600;letter-spacing:-.025em;color:#CFCEFF">How many prompts you get for each job</p>
${jobs.map((j, i) => {
  const y = 556 + i * 104, x = 28 + i * 32, tone = i % 2 ? C.cobaltSoft : C.card;
  return `<div class="abs div" style="left:0;top:${y}px;width:${W}px;height:${H - y + 20}px;background:${tone}"></div>
  <div class="tab big-tab" style="left:${x}px;top:${y - 80}px;background:${tone}"><span class="mono num">${j.count}</span><span class="job">${esc(j.job)}</span></div>`;
}).join("")}`;

const checks = [
  ["Quotes", "Find each one, word for word, in what you pasted."],
  ["Numbers", "Redo the math on a calculator."],
  ["Problems", "See it yourself, on your own phone."],
  ["Promises", "No rankings, no income, no new customers."],
];
const back = `${chrome()}
<div class="abs" style="left:44px;top:180px;width:992px;height:1122px;background:${C.ink}">
  <h1 class="abs big" data-lines="2" style="left:50px;top:62px;font-size:146px;width:930px">AI fills gaps<br>with guesses</h1>
  <p class="abs" style="left:54px;top:372px;font-size:54px;line-height:1.1;font-weight:600;letter-spacing:-.03em;color:#C9CBD6;width:930px" data-lines="1">So every card tells you <span class="hl" style="font-weight:800">what to check</span></p>
  ${checks.map(([a, b], i) => `<div class="abs" style="left:54px;right:54px;top:${500 + i * 150}px;border-top:3px solid #343948;padding-top:24px;display:flex;gap:28px"><span style="flex:0 0 260px;font-size:56px;line-height:1;font-weight:800;letter-spacing:-.035em">${a}</span><span style="font-size:42px;line-height:1.14;font-weight:500;letter-spacing:-.02em;color:#C9CBD6">${b}</span></div>`).join("")}
</div>`;

const cta = `${chrome()}
<p class="abs" style="left:64px;top:196px;font-size:60px;line-height:1.08;font-weight:550;letter-spacing:-.03em;color:#CFCEFF;width:900px">You just read six of them.</p>
<h1 class="abs big" data-lines="2" style="left:56px;top:284px;font-size:236px;width:980px">Want all<br>${total}?</h1>
<p class="abs serif" data-lines="1" style="left:66px;top:724px;font-size:74px;line-height:1.02;width:980px">Copy, fill the blanks, check, send.</p>
${commentBox("", { y: 850, h: 164, size: 76 })}
${sendPill({ x: 806, y: 1040, label: "Free" })}`;

const r = rng(41), mid = [];
for (let b = 2; b < N - 1; b++) mid.push(blankCard({ x: b * W - 420 + r() * 60, y: 250 + r() * 420 + (b === 2 ? 130 : 0), w: 860, h: 560, r: (b % 2 ? -1 : 1) * (5 + r() * 7), tone: b % 3 ? C.card : C.cobaltSoft }));
const pile = [[96, 250, 8, C.cobaltSoft], [60, 210, 4.5, C.card], [80, 240, -7, C.cobaltSoft]].map(([x, y, a, t]) => blankCard({ x, y, w: 990, h: 1010, r: a, tone: t })).join("");
const endPile = [[8, -11, 1190], [7, 6, 1170], [2, -4, 1200]].map(([dx, a, y], i) => blankCard({ x: 9 * W - 160 + dx * 10, y, w: 1180, h: 760, r: a, tone: i % 2 ? C.cobaltSoft : C.card })).join("");

export const html = page({
  id: "prompts", n: N, bg: C.cobalt,
  extraCss: `
.blank{border-radius:14px;box-shadow:0 0 0 2px rgba(16,19,28,.10),14px 16px 0 ${C.cobaltDeep}}
.div{box-shadow:0 -4px 0 rgba(16,19,28,.16)}
.tab{position:absolute;height:66px;display:flex;border-radius:14px 14px 0 0;overflow:hidden;color:${C.ink};background:#fff;font-size:42px;line-height:64px;font-weight:750;letter-spacing:-.025em}
.big-tab{height:82px;font-size:62px;line-height:78px;letter-spacing:-.04em;border-radius:16px 16px 0 0;box-shadow:0 -4px 0 rgba(16,19,28,.16)}.big-tab .num{font-size:50px!important;width:78px;padding:0!important;text-align:center}
.tab .num{background:${C.ink};color:${C.paper};padding:0 22px;font-weight:700;font-size:38px;letter-spacing:-.04em}.tab .job{padding:0 28px 0 22px}
.pcard{position:absolute;background:#fff;color:${C.ink};display:flex;flex-direction:column;box-shadow:14px 16px 0 ${C.cobaltDeep}}
.pcard h2{font-size:84px;line-height:.94;font-weight:850;letter-spacing:-.045em;padding:34px 44px 26px;border-bottom:6px solid ${C.red}}
.pcard .body{flex:1;min-height:0;overflow:hidden;padding:0 40px 0 44px;margin-top:8px;line-height:1.34;font-weight:500;letter-spacing:-.012em;
 background-image:linear-gradient(to bottom,transparent calc(100% - 3px),${RULE} calc(100% - 3px));background-size:100% 1.34em;background-position:0 -.16em}
.pcard .body b{font-weight:650;color:${C.cobalt}}
.pcard .body .li{padding-left:1.2em}.pcard .body .li i{font-style:normal;display:inline-block;width:1.2em;margin-left:-1.2em;color:${C.inkSoft};font-weight:600}
.pcard .check{background:${C.ink};color:${C.paper};padding:28px 44px 32px;display:flex;gap:28px;align-items:flex-start}
.pcard .check p{font-size:38px;line-height:1.2;font-weight:500;letter-spacing:-.018em}
.chip{background:${C.citrus};color:${C.ink};font-size:44px;line-height:1;font-weight:850;letter-spacing:-.03em;padding:6px 14px 11px}
`,
  under: pile + mid.join("") + endPile,
  slides: [cover, index, ...SHOW.map(promptSlide), back, cta],
});
