"""finish.py <reel id>...  Renders voiced reels, makes the Instagram copies in out/ig-upload and checks them."""
import os,sys,subprocess
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); sys.path.insert(0,"scripts"); sys.stdout.reconfigure(encoding="utf-8",errors="replace")
import make_link_week as m
ids=sys.argv[1:]
m.make(ids)
for i in ids:
    d=f"out/ig-upload/{i}.mp4"
    try: m.copy(f"out/lessons/{i}.mp4",d)
    except subprocess.CalledProcessError: m.copy(f"out/lessons/{i}.mp4",d,enc="libx264")
    print("RESULT",i,m.problems(d,i) or "OK",flush=True)
