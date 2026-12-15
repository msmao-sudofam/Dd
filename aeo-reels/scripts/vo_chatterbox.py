import os, sys, json, time
os.environ.setdefault("HF_HOME", r"C:\Users\Moqui\talking-head\hf-cache")
import torch, soundfile as sf
from chatterbox.tts_turbo import ChatterboxTurboTTS
out = sys.argv[1]; lines = json.load(open(sys.argv[2], encoding="utf-8"))
os.makedirs(out, exist_ok=True)
m = ChatterboxTurboTTS.from_pretrained(device="cuda")
for seed in (7, 21):
    for L in lines:
        torch.manual_seed(seed)
        w = m.generate(L["text"], temperature=0.7).squeeze(0).cpu().numpy()
        p = os.path.join(out, f'{L["id"]}_s{seed}.wav'); sf.write(p, w, m.sr)
        print(p, round(len(w)/m.sr,2), "window", round(L["end"]-L["at"],1), flush=True)
