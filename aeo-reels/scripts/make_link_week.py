"""python scripts/make_link_week.py out/ig-queue/week2-link-in-bio.json [ids...] [--check]
Finishes a week of link-in-bio reels: voices the changed lines, renders 2 at a time, makes the Instagram copies, checks them.
Give ids (w54-one-sells) to redo only those. --check only checks copies that already exist."""
import contextlib, hashlib, json, os, re, shutil, subprocess, sys, time
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(HERE, "scripts"))
from ig_copy import copy
LOCK = r"C:\Users\Moqui\talking-head\work\gpu_lock"  # shared by every graphics card job on this PC
UTF8 = {**os.environ, "PYTHONUTF8": "1", "PYTHONIOENCODING": "utf-8"}  # the voice program prints symbols that crash a cp1252 pipe

def owner():
    try: return open(os.path.join(LOCK, "owner.txt"), encoding="utf-8", errors="replace").read().strip()
    except OSError: return ""

@contextlib.contextmanager
def gpu_lock():
    """The lock is a folder, so only one job can make it. Waits for other owners and only ever removes its own."""
    me, seen = f"link-week pid={os.getpid()} owner=claude", None
    while True:
        try: os.mkdir(LOCK); break
        except (FileExistsError, PermissionError):
            if owner() != seen: seen = owner(); print("waiting for gpu_lock:", seen or "(no owner written)", flush=True)
            time.sleep(30)
    try:
        with open(os.path.join(LOCK, "owner.txt"), "w", encoding="utf-8") as f: f.write(f"job={me} since={time.strftime('%Y-%m-%d %H:%M:%S')}\n")
        yield
    finally:
        if me in owner(): shutil.rmtree(LOCK)

def reel(i): return json.load(open(next(p for p in (f"src/reels-data/{i}.json", f"src/makeover/data/{i}.json") if os.path.exists(p)), encoding="utf-8"))

def to_voice(i):
    """Lines build_reel.py will voice (same key rule as there)."""
    v = hashlib.md5(json.dumps(json.load(open("voice.json", encoding="utf-8")), sort_keys=True).encode()).hexdigest()[:8]
    def key(n):
        wav = f"public/reels/{i}/vo/{n:02d}.wav"
        return open(wav + ".key").read() if os.path.exists(wav) and os.path.exists(wav + ".key") else ""
    return [n for n, b in enumerate(reel(i)["beats"], 1) if key(n) != v + hashlib.md5(b["vo"].encode()).hexdigest()]

def problems(mp4, i):
    """What is wrong with a finished copy. Empty means it can be posted."""
    if not os.path.exists(mp4): return ["no file"]
    w, h, secs = subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height:format=duration", "-of", "default=nw=1:nk=1", mp4], text=True).split()
    vol = re.search(r"mean_volume: (-?[\d.]+) dB", subprocess.run(["ffmpeg", "-hide_banner", "-i", mp4, "-map", "0:a", "-af", "volumedetect", "-f", "null", "-"], capture_output=True, text=True, errors="replace").stderr)
    dur = reel(i).get("dur", [])
    want = (sum(max(round((d + 0.35) * 30), 54) for d in dur) + 12) / 30  # same sum as reelFrames in ScriptReel.tsx
    bad = []
    if not vol or float(vol[1]) < -40: bad.append("no voice in the audio" if vol else "no audio")
    if (w, h) != ("1080", "1920"): bad.append(f"size {w}x{h}")
    if len(dur) != len(reel(i)["beats"]) or abs(float(secs) - want) > 1: bad.append(f"runs {float(secs):.1f} s, expected {want:.1f} s")
    if os.path.getsize(mp4) > 9.4e6: bad.append(f"{os.path.getsize(mp4) / 1e6:.1f} MB")
    return bad

def make(ids):
    n = sum(len(to_voice(i)) for i in ids); print(n, "lines to voice", flush=True)
    with gpu_lock() if n else contextlib.nullcontext():  # with nothing to voice this only measures the lines again
        log = []
        # "with" waits for the voice program even if this script fails, so the lock is never given back while the card is in use
        with subprocess.Popen([sys.executable, "scripts/build_reel.py", *ids], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, env=UTF8, encoding="utf-8", errors="replace") as p:
            for line in p.stdout: print(line, end="", flush=True); log.append(line)
    off = [l.strip().replace(".raw.wav", ".wav") for l in log if l.startswith(("STILL_OFF", "MISSING"))]  # the raw file is gone by now
    if p.returncode or off: sys.exit("Stopped before rendering, the voice needs a look:\n" + "\n".join(off or ["build_reel.py failed, see above"]) + "\nIf a STILL_OFF line sounds fine, run this again to accept it. If not, reword that line in its JSON.")
    subprocess.run([sys.executable, "scripts/render_lessons.py", "--workers=2", *("-".join(i.split("-")[:2]) for i in ids)])  # a failed one is reported below as "did not render"
    os.makedirs("out/ig-upload", exist_ok=True)

if __name__ == "__main__":
    os.chdir(HERE); sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    ids = ["link-" + p["id"] for p in json.load(open(args[0], encoding="utf-8")) if not args[1:] or p["id"] in args[1:]]
    if not ids: sys.exit("none of those ids are in " + args[0])
    started, failed = time.time(), 0
    if "--check" not in sys.argv: make(ids)
    for i in ids:
        src, tmp, dst = f"out/lessons/{i}.mp4", f"out/ig-upload/_{i}.mp4", f"out/ig-upload/{i}.mp4"
        if "--check" in sys.argv: bad = problems(dst, i)
        elif not os.path.exists(src) or os.path.getmtime(src) < started: bad = ["did not render"]
        else:
            try:
                try: copy(src, tmp)
                except subprocess.CalledProcessError: copy(src, tmp, enc="libx264")  # the card's encoder can be out of memory during someone else's job
                bad = problems(tmp, i)
            except (AssertionError, subprocess.CalledProcessError) as e: bad = [f"copy failed: {e}"]
            if not bad: os.replace(tmp, dst)  # a bad copy stays as _name, so it never looks ready to post
        failed += bool(bad); print("PROBLEM" if bad else "OK", i, "; ".join(bad), flush=True)
    sys.exit(1 if failed else 0)
