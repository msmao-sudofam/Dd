"""Build the free playbook page from chapters/*.md -> dist/index.html (one self-contained, phone-first file).
python playbook/build.py"""
import html, json, os, re, markdown
from urllib.parse import quote

HERE = os.path.dirname(os.path.abspath(__file__))
CH = [  # id, chapter file, short label, keyword, what you get, the short version
    ("site", "site.md", "Homepage checklist", "SITE", "Nine things that make a site make the phone ring, and a 60-second phone test.",
     ["Owners buy the phone ringing, not design. Judge every homepage on a phone.",
      "Nine checks: call button on every screen, proof before the pitch, clear service and town, fast load and more.",
      "Run the free check on a prospect's site before you message them. It becomes your opener.",
      "After launch, count the calls and send the owner that number every month."]),
    ("dm", "dm.md", "Cold DM pack", "DM", "Short DMs for 6 niches, every reply mapped out, and 4 follow-ups.",
     ["About 7 real messages a day, each about one business and one problem you actually found.",
      "The 4-part DM: their name, what you saw, why it costs them, a tiny yes.",
      "Ready messages for 6 niches, a demo opener and a free-audit DM with a 60-second video.",
      "Every reply mapped to the next message, then 4 follow-ups and the not-now ones."]),
    ("call", "call.md", "Sales call script", "CALL", "The whole call in order: opener, questions, price, close and every objection.",
     ["Do the 4-point check before you dial so you open with something real.",
      "Ask what one new customer is worth before you say any price.",
      "Present price last, close word for word, and never end a call without a date.",
      "A calm reply for every objection you'll hear, to say out loud."]),
    ("price", "price.md", "Pricing sheet", "PRICE", "Three tiers to copy, the job-value math, payment plans and the words.",
     ["Never send one price. Three options turn yes or no into which one.",
      "Price from what one job is worth to the owner, not from your hours.",
      "Payment plans and a founding rate make a bigger number easy to say yes to.",
      "Trade, don't discount, and add a monthly care plan so the work keeps paying."]),
    ("offer", "offer.md", "Offer template", "OFFER", "Turn a website into a reason to say yes this week.",
     ["Sell the result (booked jobs from Google), not the five pages.",
      "Fill four blanks: who, the result, the plan and a guarantee you can actually keep.",
      "Keep a full and a lite version so a tight budget doesn't end the talk.",
      "The care plan offer and a proposal template to send the same day."]),
    ("niche", "niche.md", "Niche picker", "NICHE", "Go from a blank page to one niche in about 10 minutes.",
     ["Start with a world you already know.",
      "Score up to 20 niches on one sheet. A starter list of 20 is included.",
      "Check the top three on Google Maps, 5 minutes each.",
      "Pick one, not five, and build three demos for it."]),
    ("client", "client.md", "First-client roadmap", "CLIENT", "One play, run in order: a 7-day sprint or a 4-week plan.",
     ["Pick one niche, build one demo for a real business, send it, book a call.",
      "Quote on the call, never in the DM.",
      "7-day sprint if you have a few hours a day, 4-week plan if you have an hour at night.",
      "Email, LinkedIn and zero-ad-spend ways to reach owners, plus a tracker."]),
]
URL = "https://websiteclosers-playbook.vercel.app/"

def mins(src): return max(3, round(len(src.split()) / 230))

