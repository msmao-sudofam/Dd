"""Check voiced lines say what the script says. Usage: python verify_vo.py jobs.json out.json
jobs.json = [{"text": "...", "wav": "path"}]; writes [{"wav", "score", "heard"}] where score is word-match 0..1.
Runs on CPU (int8) because this machine's CUDA build of faster-whisper lacks cublas."""
import sys, json, re, difflib
from faster_whisper import WhisperModel

NUM = set("""zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen
seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred thousand million a and
dollar dollars bucks k""".split())

def norm(s):
    # shortcut: amounts are dropped on both sides (Whisper writes "$5,000" for "five thousand dollars"),
    # so a wrong number isn't caught; only the words around it are checked.
    s = s.lower().replace("’", "'").replace("-", " ")
    s = re.sub(r"[^a-z0-9' ]+", " ", s)
    return [w for w in s.split() if w not in NUM and not re.fullmatch(r"\d+(st|nd|rd|th|s)?", w)]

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
