"""Builds learn/files/*.html (printable, copyable worksheets) from the program curriculum + templates, and points lessons.json at them."""
import html, json, os, re, sys, markdown
SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PROG = "C:/Users/Moqui/Projects/Dd-aeo-reels/aeo-reels/playbook/program/"
rd = lambda p: open(p, encoding="utf-8").read().replace("\r\n", "\n")
sec = {}
for f in ("curriculum/weeks-0-4.md", "curriculum/weeks-5-8.md"):
    t = rd(PROG + f)
    heads = [(m.start(), len(m[1]), m[2]) for m in re.finditer(r"^(#{1,4}) (.+)$", re.sub(r"```.*?```", lambda m: re.sub(r"[^\n]", " ", m[0]), t, flags=re.S), re.M)]
    for i, (pos, lv, name) in enumerate(heads):
        m = re.match(r"(?:Worksheet|Template|Script|Checklist)(?: (\d[A-H]))?: (.+)", name)
        if m:
            end = next((p for p, l, _ in heads[i + 1:] if l <= lv), len(t))
            sec[m[1] or m[2].split(" (")[0].lower()] = t[pos:end].split("\n", 1)[1]
WHOLE = {"Proposal template": "proposal-template", "Client onboarding questionnaire": "client-onboarding-questionnaire", "Care plan agreement": "care-plan-agreement"}
FIX = json.load(open(os.path.join(SITE, "tools/fixes.json"), encoding="utf-8"))
PAGE = """<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>{t} | Close &amp; Keep</title><link rel="icon" href="/assets/favicon.svg"><style>
body{{margin:0;background:#F6F1E7;color:#10131C;font:17px/1.6 Inter,system-ui,sans-serif}}main{{max-width:820px;margin:0 auto;padding:20px 18px 70px}}h1{{font-size:clamp(28px,6vw,42px);line-height:1.1;letter-spacing:-.03em;margin:18px 0}}h2,h3,h4{{line-height:1.25;margin:28px 0 8px}}
pre{{background:#fff;border:1px solid #ddd6c8;border-radius:14px;padding:18px;white-space:pre-wrap;overflow-wrap:anywhere;font:15px/1.6 "JetBrains Mono",ui-monospace,Consolas,monospace}}.tw{{overflow-x:auto}}table{{border-collapse:collapse;width:100%;background:#fff;font-size:15px}}td,th{{border:1px solid #ddd6c8;padding:9px;text-align:left;vertical-align:top;min-width:90px}}ul.t{{list-style:none;padding:0}}
.bar{{display:flex;gap:10px;flex-wrap:wrap}}.bar a,.bar button{{min-height:46px;padding:0 20px;border-radius:99px;border:2px solid #10131C;background:none;color:#10131C;font-family:inherit;font-weight:700;font-size:16px;line-height:1;display:inline-flex;align-items:center;text-decoration:none;cursor:pointer}}.bar button.p{{background:#D8FF3E}}
@media print{{.bar{{display:none}}body{{background:#fff}}main{{padding:0;max-width:none}}pre{{border:0;padding:0}}}}</style></head><body><main><div class="bar"><a href="/learn/">Back to the course</a><button class="p" id="c">Copy it all</button><button onclick="print()">Print or save PDF</button></div><h1>{t}</h1><div id="b">{b}</div></main><script>
document.getElementById("c").onclick=function(){{var e=this;navigator.clipboard.writeText(document.getElementById("b").innerText).then(function(){{e.textContent="Copied"}},function(){{e.textContent="Select the text and copy"}})}}</script></body></html>"""
p = os.path.join(SITE, "learn/lessons.json"); d = json.load(open(p, encoding="utf-8")); raw = rd(p)
os.makedirs(os.path.join(SITE, "learn/files"), exist_ok=True)
miss, words = [], []
for f in d["files"]:
    code = re.match(r"(\d[A-H]) (.+)", f["name"]); title = code[2] if code else f["name"]
    key = code[1] if code else {"DM self-check sheet": "dm review submission format"}.get(title, title.lower())
    if title in WHOLE: src = re.sub(r"\A# .+\n", "", rd(PROG + f"templates/{WHOLE[title]}.md"))
    else: src = sec.get(key)
    slug = os.path.splitext(os.path.basename(f["path"]))[0]
    if src is None: miss.append(f["name"]); continue
    for a, b in FIX.get(slug, []):
        if a not in src: sys.exit(f"fix not found in {slug}: {a!r}")
        src = src.replace(a, b)
    src = re.sub(r"^(\s*[-*]) \[ \] ", r"\1 ☐ ", src.strip().rstrip("-").strip(), flags=re.M)
    for w in re.findall(r".*(?:reviewer|submi|thread|cohort|hot seat|white-label|registered prospect|skool|the studio|Call [AB]\b).*", src, re.I): words.append(f"{slug}: {w.strip()[:150]}")
    b = markdown.markdown(src, extensions=["fenced_code", "tables", "sane_lists"]).replace("<table>", '<div class="tw"><table>').replace("</table>", "</table></div>")
    open(os.path.join(SITE, f"learn/files/{slug}.html"), "w", encoding="utf-8", newline="\n").write(PAGE.format(t=html.escape(title[0].upper() + title[1:]), b=b))
    raw = raw.replace(f'files/{slug}.md"', f'files/{slug}.html"')
open(p, "w", encoding="utf-8", newline="\n").write(raw)
print("missing", miss, "| built", len(os.listdir(os.path.join(SITE, "learn/files")))); print("\n".join(words))
