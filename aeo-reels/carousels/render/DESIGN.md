# Carousel design: "the thread"

One 8 px cobalt line runs through the whole set. It starts in the hole of the cover tag, does one job on each slide, and ties off at the big tag on the last one.

**Run:** `node carousels/render/render.mjs [ids]`. No ids means all of `carousels/data/`. Any slide that overflows, collides or leaves a stray word is listed and the exit code is 1. `carousels/test/x-broken.json` must fail; `t02-longest` fails on slide 6 only (see Limits).

## Grid
- 1080x1350, 72 px side margins, header at 60, footer at 54. Content runs from y 172 to y 1194.
- The profile grid crops covers to a centred 3:4 (34 px off each side), so 72 px margins stay visible.
- Text bodies start 160 px further right. Compare splits at 540. Script slabs bleed off both edges.

## Type
| Use | Size (px) | Face |
|---|---|---|
| Cover word | as wide as fits, two lines share 420 | Inter Tight 800 |
| Cover line | 68 to 156 | Inter Tight and Instrument Serif Italic |
| Headline | 60 to 290 | same; turns serif at a quote or after the first colon, comma or full stop |
| Body, lists, tables | never under 40 | |
| Labels, count, handle | 28 | JetBrains Mono, Inter Tight |

The owner always speaks in the serif, "You" always in the heavy sans. The script tries the biggest sizes first and stops at the first that fits.

## Keep swiping
The line leaves the right edge of every slide except the last, and enters the next one at the same height. Backed up by the footer arrow ("Swipe" on the cover) and faint rings cut by the slide edges.

## Rhythm
- Cover ground comes from the number in the id: cream, ink, cobalt. Each group of three starts one colour later, so a three-across grid has no single-colour columns.
- One ink slide inside each set: a text slide if there is one, otherwise the most central repeat.
- On the cobalt cover the thread is white, then turns cobalt on slide 2.

## Limits
A 3-column, 6-row table with every cell near 35 characters does not fit at 40 px. Keep those cells to about 18.
