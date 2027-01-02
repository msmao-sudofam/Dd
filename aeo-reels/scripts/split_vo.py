"""Cut one long narration into a reel's lines: split_vo.py <reel id> narration.mp3 words.json   (words.json comes from words.py)
Writes public/reels/<id>/vo/NN.wav and `dur`. A beat's `hold` adds that many quiet seconds after its line."""
import difflib, glob, hashlib, json, os, re, subprocess, sys
rid, mp3, wj = sys.argv[1:4]; TEMPO = 1.05
f = glob.glob(f"src/*/{rid}.json") + glob.glob(f"src/makeover/data/{rid}.json"); f = f[0]
r = json.load(open(f, encoding="utf-8")); W = json.load(open(wj))
norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
script, first = [], []
for b in r["beats"]: first.append(len(script)); script += [norm(w) for w in b["vo"].split()]
heard = [norm(w[0]) for w in W]
m = difflib.SequenceMatcher(None, script, heard, autojunk=False); at = {a + k: b + k for a, b, n in m.get_matching_blocks() for k in range(n)}
print("matched", round(m.ratio(), 3)); assert m.ratio() > 0.9, "the recording doesn't say the script"
def start(i):  # the cut goes in the gap before a line's first word
    k = next(at[j] - (j - i) for j in range(i, len(script)) if j in at)
    return 0 if k <= 0 else (max(W[k - 1][2], W[k][1] - 0.5) + W[k][1]) / 2
cuts = [start(i) for i in first] + [None]
d = f"public/reels/{rid}/vo"; os.makedirs(d, exist_ok=True); full = f"{d}/full.wav"
ff = lambda *a: subprocess.run(["ffmpeg", "-y", "-v", "error", *a], check=True)
ff("-i", mp3, "-af", "loudnorm=I=-19:TP=-3:LRA=7", "-ar", "48000", full)
trim = "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05"
r["dur"] = []
for n, b in enumerate(r["beats"]):
    out = f"{d}/{n+1:02d}.wav"; a = ["-ss", str(cuts[n])] + (["-to", str(cuts[n + 1])] if cuts[n + 1] else [])
    ff(*a, "-i", full, "-af", f"{trim},areverse,{trim.replace('0.05', '0.08')},areverse,atempo={TEMPO}" + (f",apad=pad_dur={b['hold']}" if b.get("hold") else ""), out)
    r["dur"].append(round(float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", out])), 2))
    vk = hashlib.md5(json.dumps(json.load(open("voice.json", encoding="utf-8")), sort_keys=True).encode()).hexdigest()[:8]
    open(out + ".key", "w").write(vk + hashlib.md5(b["vo"].encode()).hexdigest())  # so the local voice doesn't replace it
os.remove(full); json.dump(r, open(f, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(rid, r["dur"], round(sum(r["dur"]) + 0.35 * len(r["dur"]), 1), "s")
