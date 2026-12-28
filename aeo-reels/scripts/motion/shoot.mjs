// Look at or render a motion reel.
//   node scripts/motion/shoot.mjs stills <Name> 0,30,60 [--samples=6] [--scale=0.4] [--out=dir]   -> frames + sheet.jpg (in out/motion/shots/<Name>)
//   node scripts/motion/shoot.mjs stills <Name> every:20 ...                                       -> a frame every 20
//   node scripts/motion/shoot.mjs film <Name> [--samples=12] [--crf=17] [--parts=4] [--cuts=103,207,369]                         -> out/motion/<Name>.mp4
//   node scripts/motion/shoot.mjs film <Name> --only=207-368 [--cuts=232,315,342]                  -> re-films those frames inside the finished MP4
//   node scripts/motion/shoot.mjs time <Name> 100-102                                              -> seconds per full-size frame
//   node scripts/motion/shoot.mjs draft <Name>                                                     -> quick small MP4 to check timing
// <Name> is a file in src/motion/ that exports `reel` ({id, component, frames}).
// Only one film renders at a time (they share the machine), and at most three still jobs.
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import { execFileSync, spawnSync } from "node:child_process"; import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler"; import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const [mode, name, list] = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const opt = (k, d) => { const a = process.argv.find((x) => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const LOCKS = path.join(os.tmpdir(), "motion-locks"); fs.mkdirSync(LOCKS, { recursive: true });
const alive = (p) => { try { process.kill(p, 0); return true; } catch { return false; } };
const lock = async (kind, slots) => { for (let told = false; ; ) { for (let i = 0; i < slots; i++) { const f = `${LOCKS}/${kind}${i}`; try { fs.writeFileSync(f, String(process.pid), { flag: "wx" }); const free = () => { try { if (fs.readFileSync(f, "utf8") === String(process.pid)) fs.unlinkSync(f); } catch {} }; process.on("exit", free); for (const s of ["SIGINT", "SIGTERM"]) process.on(s, () => { free(); process.exit(1); }); return; } catch { try { if (!alive(+fs.readFileSync(f, "utf8"))) fs.unlinkSync(f); } catch {} } } if (!told) { console.log(`waiting for a free ${kind} slot...`); told = true; } await new Promise((r) => setTimeout(r, 1500)); } };
const CH = process.env.REMOTION_CHROME ?? "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const browserExecutable = fs.existsSync(CH) ? CH : undefined, chromiumOptions = { gl: process.env.REMOTION_GL ?? (browserExecutable ? "swangle" : "angle") };
const dir = path.join(ROOT, "src/motion/.entries"); fs.mkdirSync(dir, { recursive: true }); const entry = path.join(dir, `${name}${mode === "time" ? process.pid : ""}.tsx`);
fs.writeFileSync(entry, `import React from "react"; import { Composition, registerRoot } from "remotion"; import "../../lib/theme"; import { reel } from "../${name}";\nregisterRoot(() => <Composition id={reel.id} component={reel.component} durationInFrames={reel.frames} fps={30} width={1080} height={1920} />);\n`);
await lock(mode === "film" || mode === "draft" ? "film" : "still", mode === "film" || mode === "draft" ? 1 : 3);
const serveUrl = await bundle({ entryPoint: entry, publicDir: path.join(ROOT, "public") });
const samples = opt("samples", mode === "film" ? "" : mode === "draft" ? "2" : "6"), inputProps = { ...(samples ? { samples: +samples } : {}), ...(opt("taps", "") ? { taps: opt("taps", "") } : {}) };
const composition = await selectComposition({ serveUrl, id: name, inputProps, browserExecutable, chromiumOptions, logLevel: "error" });
const common = { logLevel: "error", serveUrl, composition, inputProps, browserExecutable, chromiumOptions, timeoutInMilliseconds: 240000 };
if (mode === "time") {
  const [a, b] = list.split("-").map(Number); let t = 0, first = 0; const f = path.join(os.tmpdir(), `time-${process.pid}.mp4`);
  await renderMedia({ ...common, codec: "h264", muted: true, frameRange: [a, b], outputLocation: f, imageFormat: "jpeg", concurrency: 1, onProgress: ({ renderedFrames: r }) => { if (r >= 1 && !first) first = Date.now(); if (r > b - a && !t) t = Date.now(); } });
  console.log(`${process.argv.slice(4).join(" ")}: ${((t - first) / 1000 / (b - a)).toFixed(1)} s a frame`); fs.rmSync(f, { force: true }); process.exit(0);
}
if (mode === "stills") {
  const N = composition.durationInFrames, fr = list.startsWith("every:") ? Array.from({ length: Math.ceil(N / +list.slice(6)) }, (_, i) => i * +list.slice(6)) : list.split(",").map(Number);
  const out = path.resolve(opt("out", path.join(ROOT, "out/motion/shots", name))); fs.mkdirSync(out, { recursive: true }); for (const f of fs.readdirSync(out)) if (/^(\d{4}|sheet)\.jpg$/.test(f)) fs.rmSync(path.join(out, f)); // only its own old stills: --out can be any folder
  const t0 = Date.now(), scale = +opt("scale", "0.4");
  for (const f of fr) await renderStill({ ...common, frame: Math.min(f, N - 1), output: path.join(out, `${String(f).padStart(4, "0")}.jpg`), imageFormat: "jpeg", jpegQuality: 90, scale });
  const cols = Math.min(fr.length, +opt("cols", "5"));
  execFileSync("python3", ["-c", `
import sys,glob; from PIL import Image,ImageDraw
fs=sorted(glob.glob(sys.argv[1]+"/[0-9]*.jpg")); ims=[Image.open(f) for f in fs]; w=int(sys.argv[3]); h=int(ims[0].height*w/ims[0].width); c=int(sys.argv[2]); r=-(-len(ims)//c)
s=Image.new("RGB",(c*(w+8),r*(h+30)),"#888"); d=ImageDraw.Draw(s)
for i,(f,m) in enumerate(zip(fs,ims)): x,y=(i%c)*(w+8),(i//c)*(h+30); s.paste(m.resize((w,h)),(x,y+22)); d.text((x+4,y+4),f.split("/")[-1][:-4],fill="white")
s.save(sys.argv[1]+"/sheet.jpg",quality=88)`, out, String(cols), opt("tile", "360")]);
  console.log(`${fr.length} stills, ${((Date.now() - t0) / 1000 / fr.length).toFixed(1)} s each -> ${out}/sheet.jpg`);
} else {
  const out = path.join(ROOT, "out/motion", `${name}${mode === "draft" ? "-draft" : ""}.mp4`); fs.mkdirSync(path.dirname(out), { recursive: true }); const t0 = Date.now(); let last = 0;
  // One browser draws all its tabs on one core, so the film is split into sections with a browser each, then joined.
  const count = (f) => +(fs.existsSync(f) && spawnSync("ffprobe", ["-v", "error", "-select_streams", "v", "-count_packets", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", f], { encoding: "utf8" }).stdout.replace(/\D/g, ""));
  const N = composition.durationInFrames, n = Math.max(1, Math.min(+opt("parts", String(Math.min(4, os.cpus().length))), N)), tmp = fs.mkdtempSync(path.join(os.tmpdir(), "film-")), done = Array(n).fill(0);
  // --only=A-B re-films part of a finished film and keeps the rest untouched. A and B + 1 have to be places where sections met.
  const [A, B] = opt("only", "") ? opt("only", "").split("-").map((x, i) => +x + i) : [0, N], ends = [A, B].filter((x) => x > 0 && x < N), old = [];
  if (ends.length) {
    execFileSync("ffmpeg", ["-v", "error", "-y", "-i", out, "-map", "0:v", "-c", "copy", "-f", "segment", "-segment_frames", ends.join(","), "-reset_timestamps", "1", path.join(tmp, "old%d.mp4")]);
    [0, ...ends].forEach((a, i) => { const f = path.join(tmp, `old${i}.mp4`), b = [...ends, N][i];
      if (count(f) !== b - a) throw new Error(`The finished film can't be cut at ${ends.join(" and ")}: pick frames where sections met, or film it whole`); if (b <= A || a >= B) old.push([a, f]); });
  }
  // --cuts=103,207,369 sets where the sections meet. Holds and the end sheet are quick, so uneven cuts finish together.
  const cuts = opt("cuts", "") ? [A, ...opt("cuts", "").split(",").map(Number), B] : null, cut = (i) => (cuts ? cuts[i] : A + Math.round(((B - A) * i) / n)), files = done.map((_, i) => path.join(tmp, `${i}.mp4`));
  await Promise.all(files.map((outputLocation, i) => renderMedia({ ...common, codec: "h264", muted: true, frameRange: [cut(i), cut(i + 1) - 1], crf: +opt("crf", mode === "draft" ? "26" : "17"), scale: mode === "draft" ? 0.4 : 1, outputLocation, imageFormat: "jpeg", jpegQuality: 95, concurrency: 1, pixelFormat: "yuv420p",
    colorSpace: "bt709", // without this Instagram shows the cream paper as white
    onProgress: ({ progress }) => { done[i] = progress; const all = done.reduce((a, b) => a + b, 0) / n; if (all - last >= 0.05) { last = all; console.log(`${Math.round(all * 100)}% ${((Date.now() - t0) / 1000).toFixed(0)}s`); } } })));
  // Pieces only join if they count time in the same units, and a piece cut from the old film doesn't by itself.
  const units = spawnSync("ffprobe", ["-v", "error", "-select_streams", "v", "-show_entries", "stream=time_base", "-of", "csv=p=0", files[0]], { encoding: "utf8" }).stdout.trim().split("/")[1];
  for (const o of old) { const f = o[1].replace(".mp4", "-same.mp4"); execFileSync("ffmpeg", ["-v", "error", "-y", "-i", o[1], "-c", "copy", "-video_track_timescale", units, f]); o[1] = f; }
  fs.writeFileSync(path.join(tmp, "list.txt"), [...old, ...files.map((f, i) => [cut(i), f])].sort((a, b) => a[0] - b[0]).map(([, f]) => `file '${f}'`).join("\n"));
  const mp3 = path.join(ROOT, "public/motion", `${name}.mp3`), sound = fs.existsSync(mp3) ? ["-i", mp3, "-map", "0:v", "-map", "1:a", "-c:a", "aac", "-b:a", "256k", "-t", String(N / 30)] : [];
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", path.join(tmp, "list.txt"), ...sound, "-c:v", "copy", "-movflags", "+faststart", path.join(tmp, "done.mp4")]);
  if (count(path.join(tmp, "done.mp4")) !== N) throw new Error(`The joined film has ${count(path.join(tmp, "done.mp4"))} of ${N} frames. The old film is untouched, and the pieces are in ${tmp}`);
  fs.copyFileSync(path.join(tmp, "done.mp4"), out); fs.rmSync(tmp, { recursive: true, force: true });
  const p = spawnSync("ffprobe", ["-v", "error", "-show_entries", "stream=codec_type,width,height,r_frame_rate:format=duration,size", "-of", "compact", out], { encoding: "utf8" }).stdout; console.log(out, "\n" + p);
}
process.exit(0);
