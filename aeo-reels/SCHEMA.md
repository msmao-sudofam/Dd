# Reel scripts: how to write one

A reel is one JSON file at `src/reels-data/<id>.json`. The engine (`src/engine/ScriptReel.tsx`) draws it at 1080×1920. Every beat is timed to its own voice line, so the `vo` text decides the pacing. `scripts/build_reel.py` makes the voice and adds `dur`. Never write `dur` yourself.

Check a file with `node scripts/validate.mjs src/reels-data/<id>.json`. Do not run `gen-index.mjs` or `tsc`: other writers work in the same folder at the same time.

## Who it's for and the voice

- **Niche:** web design. The viewer builds or sells websites, often as a beginner, to local businesses: roofers, dentists, salons, plumbers, law firms, restaurants.
- **What it sells:** practical sales, pricing and client-getting advice.
- **Voice:** one confident male narrator talking to "you", plain American English, like a friend who has done it.
  - Short sentences, contractions, no hype words.
  - No "game changer", "unlock", "leverage", "in today's world", "let's dive in".
  - No em dashes in `vo`.
- **Length:** 110–230 words of `vo` in total, about 45–85 seconds. Use 8–13 beats, each `vo` at most 32 words. One idea per beat.
- **Structure:**
  - beat 1 is the hook: a contrarian line, a big number, or a client quote
  - then the problem
  - then a story or example
  - then the turn
  - then concrete steps, scripts or numbers the viewer can use today
  - then a reframe or contrast
  - and the last beat is always a `cta`

## Rules

1. **Our own words.** Take his topic and format, then write a better version from scratch. Never copy his sentences, and never reuse his exact hook wording. Give a sharper angle, a more concrete example, or the actual script to say.
2. **No fake results or testimonials.** Never claim "I got 3 clients" or "I made $5,000". Never invent case studies about real people.
   - Use framing like "here's the DM I'd send", "say this", "picture a roofer who...", "a $3,000 site".
   - Example prices are fine.
3. **No made-up statistics.** Don't present invented figures as research. Numbers inside an obvious example are fine.
4. **Keyword CTA.** Each reel offers one free thing, and the `cta.keyword` is a single UPPERCASE word the viewer comments. Spread these across the set:
   - `SITE`: homepage checklist
   - `DM`: cold DM script pack
   - `PRICE`: pricing sheet
   - `CALL`: sales call script
   - `NICHE`: niche picker
   - `OFFER`: offer template
   - `CLIENT`: first-client roadmap

   Use the same word in the top-level `keyword` and the `cta.keyword`. In `vo`, write it naturally, e.g. "Comment price and I'll send it."
5. **On-screen text is short.** Keep it to 2–8 words per line, so it reads at a glance. `vo` can say more than the screen shows.
6. **Variety.** Use at least 4 different beat kinds per reel, and don't let every reel open with `hook`. Series reels may set `"counter": "3/13"`.
7. **`tag`.** The chip text, in uppercase, 1–3 words: WEB DESIGN, WEB DESIGN SALES, PRICING, COLD OUTREACH, OBJECTIONS, FIRST CLIENT, OFFERS.
8. **`caption`.** 2–4 plain sentences plus the comment line. No hashtag spam; up to 3 are fine.

## Top level

```json
{ "id": "w07-two-designers", "title": "Two designers, same site", "tag": "PRICING", "keyword": "PRICE",
  "caption": "...", "counter": "optional e.g. 2/13",
  "phone": { "name": "Bright Smile Dental", "rows": ["row 1", "row 2", "row 3"], "button": "Book a visit" },
  "beats": [ ... ] }
```

`phone` is needed only when you use `step` beats. `step.focus` (1–3) highlights that row of the phone.

## Beat kinds

Every beat has `"k"` and `"vo"`. A Part is `{ "t": "text", "style": "muted"|"serif"|"bold"|"hl"|"cobalt" }`:
- `muted` is grey italic
- `serif` is italic
- `hl` is a citrus highlight, for the one payoff word per beat
- no style means heavy sans

