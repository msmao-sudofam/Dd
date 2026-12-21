"""python tools/publish_lessons.py L01 L02 ...  Compresses rendered lessons into learn/video/ and sets video + real length everywhere."""
import glob, json, os, re, subprocess, sys
SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = "C:/Users/Moqui/Projects/Dd-aeo-reels/aeo-reels/out/lessons"
os.makedirs(SITE + "/learn/video", exist_ok=True)
pages = {p: open(f"{SITE}/{p}", encoding="utf-8").read() for p in ("index.html", "learn/index.html")}
lj = SITE + "/learn/lessons.json"; raw = open(lj, encoding="utf-8").read()
for lid in sys.argv[1:]:
    src = glob.glob(f"{OUT}/{lid}-*.mp4")[0]; dst = f"{SITE}/learn/video/{lid}.mp4"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-c:v", "libx264", "-preset", "slow", "-crf", "26", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", dst], check=True)
    sec = lambda f: float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]))
    assert abs(sec(src) - sec(dst)) < 0.5, lid
    mins = max(1, round(sec(dst) / 60))
    raw, n = re.subn(rf'("id": "{lid}",.*?"minutes": )\d+(,\s*"video": )"[^"]*"', rf'\g<1>{mins}\g<2>"/learn/video/{lid}.mp4"', raw, count=1, flags=re.S); assert n == 1, lid
    for p in pages:
        pages[p], n = re.subn(rf'({lid}</span>.*?<span class="min">)\d+ min', rf"\g<1>{mins} min", pages[p], count=1, flags=re.S); assert n == 1, (p, lid)
    print(lid, mins, "min", os.path.getsize(dst) >> 20, "MB", flush=True)
json.loads(raw); open(lj, "w", encoding="utf-8", newline="\n").write(raw)
for p, t in pages.items(): open(f"{SITE}/{p}", "w", encoding="utf-8", newline="\n").write(t)
