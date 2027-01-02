"""python tools/add_extra2.py  Adds the second extra module (E13-E30) and its worksheets to lessons.json,
the sales page and the course index. Run once, then publish_lessons.py, then tools/counts.py."""
import glob, json, os, re
SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = "C:/Users/Moqui/Projects/Dd-aeo-reels/aeo-reels/src/reels-data"
WEEK, NAME = 10, "Extra · Build, calls and growth"
KEEP = "You keep: a page plan, a build kit, a cold call script, an objection bank, an add-on menu and a prompt kit."
esc = lambda s: s.replace("&", "&amp;").replace("<", "&lt;")
ls = []
for f in sorted(glob.glob(f"{SRC}/E*.json")):
    d = json.load(open(f, encoding="utf-8")); lid = d["id"][:3]
    if int(lid[1:]) < 13: continue
    ls.append({"id": lid, "week": WEEK, "title": d["title"], "minutes": 4, "video": f"/learn/video/{lid}.mp4",
               "summary": d["beats"][0]["vo"], "doNow": ". ".join(i.rstrip(".") for i in d["beats"][-1]["items"]) + "."})
assert len(ls) == 18, [l["id"] for l in ls]
files = []
for p in sorted(glob.glob(f"{SITE}/learn/files/e[0-9][0-9]-*.html")):
    n = os.path.basename(p); t = re.search(r"<title>(.*?)</title>", open(p, encoding="utf-8").read(), re.S).group(1)
    name = re.split(r"\s+[·|–-]\s+", t.strip())[0]
    files.append({"week": WEEK, "lesson": "E" + n[1:3], "name": name, "path": f"/learn/files/{n}"})
lj = f"{SITE}/learn/lessons.json"; d = json.load(open(lj, encoding="utf-8"))
assert not any(l["id"] == "E13" for l in d["lessons"]), "already added"
d["weeks"].append({"n": WEEK, "title": NAME}); d["lessons"] += ls; d["files"] += files
open(lj, "w", encoding="utf-8", newline="\n").write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")

p = f"{SITE}/index.html"; t = open(p, encoding="utf-8").read()
card = (f'<div class="week extra"><figure class="thumb"><video src="assets/media/w10.mp4" poster="assets/media/w10.jpg" muted loop playsinline preload="none" aria-hidden="true"></video></figure>'
        f'<div class="wk-body"><h3><span class="wk mono">Extra</span>Build, calls and growth</h3><p class="chips mono"></p><ol>\n'
        + "\n".join(f'<li><span class="id">{l["id"]}</span>{esc(l["title"])}<span class="min">4 min</span></li>' for l in ls)
        + f'</ol><p class="keep">{KEEP}</p></div></div>\n')
anchor = 'your own DM scripts.</p></div></div>\n'
assert t.count(anchor) == 1; t = t.replace(anchor, anchor + card)
open(p, "w", encoding="utf-8", newline="\n").write(t)

p = f"{SITE}/learn/index.html"; t = open(p, encoding="utf-8").read()
items = "\n".join(f'      <li data-id="{l["id"]}"><a href="lesson.html?id={l["id"]}"><span class="id">{l["id"]}</span><span class="lt">{esc(l["title"])}</span><span class="min">4 min</span></a><label class="chk"><input type="checkbox" data-id="{l["id"]}" hidden></label></li>' for l in ls)
sec = f'  <section class="week" aria-labelledby="w{WEEK}">\n    <h2 id="w{WEEK}" style="font-size:22px;margin:0 0 6px">{NAME}</h2>\n    <p style="margin:0 0 10px">Optional. Building the site, cold calls, closing, add-ons and growing past solo. Each lesson has its own worksheet.</p>\n    <ol class="lessons">\n{items}\n    </ol>\n  </section>\n'
i = t.index('  <p style="margin-top:24px">Lost access'); t = t[:i] + sec + t[i:]
open(p, "w", encoding="utf-8", newline="\n").write(t)
print(len(ls), "lessons,", len(files), "worksheets added")
