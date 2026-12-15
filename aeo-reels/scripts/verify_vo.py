"""Check voiced lines say what the script says. Usage: python verify_vo.py jobs.json out.json
jobs.json = [{"text": "...", "wav": "path"}]; writes [{"wav", "score", "heard"}] where score is word-match 0..1.
Runs on CPU (int8) because this machine's CUDA build of faster-whisper lacks cublas."""
import sys, json, re, difflib
from faster_whisper import WhisperModel

def norm(s):
    s = s.lower().replace("’", "'").replace("$", " dollars ")
    s = re.sub(r"[^a-z0-9' ]+", " ", s)
    return s.split()

jobs = json.load(open(sys.argv[1], encoding="utf-8"))
m = WhisperModel("large-v3", device="cpu", compute_type="int8")
out = []
for j in jobs:
    segs, _ = m.transcribe(j["wav"], language="en", beam_size=1, vad_filter=False)
    heard = " ".join(s.text for s in segs).strip()
    a, b = norm(j["text"]), norm(heard)
    score = difflib.SequenceMatcher(None, a, b).ratio() if a else 1.0
    out.append({"wav": j["wav"], "score": round(score, 3), "heard": heard})
    print(f"{score:.2f}", j["wav"][-40:], flush=True)
json.dump(out, open(sys.argv[2], "w", encoding="utf-8"), ensure_ascii=False, indent=1)
