"""Voice + time + render script reels.
python scripts/build_reel.py [ids...] [--render] [--force]
Reads voice.json (engine + settings), makes one wav per beat in public/reels/<id>/vo/, trims silence,
sets loudness to -19 LUFS (sits under music level, not shouty), writes each line's seconds into the JSON as `dur`."""
import sys, json, os, subprocess, hashlib, glob, tempfile
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
args = [a for a in sys.argv[1:] if not a.startswith("--")]
render, force = "--render" in sys.argv, "--force" in sys.argv
voice = json.load(open(os.path.join(HERE, "voice.json"), encoding="utf-8"))
PY = {"chatterbox": r"C:\Users\Moqui\talking-head\venv\Scripts\python.exe", "wan2gp": r"C:\Users\Moqui\talking-head\venv-wan2gp\Scripts\python.exe"}
files = sorted(glob.glob(os.path.join(HERE, "src", "reels-data", "*.json")) + glob.glob(os.path.join(HERE, "src", "makeover", "data", "*.json")))
reels = [f for f in files if not args or os.path.basename(f)[:-5] in args]
vkey = hashlib.md5(json.dumps(voice, sort_keys=True).encode()).hexdigest()[:8]
jobs, post = [], []
for f in reels:
    r = json.load(open(f, encoding="utf-8")); d = os.path.join(HERE, "public", "reels", r["id"], "vo"); os.makedirs(d, exist_ok=True)
    for i, b in enumerate(r["beats"]):
        out = os.path.join(d, f"{i+1:02d}.wav"); tag = out + ".key"
        key = vkey + hashlib.md5(b["vo"].encode()).hexdigest()
        stale = force or not os.path.exists(out) or not os.path.exists(tag) or open(tag).read() != key
        if stale:
            raw = out[:-4] + ".raw.wav"; jobs.append({"text": b["vo"], "out": raw}); post.append((raw, out, tag, key))
if jobs:
    jf = os.path.join(tempfile.gettempdir(), "reel_tts_jobs.json")
    json.dump({"settings": voice["settings"], "jobs": jobs}, open(jf, "w", encoding="utf-8"))
    subprocess.run([PY[voice["engine"]], os.path.join(HERE, "scripts", f"tts_{voice['engine']}.py"), jf], check=True)
    # Re-voice lines Whisper can't match to the script (score < 0.8), with a new seed, up to 2 more tries.
    WPY = r"D:\AI Video Editor\.venv\Scripts\python.exe"
    texts = {j["out"]: j["text"] for j in jobs}
    todo = list(texts)
    for attempt in range(1, 3):
        chk = [{"text": texts[w], "wav": w} for w in todo if os.path.exists(w)]
        if not chk: break
        vin, vout = jf + ".v.json", jf + ".vo.json"
        json.dump(chk, open(vin, "w", encoding="utf-8"))
        subprocess.run([WPY, os.path.join(HERE, "scripts", "verify_vo.py"), vin, vout], check=True)
        todo = [x["wav"] for x in json.load(open(vout, encoding="utf-8")) if x["score"] < 0.8]
        print("RETRY", attempt, len(todo), "lines", flush=True)
        if not todo: break
        st = dict(voice["settings"]); st["seed"] = st.get("seed", 7) + 100 * attempt
        json.dump({"settings": st, "jobs": [{"text": texts[w], "out": w} for w in todo]}, open(jf, "w", encoding="utf-8"))
        subprocess.run([PY[voice["engine"]], os.path.join(HERE, "scripts", f"tts_{voice['engine']}.py"), jf], check=True)
    for w in todo: print("STILL_OFF", w, flush=True)
    for raw, out, tag, key in post:
        if not os.path.exists(raw): print("MISSING", raw); continue
        af = ("silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,"
              "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08,areverse,"
              "loudnorm=I=-19:TP=-3:LRA=7")
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", af, "-ar", "48000", out], check=True)
        os.remove(raw); open(tag, "w").write(key)
for f in reels:
    r = json.load(open(f, encoding="utf-8")); d = os.path.join(HERE, "public", "reels", r["id"], "vo")
    r["dur"] = [round(float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", os.path.join(d, f"{i+1:02d}.wav")])), 2) for i in range(len(r["beats"]))]
    json.dump(r, open(f, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(r["id"], "total", round(sum(r["dur"]) + 0.35 * len(r["dur"]), 1), "s")
subprocess.run(["node", os.path.join(HERE, "scripts", "gen-index.mjs")], check=True)
if render:
    os.makedirs(os.path.join(HERE, "out", "reels"), exist_ok=True)
    for f in reels:
        rid = os.path.basename(f)[:-5]; mp4 = os.path.join(HERE, "out", "reels", rid + ".mp4")
        subprocess.run(["npx", "remotion", "render", rid, mp4, "--browser-executable=C:/Program Files/Google/Chrome/Application/chrome.exe", "--log=error"], cwd=HERE, check=True, shell=True)
        print("RENDERED", mp4)
