// node scripts/validate.mjs [files...]  -> checks reel JSON against the engine schema and length rules.
import fs from "node:fs";
const need = { hook: ["big", "line"], words: ["lines"], quote: ["who", "text"], chat: ["msgs"], stat: ["title", "rows"], step: ["n", "title", "sub", "focus"], list: ["title", "items"], strike: ["pre", "struck", "post"], versus: ["a", "b"], price: ["tiers"], dm: ["from", "lines"], bignum: ["value", "label"], cta: ["pre", "big", "sub", "keyword"] };
const styles = new Set([undefined, "serif", "bold", "muted", "hl", "cobalt", "pill", "box"]);
const propNeed = { slider: ["left", "right", "to"], person: [], people: ["a", "b"], flow: ["steps"], grid: ["n", "on"], tag: ["text"], bars: ["values"], chips: ["items"], site: [], arrow: [] };
let bad = 0;
const files = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync("src/reels-data").filter((f) => f.endsWith(".json")).map((f) => "src/reels-data/" + f);
for (const f of files) {
  const errs = [];
  let r; try { r = JSON.parse(fs.readFileSync(f, "utf8")); } catch (e) { console.log(f, "BAD JSON", e.message); bad++; continue; }
  if (!r.id || !f.endsWith(r.id + ".json")) errs.push("id must match filename");
  for (const k of ["title", "keyword", "beats"]) if (!r[k]) errs.push("missing " + k);
  const beats = r.beats || [];
  if (beats.length < 6 || beats.length > 16) errs.push(`beats ${beats.length} (want 6-16)`);
  let words = 0;
  beats.forEach((b, i) => {
    if (!need[b.k]) return errs.push(`beat ${i + 1}: unknown k ${b.k}`);
    for (const x of need[b.k].concat("vo")) if (b[x] === undefined) errs.push(`beat ${i + 1} (${b.k}): missing ${x}`);
    const w = (b.vo || "").split(/\s+/).filter(Boolean).length; words += w;
    if (w > 32) errs.push(`beat ${i + 1}: vo ${w} words (max 32)`);
    if (b.prop) {
      if (!["words", "hook", "quote", "strike", "bignum"].includes(b.k)) errs.push(`beat ${i + 1}: prop goes on words, hook, quote, strike or bignum beats`);
      else if (!propNeed[b.prop.p]) errs.push(`beat ${i + 1}: unknown prop ${b.prop.p}`);
      else for (const x of propNeed[b.prop.p]) if (b.prop[x] === undefined) errs.push(`beat ${i + 1}: prop ${b.prop.p} missing ${x}`);
      if (b.lines && b.lines.length > 3) errs.push(`beat ${i + 1}: words beat with a prop takes at most 3 lines`);
    }
    if (b.note && b.note.length > 34) errs.push(`beat ${i + 1}: note over 34 chars`);
    if (b.k === "step" && !r.phone) errs.push(`beat ${i + 1}: step needs top-level phone`);
    const parts = [].concat(b.line || [], b.post || [], b.title && Array.isArray(b.title) ? b.title : [], b.label || [], b.sub && Array.isArray(b.sub) ? b.sub : [], b.intro || [], ...(b.lines && b.k === "words" ? b.lines.map((l) => l.parts) : []));
    for (const p of parts) if (!p || typeof p.t !== "string" || !styles.has(p.style)) errs.push(`beat ${i + 1}: bad part ${JSON.stringify(p)}`);
  });
  if (beats.length && beats.at(-1).k !== "cta") errs.push("last beat must be cta");
  if (words < 110 || words > 230) errs.push(`total vo ${words} words (want 110-230, about 45-85 s)`);
  if (errs.length) { bad++; console.log(f, "\n  " + errs.join("\n  ")); } else console.log(f, "OK", words, "words");
}
process.exit(bad ? 1 : 0);
