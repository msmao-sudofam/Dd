"""Copies of the queued reels that fit the 10 MB browser upload limit -> out/ig-upload/<id>.mp4 (originals untouched)."""
import json, os, shutil, subprocess
from concurrent.futures import ThreadPoolExecutor
LIMIT = 9.4e6
def run(x):
    s, d = f"out/reels/{x['id']}.mp4", f"out/ig-upload/{x['id']}.mp4"
    if os.path.exists(d) and os.path.getsize(d) <= LIMIT: return
    if os.path.getsize(s) <= LIMIT: shutil.copy2(s, d); return
    dur = float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",s]))
    kb = int(8.8e6 * 8 / dur / 1000) - 128
    subprocess.run(["ffmpeg","-v","error","-y","-i",s,"-c:v","libx264","-preset","medium","-b:v",f"{kb}k","-maxrate",f"{kb*2}k","-bufsize",f"{kb*2}k","-pix_fmt","yuv420p","-threads","4","-c:a","aac","-b:a","128k","-movflags","+faststart",d], check=True)
q = json.load(open("out/ig-queue/queue.json", encoding="utf-8"))
list(ThreadPoolExecutor(3).map(run, q))
big = [x["id"] for x in q if os.path.getsize(f"out/ig-upload/{x['id']}.mp4") > LIMIT]
print(len(q), "ready, over limit:", big); assert not big