def chapter(i):
    cid, fname, label, kw, get, short = CH[i]
    src = open(os.path.join(HERE, "chapters", fname), encoding="utf-8").read()
    src = re.sub(r"^# .*\n", "", src, count=1)  # page supplies the title
    body = markdown.markdown(src, extensions=["fenced_code", "tables", "sane_lists"])
    body = body.replace("<li>[ ] ", '<li class="todo"><input type="checkbox"> ').replace("<li>[x] ", '<li class="todo"><input type="checkbox" checked> ')
    heads = []
    def h2(m):
        hid = f"{cid}-{len(heads)+1}"; heads.append((hid, re.sub("<[^>]+>", "", m.group(1))))
        return f'<h2 class="h2" id="{hid}">{m.group(1)}</h2>'
    body = re.sub(r"<h2>(.*?)</h2>", h2, body)
    toc = "".join(f'<li><a href="#{h}">{t}</a></li>' for h, t in heads)
    tl = "".join(f"<li>{html.escape(x)}</li>" for x in short)
    nxt = (f'<a class="next" href="#{CH[i+1][0]}"><span>Next · Part {i+2:02d}</span><b>{html.escape(CH[i+1][2])}</b><i>&rarr;</i></a>'
           if i + 1 < len(CH) else '<a class="next" href="#top"><span>That\'s all 7</span><b>Back to the start</b><i>&uarr;</i></a>')
    return (f'<section id="{cid}" class="ch" data-label="{html.escape(label)}" data-n="{i+1:02d}">'
            f'<header class="chhead"><p class="eyebrow">Part {i+1:02d} of 07 · {mins(src)} min read</p><h2 class="cht">{html.escape(label)}</h2>'
            f'<p class="chget">{html.escape(get)}</p><p class="kw">Comment <b>{kw}</b> on any reel and I\'ll DM you this part</p></header>'
            f'<div class="tldr"><p class="lab">The short version</p><ul>{tl}</ul></div>'
            f'<details class="intoc"><summary>In this part ({len(heads)} sections)</summary><ol>{toc}</ol></details>'
            f'<div class="body">{body}</div>{nxt}</section>')

cards = "".join(f'<a class="card" href="#{c[0]}"><span class="cn">{i+1:02d}</span><b>{html.escape(c[2])}</b><span class="cg">{html.escape(c[4])}</span><span class="ck">{c[3]}</span></a>' for i, c in enumerate(CH)) + \
    '<a class="card start" href="#client"><span class="cn">&rarr;</span><b>New to this?</b><span class="cg">Start with Part 07, the first-client roadmap. The whole play, in order.</span></a>'
rail = "".join(f'<a href="#{c[0]}" data-for="{c[0]}"><span>{i+1:02d}</span>{html.escape(c[2])}</a>' for i, c in enumerate(CH))
chapters = "".join(chapter(i) for i in range(len(CH)))
ld = json.dumps({"@context": "https://schema.org", "@type": "Article", "headline": "The Website Closers Playbook",
                 "description": "Free playbook for web designers who sell websites to local service businesses.",
                 "url": URL, "author": {"@type": "Organization", "name": "The Website Closers", "url": "https://www.instagram.com/thewebsiteclosers/"},
                 "hasPart": [{"@type": "WebPageElement", "name": c[2], "url": URL + "#" + c[0]} for c in CH]})
fav = "data:image/svg+xml," + quote('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#10131C"/><text x="32" y="42" font-family="Arial" font-weight="900" font-size="26" text-anchor="middle" fill="#D9FF43">WC</text></svg>')

