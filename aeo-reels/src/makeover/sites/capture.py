"""Screenshot the before/after pages at 390 px, 4x, and write image names, page height and marker boxes into the reel JSON.
   python src/makeover/sites/capture.py [plumber dentist salon]      (run from aeo-reels/)
Boxes come from elements tagged data-spot, so a marker can't drift from the page. Boxes inside #bar are relative to the bar."""
import json, pathlib, subprocess, sys
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).parent
OUT = HERE.parents[2] / "public" / "makeover"
BOXES = """() => { const bar = document.querySelector('#bar'), o = bar?.getBoundingClientRect(); const r = {};
  document.querySelectorAll('[data-spot]').forEach(e => { const b = e.getBoundingClientRect(), fixed = !!bar?.contains(e);
    r[e.dataset.spot] = { x: b.x, y: b.y - (fixed ? o.y : -scrollY), w: b.width, h: b.height, ...(fixed ? { fixed } : {}) }; });
  for (const k in r) for (const n of ['x','y','w','h']) r[k][n] = Math.round(r[k][n] * 10) / 10; return r; }"""

LIVE = HERE.parents[2] / "public" / "makeover" / "live"

def film(live):
    """A film.mp4 becomes numbered frames the page can draw; they stay out of git."""
    d = live / "f"
    if not d.exists() or not any(d.iterdir()):
        d.mkdir(exist_ok=True); subprocess.run(["ffmpeg", "-v", "error", "-i", str(live / "film.mp4"), "-q:v", "4", str(d / "%03d.jpg")], check=True)

def shoot_live(browser, site):
    """The new pages are live ones; the reel runs them itself, so only their boxes and height are needed."""
    page = browser.new_page(viewport={"width": 390, "height": 844}); page.goto((LIVE / site / "index.html").as_uri()); page.evaluate("live.ready")
    assert page.evaluate("document.documentElement.scrollWidth") == 390, f"{site}: page wider than 390"
    spots = page.evaluate("""() => Object.fromEntries([...document.querySelectorAll('[data-spot]')].map(e => { const b = e.getBoundingClientRect(), r = n => Math.round(n * 10) / 10;
      return [e.dataset.spot, { x: r(b.x), y: r(b.y), w: r(b.width), h: r(b.height), ...(e.closest('#bar') ? { fixed: true } : {}) }] }))""")
    return {"live": site, "img": "", "theme": page.get_attribute("meta[name=theme-color]", "content"), "h": page.evaluate("document.body.scrollHeight"), "spots": spots}

def shoot(page, name):
    page.goto((HERE / f"{name}.html").as_uri())
    page.evaluate("document.fonts.ready")
    bad = page.evaluate("[...document.images].filter(i => !i.naturalWidth).map(i => i.src).concat(document.documentElement.scrollWidth > 390 ? ['page wider than 390'] : [])")
    assert not bad, (name, bad)
    d = {"img": f"{name}.jpg", "theme": page.get_attribute("meta[name=theme-color]", "content"), "h": page.evaluate("document.body.scrollHeight"), "spots": page.evaluate(BOXES)}
    q = dict(type="jpeg", quality=80)
    if page.query_selector("#bar"):
        d["bar"] = {"img": f"{name}-bar.jpg", "h": page.evaluate("document.querySelector('#bar').offsetHeight")}
        page.locator("#bar").screenshot(path=OUT / d["bar"]["img"], **q)
        page.add_style_tag(content="#bar{display:none!important}")
    if page.query_selector("#slider"):
        n = page.evaluate("document.querySelectorAll('#slider .s').length")
        d["slider"] = {**page.evaluate("(() => { const b = document.querySelector('#slider').getBoundingClientRect(); return { y: b.y, h: b.height } })()"), "imgs": [f"{name}-s{i+1}.jpg" for i in range(n)]}
        for i in range(n - 1, -1, -1):
            page.evaluate("i => document.querySelectorAll('#slider .s').forEach((e, j) => e.classList.toggle('on', i === j))", i)
            page.locator("#slider").screenshot(path=OUT / d["slider"]["imgs"][i], **q)
    page.screenshot(path=OUT / d["img"], full_page=True, **q)
    if page.query_selector("#hero"):  # the hero's words on a clear background; the reel plays the video or photos behind them
        h = page.evaluate("(() => { const e = document.querySelector('#hero'); return { h: e.offsetHeight, ...e.dataset, n: e.querySelectorAll('.s').length } })()")
        page.evaluate("document.body.classList.add('shot'); document.documentElement.style.background = document.body.style.background = 'transparent'")
        n = max(h["n"], 1)
        d["hero"] = {"h": h["h"], "overs": [f"{name}-hero{i+1}.png" for i in range(n)]}
        if "video" in h: d["hero"]["video"] = h["video"]
        if "imgs" in h: d["hero"]["imgs"] = [f"{name.split('-')[0]}-hero-{c}.jpg" for c in h["imgs"].split()]
        for i in range(n):
            page.evaluate("i => document.querySelectorAll('#hero .s').forEach((e, j) => e.classList.toggle('on', i === j))", i)
            page.locator("#hero").screenshot(path=OUT / d["hero"]["overs"][i], omit_background=True)
    return d

if __name__ == "__main__":
    want = sys.argv[1:] or ["plumber", "dentist", "salon"]
    with sync_playwright() as p:
        b = p.chromium.launch()
        page = b.new_page(viewport={"width": 390, "height": 790}, device_scale_factor=4)
        for site in want:
            got = {k: shoot(page, f"{site}-{k}") for k in ("before", "after") if k == "before" or not (LIVE / site).exists()}
            if (LIVE / site).exists(): film(LIVE / site); got["after"] = shoot_live(b, site)
            for f in (HERE.parent / "data").glob("*.json"):
                r = json.loads(f.read_text("utf-8"))
                if r["site"] == site:
                    r["pages"] = got
                    f.write_text(json.dumps(r, indent=1, ensure_ascii=False) + "\n", "utf-8")
            print(site, {k: (v["h"], list(v["spots"])) for k, v in got.items()})
        b.close()
