"""Build the free playbook page from chapters/*.md -> dist/index.html (one self-contained, phone-first file).
python playbook/build.py"""
import html, os, re, markdown

HERE = os.path.dirname(os.path.abspath(__file__))
CH = [
    ("sales", "sales-page.md", "Sales page copy", ""),
    ("program", "PROGRAM.md", "The program + your decisions", ""),
    ("wk1", "curriculum/weeks-0-4.md", "Lessons: weeks 0 to 4", ""),
    ("wk2", "curriculum/weeks-5-8.md", "Lessons: weeks 5 to 8", ""),
    ("tpl", "templates/*.md", "Contracts + templates", ""),
    ("ops", ["ops/application.md", "ops/emails.md", "ops/skool-build-sheet.md", "ops/payments-setup.md", "ops/launch-plan.md"], "Funnel, Skool, payments, launch", ""),
    ("enroll", "call-script.md", "Enrollment call + DMs", ""),
    ("rival", "COMPETITOR-SKOOL.md", "What his Skool has", ""),
]

def chapter(cid, fname, label, kw, n):
    import glob
    files = fname if isinstance(fname, list) else sorted(glob.glob(os.path.join(HERE, "program", fname)))
    parts = [open(os.path.join(HERE, "program", f), encoding="utf-8").read() for f in files]
    if len(parts) == 1:
        src = re.sub(r"^# .*\n", "", parts[0], count=1)  # page supplies the title
    else:  # each file's own title becomes a sub-heading
        src = "\n\n".join(re.sub(r"^# ", "## ", re.sub(r"^(#{2,5}) ", r"#\1 ", t, flags=re.M), count=1) for t in parts)
    body = markdown.markdown(src, extensions=["fenced_code", "tables", "sane_lists"])
    body = body.replace("<li>[ ] ", '<li class="todo"><input type="checkbox"> ').replace("<li>[x] ", '<li class="todo"><input type="checkbox" checked> ')
    body = re.sub(r"<h2>", f'<h2 class="h2">', body)
    return (f'<section id="{cid}" class="ch"><div class="chhead"><span class="num">{n:02d}</span>'
            f'<div><h1>{html.escape(label)}</h1></div></div>{body}</section>')

nav = "".join(f'<a href="#{c}"><span>{i+1:02d}</span>{html.escape(l)}</a>' for i, (c, _, l, _) in enumerate(CH))
chapters = "".join(chapter(c, f, l, k, i + 1) for i, (c, f, l, k) in enumerate(CH))

