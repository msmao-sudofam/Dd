// node src/texts/validate.mjs [files...]  Checks text-thread scripts against the same timing the reel plays. Needs Node 22.18+.
import fs from "node:fs";
import { CTA, END, plain, timeline } from "./timeline.ts";
const dir = new URL("./data/", import.meta.url);
const files = process.argv[2] ? process.argv.slice(2) : fs.readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => new URL(f, dir));
const words = (s) => s.trim().split(/\s+/).length;
let bad = 0;
for (const f of files) {
  const errs = [], name = String(f).split(/[\\/]/).at(-1), raw = fs.readFileSync(f, "utf8");
  const no = (ok, msg) => ok || errs.push(msg);
  let info = "";
  try {
    const s = JSON.parse(raw), t = timeline(s), wins = s.beats.filter((b) => b.win), say = s.beats.map((b) => b.text);
    no(name === s.id + ".json", "id must match filename");
    no(t.total >= 18 && t.total <= 32, `runs ${t.total.toFixed(1)} s (want 18-32)`);
    no(!/[—–]/.test(raw), "em or en dash");
    no(!/\bcomment/i.test(raw), 'says "comment"');
    no(!/\b(real|actual|true) (conversation|chat|client|text|owner|story)/i.test(raw), "claims the chat is real");
    no(!/https?:|www\.|\.com\b/i.test(raw), "web address");
    no(/link in my bio/i.test(CTA) && /link in my bio/i.test(s.caption), 'needs "link in my bio" on the end card and in the caption');
    no(s.beats[0].k === "owner" && s.beats[0].text.length <= 42, "first beat must be the owner's line, 42 characters or less");
    no(plain(s.headline).length <= 36, "headline over 36 characters");
    no(plain(s.end).length <= 34, "end line over 34 characters");
    no(s.beats.some((b) => b.k === "draft"), "needs a deleted draft");
    no(wins.length === 1 && words(wins[0].win) <= 6, "needs one winning line with a label of 6 words or less");
    no(s.beats.filter((b) => b.turn).length === 1, "needs one turn");
    say.forEach((x) => no(x.length <= 80, `over 80 characters: ${x}`));
    const moods = s.beats.filter((b) => b.k === "owner").map((b) => b.mood);
    no(moods.at(-1) - moods[0] >= 0.3, "the owner's mood has to change");
    // Reading speed, measured from the finished timeline: each message is alone until the next one lands or starts typing.
    const starts = [...t.items.map((x) => x.at), ...t.typing.map((x) => x.from), t.end].sort((a, b) => a - b);
    for (const x of t.items.filter((x) => !x.old)) {
      const at = Math.max(0, x.at), next = starts.find((v) => v > at + 0.01), cps = x.text.length / (next - at);
      no(cps <= 17, `${cps.toFixed(1)} characters a second: ${x.text}`);
      if (x.label) no(x.label.length / (next - x.labelAt) <= 17, "label goes too fast");
    }
    for (const x of t.typing.filter((x) => x.draft)) no(x.text.length / (x.hold - x.from) <= 17, "draft goes too fast");
    no(END >= 2, "end card too short");
    info = `${t.total.toFixed(1)} s, ${say.join("").length} characters`;
  } catch (e) { errs.push(e.message); }
  if (errs.length) bad++;
  console.log(errs.length ? "BAD" : "OK ", name, info, errs.length ? "\n  " + errs.join("\n  ") : "");
}
process.exit(bad ? 1 : 0);