page = f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Free Playbook: Sell Websites to Local Businesses | Website Closers</title>
<meta name="description" content="Free 7-part playbook for web designers: homepage checklist, cold DMs, sales call script, pricing sheet, offer template, niche picker and a first-client roadmap.">
<link rel="canonical" href="{URL}"><link rel="icon" href="{fav}"><meta name="theme-color" content="#10131C">
<meta property="og:type" content="article"><meta property="og:title" content="The Website Closers Playbook (free)">
<meta property="og:description" content="Sell websites to local businesses: checklist, DMs, call script, pricing, offer, niche, first client.">
<meta property="og:url" content="{URL}"><meta property="og:image" content="{URL}og.png"><meta name="twitter:card" content="summary_large_image">
<meta name="claude:search" content="A free seven-part playbook for web designers who sell websites to local service businesses: homepage checklist, cold DM templates, sales call script, pricing tiers, offer template, niche picker, first-client roadmap. Dark ink cover with a citrus accent, then a paper handbook with a chapter rail, short-version boxes and one-tap copy on every script.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@600;800;900&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet">
<script type="application/ld+json">{ld}</script>
<style>
:root{{--paper:#F6F2EA;--deep:#ECE6DA;--card:#FFFDF8;--ink:#10131C;--soft:#3A3F4E;--muted:#575B69;--line:#DDD6C8;--citrus:#D9FF43;--cobalt:#3D3BF3;
--disp:"Inter Tight","Inter",system-ui,sans-serif;--sans:"Inter",-apple-system,system-ui,sans-serif;--mono:"JetBrains Mono",ui-monospace,Menlo,Consolas,monospace}}
*{{box-sizing:border-box}}html{{-webkit-text-size-adjust:100%}}
body{{margin:0;background:var(--paper);color:var(--ink);font:17px/1.65 var(--sans)}}
a{{color:var(--cobalt);text-underline-offset:3px}}
:focus-visible{{outline:3px solid var(--cobalt);outline-offset:2px;border-radius:6px}}
#prog{{position:fixed;top:0;left:0;height:3px;width:0;background:var(--cobalt);z-index:30}}
/* cover */
.cover{{background:var(--ink);color:#F6F2EA;padding:28px 20px 34px}}
.cover .in{{max-width:1080px;margin:0 auto}}
.brand{{display:flex;align-items:center;gap:10px;font:700 13px var(--mono);letter-spacing:.08em;text-transform:uppercase;color:#B9BCC6}}
.brand i{{width:28px;height:28px;border-radius:8px;background:var(--citrus);color:var(--ink);display:grid;place-items:center;font:900 12px var(--disp);font-style:normal}}
.cover h1{{font:900 clamp(38px,9.5vw,76px)/1 var(--disp);letter-spacing:-.015em;margin:22px 0 14px;text-wrap:balance;max-width:14ch}}
.cover h1 em{{font-style:normal;color:var(--citrus)}}
.cover .sub{{color:#C9CCD5;font-size:18px;max-width:56ch;margin:0 0 6px}}
.free{{display:inline-block;margin-top:14px;font:700 13px var(--mono);letter-spacing:.1em;color:var(--ink);background:var(--citrus);padding:6px 10px;border-radius:6px}}
.cards{{display:grid;gap:10px;margin-top:26px}}
.card{{display:grid;grid-template-columns:42px 1fr auto;grid-template-rows:auto auto;column-gap:12px;row-gap:2px;align-items:center;text-decoration:none;color:#F6F2EA;
 background:#1A1E2B;border:1px solid #2A2F3E;border-radius:16px;padding:14px 14px;min-height:64px;transition:border-color .15s,transform .15s}}
.card.start{{background:var(--citrus);color:var(--ink);border-color:var(--citrus)}}.card.start .cn,.card.start .cg{{color:var(--ink)}}.card.start .cn{{font:800 22px var(--disp)}}
.card:hover{{border-color:var(--citrus);transform:translateY(-1px)}}
.cn{{grid-row:1/3;font:700 14px var(--mono);color:var(--citrus)}}
.card b{{font:800 18px/1.2 var(--disp);letter-spacing:-.01em}}
.cg{{grid-column:2;font-size:14px;line-height:1.4;color:#AEB2BE}}
.ck{{grid-row:1/3;grid-column:3;font:700 13px var(--mono);color:#AEB2BE;border:1px solid #3A3F4E;border-radius:6px;padding:4px 7px}}
/* phone bar */
.bar{{position:sticky;top:0;z-index:20;background:var(--paper);border-bottom:1px solid var(--line)}}
.bar .in{{display:flex;align-items:center;gap:10px;max-width:1080px;margin:0 auto;padding:8px 14px}}
.bar .now{{flex:1;min-width:0;font:700 14px var(--sans);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}}
.bar .now span{{font:700 13px var(--mono);color:var(--muted);margin-right:6px}}
.bar button{{min-height:44px;border:0;border-radius:999px;background:var(--ink);color:#fff;font:700 14px var(--sans);padding:0 16px;cursor:pointer}}
.sheet{{position:fixed;inset:auto 0 0 0;z-index:40;background:var(--card);border-radius:20px 20px 0 0;padding:16px 14px calc(18px + env(safe-area-inset-bottom));box-shadow:0 -12px 40px rgba(16,19,28,.25);transform:translateY(105%);transition:transform .25s}}
.sheet.open{{transform:none}}.scrim{{position:fixed;inset:0;background:rgba(16,19,28,.4);z-index:35;display:none}}.scrim.open{{display:block}}
.sheet .sh{{display:flex;align-items:center;justify-content:space-between}}.sheet .x{{min-width:44px;min-height:44px;border:0;background:var(--deep);border-radius:44px;font:700 20px var(--sans);cursor:pointer;color:var(--ink)}}
.sheet p{{margin:2px 6px 10px;font:700 13px var(--mono);letter-spacing:.08em;color:var(--muted)}}
.sheet a,.rail a{{display:flex;gap:10px;align-items:center;min-height:48px;padding:0 10px;border-radius:12px;color:var(--ink);text-decoration:none;font-weight:600}}
.sheet a span,.rail a span{{font:700 12px var(--mono);color:var(--muted);width:22px}}
.sheet a.on,.rail a.on{{background:var(--ink);color:#fff}}.sheet a.on span,.rail a.on span{{color:var(--citrus)}}
/* layout */
.layout{{max-width:1080px;margin:0 auto;padding:0 20px}}
.rail{{display:none}}
main{{max-width:720px}}
.ch{{padding:40px 0 18px;scroll-margin-top:64px}}
.ch+.ch{{border-top:1px solid var(--line)}}
.eyebrow{{margin:0;font:700 13px var(--mono);letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}}
.cht{{font:900 clamp(32px,7vw,46px)/1.05 var(--disp);letter-spacing:-.02em;margin:8px 0 8px;text-wrap:balance}}
.chget{{margin:0 0 8px;font-size:18px;color:var(--soft)}}
.kw{{margin:0;color:var(--soft);font-size:15px}}.kw b{{background:var(--citrus);color:var(--ink);padding:1px 6px;border-radius:5px;font-family:var(--mono)}}
.tldr{{margin:22px 0 14px;background:var(--ink);color:#EDEFF3;border-radius:18px;padding:16px 18px 6px}}
.tldr .lab{{margin:0 0 6px;font:700 12px var(--mono);letter-spacing:.08em;text-transform:uppercase;color:var(--citrus)}}
.tldr ul{{margin:0;padding-left:18px}}.tldr li{{margin:0 0 10px;font-size:16px;line-height:1.5}}
.intoc{{border:1px solid var(--line);border-radius:14px;background:var(--card);margin:0 0 8px}}
.intoc summary{{cursor:pointer;min-height:48px;display:flex;align-items:center;padding:0 16px;font-weight:700;list-style:none}}
.intoc summary::-webkit-details-marker{{display:none}}.intoc summary::after{{content:"+";margin-left:auto;font:700 20px var(--mono)}}
.intoc[open] summary::after{{content:"\2212"}}.intoc ol{{margin:0;padding:0 18px 12px 40px}}.intoc li{{margin:6px 0;font-size:15px}}
.body h2.h2{{font:800 24px/1.2 var(--disp);letter-spacing:-.01em;margin:38px 0 8px;scroll-margin-top:72px;text-wrap:balance}}
.body h3{{font:800 18px/1.3 var(--disp);margin:26px 0 6px}}
pre{{position:relative;background:var(--card);border:1px solid var(--line);border-left:4px solid var(--ink);border-radius:14px;padding:16px 16px 14px;margin:14px 0;overflow-x:auto;white-space:pre-wrap;word-wrap:break-word;font:14.5px/1.6 var(--mono)}}
pre code{{font:inherit;background:none;padding:0}}
pre:has(button){{padding-top:50px}}
button.copy{{position:absolute;top:8px;right:8px;min-height:36px;border:0;background:var(--ink);color:#fff;font:700 13px var(--sans);padding:0 14px;border-radius:999px;cursor:pointer}}
button.copy.ok{{background:var(--citrus);color:var(--ink)}}
code{{background:var(--deep);padding:1px 5px;border-radius:5px;font:.9em var(--mono)}}
.tablewrap{{overflow-x:auto;margin:14px 0;border:1px solid var(--line);border-radius:14px;background:var(--card)}}
table{{border-collapse:collapse;width:100%;font-size:15px}}
th,td{{text-align:left;padding:10px 12px;border-bottom:1px solid var(--line);vertical-align:top}}th{{background:var(--deep);font:700 13px var(--sans)}}tr:last-child td{{border-bottom:0}}
li.todo{{list-style:none;margin-left:-22px}}li.todo input{{width:20px;height:20px;margin-right:10px;vertical-align:-4px;accent-color:var(--ink)}}
blockquote{{margin:14px 0;padding:12px 16px;border-left:4px solid var(--cobalt);background:var(--card);border-radius:0 14px 14px 0}}blockquote p{{margin:4px 0}}
.next{{display:grid;grid-template-columns:1fr auto;margin:34px 0 12px;padding:16px 18px;border-radius:16px;background:var(--card);border:1px solid var(--line);text-decoration:none;color:var(--ink)}}
.next span{{font:700 12px var(--mono);letter-spacing:.06em;color:var(--muted);text-transform:uppercase}}.next b{{grid-column:1;font:800 20px var(--disp)}}
.next i{{grid-row:1/3;grid-column:2;align-self:center;font-style:normal;font:800 24px var(--disp);width:44px;height:44px;border-radius:44px;background:var(--citrus);display:grid;place-items:center}}
footer{{background:var(--ink);color:#AEB2BE;margin-top:30px;padding:34px 20px 60px;font-size:14px}}
footer .in{{max-width:720px;margin:0 auto}}footer b{{color:#F6F2EA}}footer a{{color:var(--citrus)}}
@media (max-width:759px){{.ck{{display:none}}.card{{grid-template-columns:42px 1fr}}.card.start{{order:-1}}}}
@media (min-width:760px){{.cover{{padding:44px 32px 52px}}.cards{{grid-template-columns:1fr 1fr}}.layout{{padding:0 32px}}}}
@media (min-width:1100px){{
 .bar{{display:none}}.cover{{min-height:100vh;display:flex;align-items:center}}.cover .in{{width:100%}}.cover h1{{font-size:clamp(64px,6.6vw,96px);max-width:16ch}}.cards{{grid-template-columns:repeat(4,1fr)}}.card{{grid-template-columns:1fr auto;grid-template-rows:auto auto 1fr;align-items:start;min-height:150px;padding:18px}}
 .cn{{grid-row:1;grid-column:1}}.card b{{grid-column:1/3;grid-row:2;margin-top:10px}}.cg{{grid-column:1/3;grid-row:3}}.ck{{grid-row:1;grid-column:2}}
 .layout{{display:grid;grid-template-columns:240px 1fr;gap:56px}}
 .rnote{{margin:18px 10px 0;padding-top:16px;border-top:1px solid var(--line);font-size:14px;color:var(--soft)}}.rnote b{{background:var(--citrus);padding:0 5px;border-radius:4px;font-family:var(--mono)}}.rnote a{{display:flex;align-items:center;margin-top:4px;min-height:44px;padding:0;font-weight:600;color:var(--cobalt)}}
 .rail{{display:block;position:sticky;top:24px;align-self:start;margin-top:40px}}.rail p{{font:700 12px var(--mono);letter-spacing:.08em;color:var(--muted);margin:0 10px 8px}}
 .ch{{scroll-margin-top:16px}}.body h2.h2{{scroll-margin-top:20px}}
}}
@media (prefers-reduced-motion:reduce){{*{{transition:none!important}}}}
@media print{{.bar,.rail,.sheet,.scrim,button.copy,.intoc,#prog,.next{{display:none}}.cover{{background:#fff;color:#000}}.ch{{break-before:page}}}}
</style></head><body id="top">
<div id="prog" aria-hidden="true"></div>
<header class="cover"><div class="in">
<div class="brand"><i>WC</i>The Website Closers</div>
<h1>Sell websites to local businesses for <em>$3K+</em></h1>
<p class="sub">Everything after "I can build a site": what a homepage needs, who to message and what to say, how to run the call, what to charge and how to land the first client.</p>
<span class="free">FREE · 7 PARTS · COPY-READY SCRIPTS</span>
<nav class="cards" aria-label="Parts of the playbook">{cards}</nav>
</div></header>
<div class="bar"><div class="in"><div class="now" id="now"><span>00</span>Pick a part</div><button type="button" id="open" aria-controls="sheet" aria-expanded="false">All parts</button></div></div>
<div class="scrim" id="scrim"></div>
<nav class="sheet" id="sheet" aria-label="All parts"><div class="sh"><p>JUMP TO A PART</p><button type="button" class="x" id="close" aria-label="Close">&times;</button></div>{rail}</nav>
<div class="layout"><nav class="rail" aria-label="Parts"><p>THE PLAYBOOK</p>{rail}<div class="rnote">Want a part sent to you? Comment <b>WEB</b> on any reel.<br><a href="#top">Back to the top &uarr;</a></div></nav>
<main>{chapters}</main></div>
<footer><div class="in"><p><b>The Website Closers</b> · free playbook · <a href="https://www.instagram.com/thewebsiteclosers/">@thewebsiteclosers</a> on Instagram for a new breakdown most days.</p>
<p>Every example and price here is an example, not a promise of results. Business names are made up. Follow each platform's rules and the law where you live when you message people (for cold email in the US, CAN-SPAM).</p></div></footer>
<script>
document.querySelectorAll('table').forEach(t=>{{const w=document.createElement('div');w.className='tablewrap';t.parentNode.insertBefore(w,t);w.appendChild(t)}});
document.querySelectorAll('pre').forEach(p=>{{const b=document.createElement('button');b.type='button';b.className='copy';b.textContent='Copy';
 b.onclick=()=>{{const t=p.querySelector('code')?p.querySelector('code').innerText:p.innerText;navigator.clipboard.writeText(t.trim());b.textContent='Copied';b.classList.add('ok');setTimeout(()=>{{b.textContent='Copy';b.classList.remove('ok')}},1500)}};p.appendChild(b)}});
const sheet=document.getElementById('sheet'),scrim=document.getElementById('scrim'),open=document.getElementById('open');
const tog=v=>{{sheet.classList.toggle('open',v);scrim.classList.toggle('open',v);open.setAttribute('aria-expanded',v)}};
open.onclick=()=>tog(true);document.getElementById('close').onclick=()=>tog(false);scrim.onclick=()=>tog(false);sheet.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>tog(false)));
document.addEventListener('keydown',e=>{{if(e.key==='Escape')tog(false)}});
const now=document.getElementById('now'),prog=document.getElementById('prog'),chs=[...document.querySelectorAll('.ch')];
function spy(){{let cur=null;for(const c of chs){{if(c.getBoundingClientRect().top<120)cur=c}}
 document.querySelectorAll('[data-for]').forEach(a=>a.classList.toggle('on',cur&&a.dataset.for===cur.id));
 now.innerHTML=cur?'<span>'+cur.dataset.n+'</span>'+cur.dataset.label:'<span>00</span>Pick a part';
 const h=document.documentElement;prog.style.width=(100*h.scrollTop/Math.max(1,h.scrollHeight-h.clientHeight))+'%'}}
addEventListener('scroll',spy,{{passive:true}});spy();
</script></body></html>"""
os.makedirs(os.path.join(HERE, "dist"), exist_ok=True)
open(os.path.join(HERE, "dist", "index.html"), "w", encoding="utf-8").write(page)
print("wrote dist/index.html", len(page) // 1024, "KB")
