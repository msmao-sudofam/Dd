"""python scripts/ig_copy.py <src.mp4> <dst.mp4>  Instagram upload copy: under 9.4 MB, standard TV-range bt709 colour, 128k AAC.
Remotion's files are full-range bt601 (yuvj420p); players that ignore that flag blow the cream paper out to white."""
import os, subprocess, sys
def copy(s, d, limit=9.4e6, enc="h264_nvenc", goal=8.9e6):
    p = lambda f, e: subprocess.check_output(["ffprobe","-v","error","-select_streams","v:0","-show_entries",e,"-of","csv=p=0",f], text=True).strip().strip(",")
    dur = float(p(s, "format=duration")); kb = min(6000, int(goal * 8 / dur / 1000) - 135)
    rng = "full" if p(s, "stream=color_range") == "pc" else "tv"; mat = "bt601" if p(s, "stream=color_space") in ("bt470bg", "smpte170m") else "bt709"
    q = ["-preset","p7","-tune","hq","-rc","vbr","-multipass","fullres"] if enc == "h264_nvenc" else ["-preset","fast","-threads","4"]
    subprocess.run(["ffmpeg","-v","error","-y","-i",s,"-vf",f"scale=in_range={rng}:in_color_matrix={mat}:out_range=tv:out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int,format=yuv420p",
        "-c:v",enc,*q,"-b:v",f"{kb}k","-maxrate",f"{int(kb*1.6)}k","-bufsize",f"{kb*2}k","-color_range","tv","-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709",
        "-c:a","aac","-b:a","128k","-movflags","+faststart",d], check=True)
    n = os.path.getsize(d)
    if n > limit and goal > 7.5e6: return copy(s, d, limit, enc, goal - 6e5)  # the encoder overshot: aim lower
    assert n <= limit, f"{d} is {n/1e6:.1f} MB"
    assert p(d, "stream=pix_fmt,color_range").startswith("yuv420p,tv"), "colour format wrong"
    assert abs(float(p(d, "format=duration")) - dur) < .3, "length changed"
    return n
if __name__ == "__main__": print(sys.argv[2], round(copy(sys.argv[1], sys.argv[2]) / 1e6, 2), "MB")