| k | fields | use |
|---|---|---|
| hook | `big` (one or two short words, e.g. "NEVER", "STOP"), `line`: Part[] | contrarian opener |
| bignum | `value` (e.g. "$0", "7", "6 hrs"), `label`: Part[] | number opener or punch |
| quote | `who` (e.g. "The client says"), `text`, `sub`?: Part[] | objection card |
| words | `lines`: [{ `parts`: Part[], `size`?: 56–110 }] (1–3 lines) | kinetic statements |
| chat | `intro`?: Part[], `msgs`: [{ `who`, `text`, `right`?: true for "You" }] (2–4) | client conversation |
| dm | `app` (e.g. "Instagram DM"), `from` (recipient), `lines`: string[] (2–5 short lines) | the exact message to send |
| stat | `title` (e.g. "your pipeline · this month"), `rows`: [{ `label`, `value`, `bad`? }] (2–4) | numbers card |
| step | `n` ("01"), `title`, `sub`, `focus` | numbered steps on the phone mock |
| list | `title`: Part[], `items`: string[] (2–5, ≤6 words each), `numbered`? | checklist or numbered list |
| price | `tiers`: [{ `name`, `price`, `items`: string[], `pick`? }] (2–3) | pricing ladder |
| strike | `pre`, `struck`, `post`: Part[] | "You're not selling ~~X~~. You're selling Y." |
| versus | `top`?, `a`: { `label`, `sub` }, `b`: { `label`, `sub` } | A vs B contrast (b wins) |
| cta | `pre`, `big`, `sub`, `keyword` | last beat |

`src/reels-data/w01-never-pretty.json` is a finished example.

## Props and notes (Dec 15 restyle)

His reels act the line out with a small illustrated prop under the words. Ours do too. A prop goes on a **`words`, `hook`, `quote`, `strike` or `bignum` beat** (max 3 short lines on that beat), as `"prop": {...}`. It enters about a third of the way into the line, so the words land first.

| `p` | Fields | Use it when the voice says… |
|---|---|---|
| `slider` | `left`, `right`, `to` (0–1), `from?` | a scale or judgement moving: "$ → $$$$", "Design → Calls", "cheap → premium" |
| `person` | `label?`, `mark?` ("?" "!" "✓") | one person: the owner, a stranger, "someone who knows nothing" |
| `people` | `a`, `b` | one person leads to another: "friend → you", "owner → customer" |
| `flow` | `steps` (2–4 short words) | a chain: "Referral → Search → Website → Call" |
| `grid` | `n` (≤15), `on`, `icon?` ("person" "send" "mail") | counts: "7 DMs, 1 reply", "10 visitors, 3 call" (`on` = how many light up) |
| `tag` | `text`, `sub?` | a price or a label hanging on something: "$3,000", "worth it" |
| `bars` | `values` (3–5 numbers, last is the highlighted one), `label?` | growth or a comparison of amounts |
| `chips` | `items` (2–5 short), `on?` (1-based) | options or a menu: tiers, niches, channels, with one picked |
| `site` | `focus?` (1-based row of the reel's `phone`), `label?` `{n,title,sub?}`, `tint?` | showing the fictional business site; needs top-level `phone` |
| `arrow` | none | "instead", "here's what to do", a turn |

Rules: about **one prop every 2–3 beats**, never two in a row of the same `p`, at least **3 props per reel**. The prop must show what the voice says on that beat, not decorate it. Numbers in props must match the voice. No real brands or people.

New part styles: `"pill"` puts the key phrase in a dark pill ("a business solution"), `"box"` puts corner brackets round one word ("STRATEGY"). Use each at most once a beat. `"muted"` is now light grey upright sans, for setup words ("show your") before the heavy keyword.

`"note": "Short label"` on any beat (≤34 chars) changes the small footer label from that beat on, like a chapter: "The objection", "What most designers think", "The fix". Use 2–4 per reel.
