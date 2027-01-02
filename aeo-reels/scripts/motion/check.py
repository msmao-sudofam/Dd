"""python3 scripts/motion/check.py out/motion/<Name>.mp4   Checks a finished film and tiles its frames to look at.
Prints what is wrong, and writes <Name>-check/sheet.jpg (every 15th frame) and jumps.jpg (around the hardest changes) next to it."""
import json, os, re, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw
src = sys.argv[1]; out = os.path.splitext(src)[0] + "-check"; os.makedirs(out, exist_ok=True); bad = []
run = lambda *a: subprocess.run(a, capture_output=True, text=True)
info = json.loads(run("ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", src).stdout)
v = next(s for s in info["streams"] if s["codec_type"] == "video"); a = next((s for s in info["streams"] if s["codec_type"] == "audio"), None)
for want, got in ((("1080x1920"), f"{v['width']}x{v['height']}"), ("30/1", v["r_frame_rate"]), ("yuv420p", v["pix_fmt"]), ("tv", v.get("color_range")), ("bt709", v.get("color_space"))):
    if want != got: bad.append(f"wants {want}, is {got}")
W, H = 270, 480
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-vf", f"scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
F = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3); N = len(F); light = F.mean((1, 2, 3)); step = np.array([np.abs(F[i].astype(np.int16) - F[i - 1]).mean() if i else 0 for i in range(N)])
if a is None: bad.append("no sound")
else:
    if abs(float(a["duration"]) - N / 30) > 0.1: bad.append(f"sound is {a['duration']} s, picture is {N / 30:.2f} s")
    log = run("ffmpeg", "-hide_banner", "-nostats", "-i", src, "-af", "ebur128=peak=true", "-f", "null", "-").stderr; I = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", log)[-1]); P = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", log)[-1])
    print(f"loudness {I} LUFS, peak {P} dB");
    if not -15 <= I <= -13: bad.append(f"loudness {I}, wants about -14")
    if P > -1: bad.append(f"peak {P}, wants -1 or lower")
# One frame much lighter or darker than both neighbours is a flash: usually the camera passing through something.
# It has to break from the movement around it, so an object turning past the light doesn't count.
for i in range(2, N - 2):
    d0, d1 = light[i] - light[i - 1], light[i] - light[i + 1]; before, after = abs(light[i - 1] - light[i - 2]), abs(light[i + 2] - light[i + 1])
    if d0 * d1 > 0 and abs(d0) > max(25, 2.5 * before) and abs(d1) > max(25, 2.5 * after): bad.append(f"flash at frame {i} (brightness {light[i - 1]:.0f}, {light[i]:.0f}, {light[i + 1]:.0f})")
def tile(fs, cols, name):
    s = Image.new("RGB", (cols * (W + 6), -(-len(fs) // cols) * (H + 22)), "#888"); d = ImageDraw.Draw(s)
    for k, f in enumerate(fs): x, y = k % cols * (W + 6), k // cols * (H + 22); s.paste(Image.fromarray(F[f]), (x, y + 18)); d.text((x + 4, y + 3), str(f), fill="white")
    s.save(f"{out}/{name}.jpg", quality=88)
tile([*range(0, N, 15), N - 1], 10, "sheet"); hard = sorted(np.argsort(-step)[:6]); tile(sorted({min(N - 1, max(0, f + k)) for f in hard for k in (-2, -1, 0, 1, 2)}), 10, "jumps")
print(f"{N} frames, {N / 30:.2f} s, {os.path.getsize(src) / 1e6:.1f} MB -> look at {out}/sheet.jpg and jumps.jpg"); print("\n".join("PROBLEM " + b for b in bad) or "no problems found"); sys.exit(bool(bad))
