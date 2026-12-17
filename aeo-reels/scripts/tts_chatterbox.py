"""Chatterbox Turbo jobs (run with talking-head/venv). Same jobs.json; settings: {"ref": optional voice clip, "seed": 7, "temperature": 0.7}"""
import os, sys, json
os.environ.setdefault("HF_HOME", r"C:\Users\Moqui\talking-head\hf-cache")
import torch, soundfile as sf
from chatterbox.tts_turbo import ChatterboxTurboTTS
cfg = json.load(open(sys.argv[1], encoding="utf-8")); st = cfg["settings"]
m = ChatterboxTurboTTS.from_pretrained(device="cuda")
for j in cfg["jobs"]:
    torch.manual_seed(st.get("seed", 7))
    w = m.generate(j["text"], audio_prompt_path=st.get("ref"), temperature=st.get("temperature", 0.7), norm_loudness=False).squeeze(0).cpu().numpy()
    sf.write(j["out"], w, m.sr); print("OK", j["out"], flush=True)
