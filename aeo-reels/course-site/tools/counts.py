"""python tools/counts.py  Rewrites lesson count, hours and worksheet count on the sales page and course index from lessons.json."""
import json, os, re
SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
d = json.load(open(f"{SITE}/learn/lessons.json", encoding="utf-8"))
n = len(d["lessons"]); hrs = round(sum(l["minutes"] for l in d["lessons"]) / 60); extra = sum(l["week"] > 8 for l in d["lessons"])
ws = len(d["files"]); ws_label = f"{ws // 10 * 10}+"
p = f"{SITE}/index.html"; t = open(p, encoding="utf-8").read()
t = re.sub(r"\b\d+(?= short video lessons| short lessons\.| lessons · about| video lessons</h3>)", str(n), t)
t = re.sub(r"<b>\d+</b> video lessons", f"<b>{n}</b> video lessons", t)
t = re.sub(r"All \d+ lessons", f"All {n} lessons", t)
t = re.sub(r"about \d+ hrs", f"about {hrs} hrs", t)
t = re.sub(r"About \d+ hours of video", f"About {hrs} hours of video", t)
t = re.sub(r"<b>\d+\+</b> worksheets", f"<b>{ws_label}</b> worksheets", t)
t = re.sub(r"<h3>\d+\+ worksheets", f"<h3>{ws_label} worksheets", t)
open(p, "w", encoding="utf-8", newline="\n").write(t)
p = f"{SITE}/learn/index.html"; t = open(p, encoding="utf-8").read()
t = re.sub(r"30 lessons over 8 weeks, plus \d+ extra lessons\.", f"30 lessons over 8 weeks, plus {extra} extra lessons.", t)
open(p, "w", encoding="utf-8", newline="\n").write(t)
print(n, "lessons,", hrs, "hrs,", ws, "worksheets")
