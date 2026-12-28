"""Self-check for the makeover scripts: python src/makeover/check.py   (fills a missing `dur` with 2.6 words a second)"""
import json, pathlib, re

for f in sorted((pathlib.Path(__file__).parent / "data").glob("*.json")):
    r = json.loads(f.read_text("utf-8")); B = r["beats"]
    words = [len(b["vo"].split()) for b in B]
    if "dur" not in r:
        r["dur"] = [round(w / 2.6, 2) for w in words]
        f.write_text(json.dumps(r, indent=1, ensure_ascii=False) + "\n", "utf-8")
    said = json.dumps([r["title"], r["caption"], B], ensure_ascii=False)
    assert r["id"] == f.stem, f"{f.name}: id must match the file name, the voice script looks it up that way"
    assert 110 <= sum(words) <= 200 and 8 <= len(B) <= 13 and max(words) <= 32, (f.stem, sum(words), len(B), max(words))
    assert not re.search(r"[\u2013\u2014]|\bcomment\b|buy now|enroll|game.changer|unlock|leverage", said, re.I), f"{f.stem}: banned dash or phrase"
    assert "link in my bio" in B[-1]["vo"].lower() and len(r["dur"]) == len(B), f.stem
    assert [b["k"] for b in B if b["k"] in ("problem", "fix")] == ["problem"] * 3 + ["fix"] * 3, f.stem
    for b in B:
        for l in b.get("lines", []): assert 2 <= len(" ".join(p["t"] for p in l["parts"]).split()) <= (24 if b["k"] == "line" else 8), (f.stem, l)
        if b["k"] in ("problem", "fix"):
            page = r["pages"]["before" if b["k"] == "problem" else "after"]; s = page["spots"][b["spot"]]
            assert len(b["label"]) <= 27 and s["w"] > 0 and s["x"] >= 0 and s["x"] + s["w"] <= 390 and s["y"] + s["h"] <= page["h"], (f.stem, b["spot"], s)
    print("ok", f.stem, sum(words), "words,", round(sum(r["dur"]) + 0.35 * len(B), 1), "s")
