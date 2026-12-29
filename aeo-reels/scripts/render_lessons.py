"""python scripts/render_lessons.py L02 L03 ... [--workers=2]  Bundles once, then renders lessons to out/lessons, 4 at a time unless told otherwise."""
import glob, os, shutil, subprocess, sys, tempfile, time
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(HERE)
CHROME = r"C:/Program Files/Google/Chrome/Application/chrome.exe"
ids = [os.path.basename((glob.glob(f"src/reels-data/{a}-*.json") + glob.glob(f"src/makeover/data/{a}-*.json"))[0])[:-5] for a in sys.argv[1:] if not a.startswith("--")]
workers = next((int(a[10:]) for a in sys.argv[1:] if a.startswith("--workers=")), 4)
site = tempfile.mkdtemp(prefix="lessons-bundle-"); os.makedirs("out/lessons", exist_ok=True)
npx = shutil.which("npx")
subprocess.run([npx, "remotion", "bundle", "src/lessons-entry.tsx", f"--out-dir={site}", "--log=error"], check=True)
def go(i):
    t = time.time()
    # Render to a temp name first, so a half-finished file never looks like a finished lesson.
    tmp = f"out/lessons/_{i}.mp4"
    r = subprocess.run([npx, "remotion", "render", site, i, tmp, f"--browser-executable={CHROME}", "--concurrency=4", "--log=error"])
    if r.returncode == 0: os.replace(tmp, f"out/lessons/{i}.mp4")
    print("OK" if r.returncode == 0 else "FAIL", i, round((time.time() - t) / 60, 1), "min", flush=True); return r.returncode
with ThreadPoolExecutor(workers) as ex: codes = list(ex.map(go, ids))
shutil.rmtree(site, ignore_errors=True); sys.exit(any(codes))
