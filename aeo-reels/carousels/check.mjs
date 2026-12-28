// node carousels/check.mjs [files...]  -> checks carousel JSON against the schema, the length limits and the copy rules.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const str = (max) => (v) => (typeof v !== "string" || !v.trim() ? "missing text" : v.length > max ? `${v.length} characters (max ${max}): "${v}"` : null);
const oneOf = (...ok) => (v) => (ok.includes(v) ? null : `"${v}" is not one of ${ok.join(", ")}`);
const list = (min, max, item) => (v) => {
  if (!Array.isArray(v)) return "not a list";
  if (v.length < min || v.length > max) return `${v.length} entries (want ${min} to ${max})`;
  return v.map((x, i) => [i + 1, item(x)]).filter(([, e]) => e).map(([i, e]) => `#${i} ${e}`).join("; ") || null;
};
// Every field is required and nothing else is allowed, so a typo in a field name shows up.
const obj = (shape) => (v) => {
  if (!v || typeof v !== "object" || Array.isArray(v)) return "not an object";
  const errs = Object.keys(shape).map((f) => [f, shape[f](v[f])]).filter(([, e]) => e).map(([f, e]) => `${f}: ${e}`);
  for (const f of Object.keys(v)) if (!(f in shape)) errs.push(`unknown field ${f}`);
  return errs.join("; ") || null;
};

const k = () => null;
const h = str(40);
const side = obj({ label: str(18), items: list(2, 4, str(42)) });
const kinds = {
  cover: obj({ k, big: (v) => str(14)(v) || (v.trim().split(/\s+/).length > 3 ? "over 3 words" : null), line: list(1, 4, obj({ t: str(60), style: oneOf("muted", "bold", "serif", "hl") })), sub: str(45) }),
  text: obj({ k, h, body: str(170) }),
  list: obj({ k, h, items: list(3, 6, str(60)), mark: oneOf("check", "cross", "number") }),
  script: obj({ k, h, lines: list(2, 4, obj({ who: oneOf("You", "The owner"), t: str(130) })) }),
  compare: obj({ k, h, left: side, right: side }),
  table: obj({ k, h, cols: list(2, 3, str(14)), rows: list(3, 6, list(2, 3, str(24))) }),
  template: obj({ k, h, body: str(330) }),
  cta: obj({ k, h, sub: str(80), item: str(34) }),
};
const banned = [
  [/[\u2013\u2014]|--/, "has a dash, use a comma or a period"],
  [/\bcomment/i, "says “comment”, but the comment bot isn't live"],
  [/\b[a-z0-9-]+\.(com|net|org|co|io|biz|us|app)\b/i, "shows a web address that could be a real company"],
];
const strings = (v) => (typeof v === "string" ? [v] : v && typeof v === "object" ? Object.values(v).flatMap(strings) : []);

export function check(c, file) {
  const errs = [];
  if (c.id !== path.basename(file, ".json")) errs.push("id must match the filename");
  for (const [f, rule] of Object.entries({ title: str(80), tag: str(16), caption: str(2200), alt: str(200) })) if (rule(c[f])) errs.push(`${f}: ${rule(c[f])}`);

  const [body, tags, ...rest] = String(c.caption).split("\n\n");
  if (!/link in my bio/i.test(body)) errs.push("caption: no “link in my bio”");
  if (rest.length || !/^#\w+( #\w+){4}$/.test(tags || "")) errs.push("caption: must end with a blank line and exactly 5 hashtags");

  const slides = Array.isArray(c.slides) ? c.slides : [];
  if (slides.length < 7 || slides.length > 9) errs.push(`${slides.length} slides (want 7 to 9)`);
  slides.forEach((s, i) => {
    const e = kinds[s?.k] ? kinds[s.k](s) : "unknown slide type";
    if (e) errs.push(`slide ${i + 1} (${s?.k}): ${e}`);
    if ((s?.k === "cover") !== (i === 0)) errs.push(`slide ${i + 1}: cover goes first, and only there`);
    if ((s?.k === "cta") !== (i === slides.length - 1)) errs.push(`slide ${i + 1}: cta goes last, and only there`);
    if (s?.k === "table" && s.rows?.some((r) => r.length !== s.cols?.length)) errs.push(`slide ${i + 1}: a row doesn't match the columns`);
    if (s?.k === "cta" && !/link in my bio/i.test(s.sub)) errs.push(`slide ${i + 1}: cta sub needs “link in my bio”`);
  });
  if (slides[0]?.line?.filter?.((p) => p.style === "hl").length > 1) errs.push("slide 1: only one citrus (hl) part per cover");

  for (const s of strings(c)) for (const [re, why] of banned) if (re.test(s)) errs.push(`${why}: "${s.slice(0, 70)}"`);
  return errs;
}

// Self-check: a good carousel passes and every kind of mistake is caught.
const text = { k: "text", h: "Head", body: "Body" };
const good = {
  id: "c00-ok", title: "Title", tag: "PRICING", alt: "Alt.", caption: "One. Two. It's free, link in my bio.\n\n#a #b #c #d #e",
  slides: [{ k: "cover", big: "OK", line: [{ t: "line", style: "hl" }], sub: "Sub" }, text, text, text, text, { k: "table", h: "T", cols: ["A", "B"], rows: [["1", "2"], ["3", "4"], ["5", "6"]] }, { k: "cta", h: "Go", sub: "Link in my bio.", item: "Item" }],
};
assert.deepEqual(check(good, "c00-ok.json"), []);
for (const [what, breakIt] of Object.entries({
  "wrong id": (c) => (c.id = "c99"),
  "long tag": (c) => (c.tag = "X".repeat(17)),
  "4 hashtags": (c) => (c.caption = c.caption.replace(" #e", "")),
  "no bio link": (c) => (c.caption = c.caption.replace("link in my bio", "link below")),
  "6 slides": (c) => c.slides.splice(1, 1),
  "cta not last": (c) => c.slides.reverse(),
  "long body": (c) => (c.slides[1].body = "x".repeat(171)),
  "misspelled field": (c) => (c.slides[1].bdy = "x"),
  "ragged table": (c) => c.slides[5].rows[0].push("7"),
  "two citrus parts": (c) => c.slides[0].line.push({ t: "x", style: "hl" }),
  "em dash": (c) => (c.slides[1].body = "a \u2014 b"),
  "comment wording": (c) => (c.slides[1].body = "Comment PRICE below"),
  "web address": (c) => (c.slides[1].body = "Go to somebody.com"),
})) {
  const c = structuredClone(good);
  breakIt(c);
  assert(check(c, "c00-ok.json").length, `self-check: "${what}" was not caught`);
}

const dir = path.join(import.meta.dirname, "data");
const files = process.argv.length > 2 ? process.argv.slice(2) : fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort().map((f) => path.join(dir, f));
let bad = 0;
for (const f of files) {
  let errs;
  try { errs = check(JSON.parse(fs.readFileSync(f, "utf8")), f); } catch (e) { errs = ["can't read it: " + e.message]; }
  if (errs.length) bad++;
  console.log(path.basename(f), errs.length ? "\n  " + errs.join("\n  ") : "OK");
}
console.log(`${files.length} checked, ${bad} with problems`);
process.exit(bad || !files.length ? 1 : 0);