page = f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Close and Keep: paid program draft</title>
<meta name="claude:search" content="Private review draft of a paid coaching program for web designers who sell websites to local businesses. Sections for the sales page copy, the program plan with tiers and open decisions, the enrollment call script, and competitor notes. Paper page with sticky section pills, like a proposal or offer doc.">
<meta name="description" content="Free playbook for web designers: homepage checklist, cold DMs, sales call script, pricing, offers, niche picker and a first-client roadmap.">
<style>
:root{{--paper:#F6F2EA;--deep:#ECE6DA;--ink:#10131C;--soft:#3A3F4E;--muted:#7C8090;--line:#DDD6C8;--citrus:#D9FF43;--cobalt:#3D3BF3}}
*{{box-sizing:border-box}}html{{scroll-behavior:smooth;scroll-padding-top:70px}}
body{{margin:0;background:var(--paper);color:var(--ink);font:17px/1.6 -apple-system,BlinkMacSystemFont,"Inter","Segoe UI",sans-serif;-webkit-text-size-adjust:100%}}
.wrap{{max-width:760px;margin:0 auto;padding:0 20px}}
header.top{{padding:40px 0 18px}}
.tag{{display:inline-block;background:var(--citrus);font-weight:800;font-size:13px;letter-spacing:.12em;padding:6px 10px;border-radius:8px}}
.top h1{{font-size:40px;line-height:1.05;letter-spacing:-.03em;margin:16px 0 10px}}
.top p{{color:var(--soft);margin:0 0 6px}}
nav.toc{{position:sticky;top:0;z-index:5;background:rgba(246,242,234,.94);backdrop-filter:blur(8px);border-bottom:1px solid var(--line);overflow-x:auto;white-space:nowrap;-webkit-overflow-scrolling:touch}}
nav.toc .in{{max-width:760px;margin:0 auto;padding:10px 16px;display:flex;gap:8px}}
nav.toc a{{display:inline-flex;gap:6px;align-items:center;text-decoration:none;color:var(--ink);font-weight:700;font-size:14px;padding:8px 12px;border:1px solid var(--line);border-radius:999px;background:#fff}}
nav.toc a span{{font:600 12px ui-monospace,Menlo,monospace;color:var(--muted)}}
.ch{{padding:44px 0 10px;border-bottom:1px solid var(--line)}}
.chhead{{display:flex;gap:14px;align-items:flex-start;margin-bottom:8px}}
.num{{flex:none;width:46px;height:46px;border-radius:46px;background:var(--ink);color:var(--citrus);display:grid;place-items:center;font:700 16px ui-monospace,Menlo,monospace;margin-top:4px}}
.ch h1{{font-size:30px;line-height:1.1;letter-spacing:-.025em;margin:0}}
.kw{{margin:4px 0 0;color:var(--muted);font-size:14px}}.kw b{{background:var(--citrus);color:var(--ink);padding:0 5px;border-radius:4px}}
h2.h2{{font-size:23px;letter-spacing:-.02em;margin:34px 0 8px}}h3{{font-size:18px;margin:24px 0 6px}}
a{{color:var(--cobalt)}}
pre{{position:relative;background:#fff;border:1px solid var(--line);border-radius:14px;padding:16px 16px 14px;overflow-x:auto;white-space:pre-wrap;word-wrap:break-word;font:15px/1.55 ui-monospace,Menlo,Consolas,monospace}}
pre code{{font:inherit}}
button.copy{{position:absolute;top:8px;right:8px;border:0;background:var(--ink);color:#fff;font:700 12px -apple-system,sans-serif;padding:7px 11px;border-radius:999px;cursor:pointer}}
button.copy.ok{{background:var(--citrus);color:var(--ink)}}
code{{background:var(--deep);padding:1px 5px;border-radius:5px;font-size:.92em}}pre code{{background:none;padding:0}}
.tablewrap{{overflow-x:auto;margin:14px 0}}table{{border-collapse:collapse;width:100%;font-size:15px;background:#fff;border-radius:12px;overflow:hidden}}
th,td{{text-align:left;padding:10px 12px;border-bottom:1px solid var(--line);vertical-align:top}}th{{background:var(--deep);font-size:13px}}
li.todo{{list-style:none;margin-left:-22px}}li.todo input{{width:18px;height:18px;margin-right:8px;vertical-align:-3px;accent-color:var(--ink)}}
blockquote{{margin:14px 0;padding:10px 16px;border-left:4px solid var(--citrus);background:#fff;border-radius:0 12px 12px 0}}
footer{{padding:36px 0 60px;color:var(--muted);font-size:14px}}
@media (min-width:700px){{.top h1{{font-size:52px}}}}
@media print{{nav.toc,button.copy{{display:none}}.ch{{break-before:page}}}}
</style></head><body>
<header class="top wrap"><span class="tag">DRAFT · NOT LIVE</span>
<h1>Close &amp; Keep: the paid program</h1>
<p>Group $1,997 is the main offer. Self-paced $497 and done-with-you $4,997 sit either side. Every decision you need to make is listed at the end of the program section.</p>
<p style="font-size:14px;color:var(--muted)">Review copy for Mo. Nothing here is live or for sale yet.</p></header>
<nav class="toc"><div class="in">{nav}</div></nav>
<main class="wrap">{chapters}</main>
<footer class="wrap">Examples and prices in this playbook are examples, not promises of results. Business names are made up. Follow each platform's rules and the law where you live when you message people (for cold email in the US, CAN-SPAM).<br><br>The Website Closers · @thewebsiteclosers</footer>
<script>
document.querySelectorAll('table').forEach(t=>{{const w=document.createElement('div');w.className='tablewrap';t.parentNode.insertBefore(w,t);w.appendChild(t)}});
document.querySelectorAll('pre').forEach(p=>{{const b=document.createElement('button');b.className='copy';b.textContent='Copy';b.onclick=()=>{{navigator.clipboard.writeText(p.innerText.replace(/Copy(ed)?$/,'').trim());b.textContent='Copied';b.classList.add('ok');setTimeout(()=>{{b.textContent='Copy';b.classList.remove('ok')}},1500)}};p.appendChild(b)}});
</script></body></html>"""
os.makedirs(os.path.join(HERE, "dist"), exist_ok=True)
open(os.path.join(HERE, "dist", "program.html"), "w", encoding="utf-8").write(page)
print("wrote dist/program.html", len(page) // 1024, "KB")
