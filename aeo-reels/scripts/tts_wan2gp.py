"""Run a list of TTS jobs through WanGP (Qwen3-TTS, Fish Drama 3, OmniVoice...). Usage: python tts_wan2gp.py jobs.json
jobs.json = {"settings": {...WanGP settings without prompt...}, "jobs": [{"text": "...", "out": "path.wav"}]}"""
import sys, json, os, subprocess
from pathlib import Path
root = Path(os.environ.get("WANGP_ROOT", r"D:\Wan2GP-latest")); sys.path.insert(0, str(root)); os.chdir(root)
from shared.api import init
cfg = json.load(open(sys.argv[1], encoding="utf-8"))
s = init(root=root, cli_args=["--attention", "sdpa", "--profile", "1"])  # 1 = whole model on the card; the app default streams it and takes 30 s a step
for j in cfg["jobs"]:
    st = dict(cfg["settings"]); st["prompt"] = st.pop("prefix", "") + j["text"]
    r = s.submit_task(st).result()
    if not r.success:
        print("FAIL", j["out"], [e.message for e in r.errors], flush=True); continue
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", r.generated_files[0], "-ar", "48000", "-ac", "1", j["out"]], check=True)
    print("OK", j["out"], flush=True)
