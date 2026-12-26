"""python tools/add_extra.py  Adds the extra module (E01-E12) to lessons.json, the landing page and the course index. Run once."""
import glob, json, os, re
SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = "C:/Users/Moqui/Projects/Dd-aeo-reels/aeo-reels/src/reels-data"
WEEK, NAME, KEEP = 9, "Extra · Foundations and outreach", "You keep: a positioning sentence, a brand sheet, a LinkedIn profile and your own DM scripts."
ls = []
for f in sorted(glob.glob(f"{SRC}/E*.json")):
    d = json.load(open(f, encoding="utf-8")); lid = d["id"][:3]
    ls.append({"id": lid, "week": WEEK, "title": d["title"], "minutes": 4, "video": f"/learn/video/{lid}.mp4",
               "summary": d["beats"][0]["vo"], "doNow": ". ".join(d["beats"][-1]["items"]) + "."})
lj = f"{SITE}/learn/lessons.json"; d = json.load(open(lj, encoding="utf-8"))
assert not any(l["id"] == "E01" for l in d["lessons"]), "already added"
d["weeks"].append({"n": WEEK, "title": NAME}); d["lessons"] += ls
open(lj, "w", encoding="utf-8", newline="\n").write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
esc = lambda s: s.replace("&", "&amp;").replace("<", "&lt;")
p = f"{SITE}/index.html"; t = open(p, encoding="utf-8").read()
block = f'  <div class="week"><h3>{NAME}</h3><p class="keep">{KEEP}</p><ol>\n' + "\n".join(
    f'    <li><span class="id">{l["id"]}</span>{esc(l["title"])}<span class="min">4 min</span></li>' for l in ls) + "</ol></div>\n</section>"
t = t.replace('<span class="min">4 min</span></li></ol></div>\n</section>', '<span class="min">4 min</span></li></ol></div>\n' + block, 1)
t = t.replace("30 short video lessons", "42 short video lessons").replace("30 short lessons.", "42 short lessons.").replace("<b>30 video lessons</b>", "<b>42 video lessons</b>").replace("All 30 lessons", "All 42 lessons")
open(p, "w", encoding="utf-8", newline="\n").write(t)
p = f"{SITE}/learn/index.html"; t = open(p, encoding="utf-8").read()
items = "\n".join(f'      <li data-id="{l["id"]}"><a href="lesson.html?id={l["id"]}"><span class="id">{l["id"]}</span><span class="lt">{esc(l["title"])}</span><span class="min">4 min</span></a><label class="chk"><input type="checkbox" data-id="{l["id"]}" hidden></label></li>' for l in ls)
sec = f'  <section class="week" aria-labelledby="w{WEEK}">\n    <h2 id="w{WEEK}" style="font-size:22px;margin:0 0 6px">{NAME}</h2>\n    <p style="margin:0 0 10px">Optional. Watch any of these when the main lesson moves too fast for you.</p>\n    <ol class="lessons">\n{items}\n    </ol>\n  </section>\n'
i = t.index('  <p style="margin-top:24px">Lost access'); t = t[:i] + sec + t[i:]
t = t.replace("30 lessons over 8 weeks.", "30 lessons over 8 weeks, plus 12 extra lessons.")
open(p, "w", encoding="utf-8", newline="\n").write(t)
print(len(ls), "extra lessons added")
