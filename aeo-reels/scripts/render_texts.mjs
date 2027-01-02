// Stills for the text-thread reels: node scripts/render_texts.mjs [t01 t04 ...]
// One bundle, one browser, one frame at a time. Full video later:
//   npx remotion render src/texts/index.tsx t01-nephew out/texts/t01-nephew.mp4 --public-dir=public/texts
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { timeline } from "../src/texts/timeline.ts";

const data = "src/texts/data", out = "out/texts", want = process.argv.slice(2);
const ids = fs.readdirSync(data).map((x) => x.replace(".json", "")).filter((id) => !want.length || want.some((w) => id.startsWith(w)));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "texts-"));
fs.mkdirSync(out, { recursive: true });
let browser;
try {
  const serveUrl = await bundle({ entryPoint: path.resolve("src/texts/index.tsx"), outDir: path.join(tmp, "b"), publicDir: path.resolve("public/texts") });
  browser = await openBrowser("chrome");
  for (const id of ids) {
    const s = JSON.parse(fs.readFileSync(`${data}/${id}.json`, "utf8")), t = timeline(s);
    const draft = t.typing.find((x) => x.draft), win = t.items.find((x) => x.label);
    const shots = { "1-hook": 0, draft: draft.typed + 0.4, win: win.labelAt + 0.9, "2-turn": t.turn, late: t.end - 0.15, "3-end": t.end + 1.6 };
    const composition = await selectComposition({ serveUrl, id, puppeteerInstance: browser });
    const files = [];
    for (const [name, sec] of Object.entries(shots)) {
      const keep = /^\d/.test(name), output = keep ? `${out}/${id}-${name}.jpg` : path.join(tmp, `${id}-${name}.jpg`);
      await renderStill({ composition, serveUrl, output, frame: Math.round(sec * 30), imageFormat: "jpeg", jpegQuality: 88, puppeteerInstance: browser });
      files.push(output);
    }
    execFileSync("ffmpeg", ["-y", "-v", "error", ...files.flatMap((x) => ["-i", x]), "-filter_complex", files.map((_, i) => `[${i}]scale=540:-1,pad=iw+20:ih+20:10:10:white[s${i}]`).join(";") + ";" + files.map((_, i) => `[s${i}]`).join("") + "xstack=inputs=6:layout=0_0|w0_0|w0+w1_0|0_h0|w0_h0|w0+w1_h0", "-frames:v", "1", "-q:v", "4", `${out}/${id}-sheet.jpg`]);
    console.log("done", id);
  }
} finally {
  await browser?.close({ silent: true });
  fs.rmSync(tmp, { recursive: true, force: true });
}
