# Motion reels: how they're built

Short 3D and type showpieces for @thewebsiteclosers, 12 to 24 s, all made in code. They sit next to the 77 voiced teach-through reels, and each one is a hook plus one idea you can't scroll past. One reel = one file `src/motion/<Name>.tsx` that exports `reel`, plus `scripts/motion/sound/<Name>.py`.

## What makes one good
1. **One physical stunt.** A single real-feeling object or machine does something surprising, and what it does *is* the lesson. If the stunt could be swapped for another topic, it's decoration.
2. **Full strength on frame 0.** The hook words are on screen, sharp and finished, in the first frame. No fade from blank. The first movement starts within 12 frames.
3. **Few words.** At most 6 on screen at a time, each held long enough to read (about 0.3 s a word, never under 0.8 s). Words live in the scene where they can: printed on the slab, on the receipt, on the sign.
4. **Escalate.** Something gets bigger, faster or stranger every 2 to 3 s, then a turn, then the payoff.
5. **Silence is a move.** Use it once, right before the biggest moment.
6. **End:** `CtaSheet`, and if possible a last action that matches the first frame so it loops.

## Look
- Paper studio: `C.paper` floor, ink, white card, cobalt. **Citrus only on the payoff**, once. Red only for "wrong".
- Solid things with weight, bevels and real shadows. **No** glow, bloom, neon, lens flare, particles, sparkles, orbit rings, RGB split, glitch, gradients-as-decoration, camera shake, whip pans, bouncy or elastic easing, numbers racing up.
- Movement: ease out and settle. Big things move slowly.
- Type: Inter Tight 800, tracking no tighter than -0.04em (words must not run together), Instrument Serif italic for the human line, JetBrains Mono for small labels. Nothing under 30 px.
- **Safe area:** key words between y 220 and y 1500, x 70 to 1010.

## Words
Rules 1 to 5 of `SCHEMA.md`. Plain, short, a bit funny. No fake results, no invented statistics, made-up business names, example money labelled as an example. No em dashes. Business names: use "Your Client Roofing". Names that sound made up (Summit Roofing, Oak Street Plumbing) turned out to be real companies.

**Ending: link in bio, not "comment SITE".** The DM bot is off, so a comment would get no reply. `BOT_LIVE` in `src/motion/lib/ui.tsx` switches every reel at once. Turn it on only after step 7 of `dm-bot/LAUNCH-CHECK.md` passes, then change `type` in the reel's data file to [letters, 3], run its sound script and film it again. Keyword must be one the bot answers: SITE DM PRICE CALL NICHE OFFER CLIENT.

## Tools
```bash
node scripts/motion/shoot.mjs stills <Name> 0,30,60 --samples=6 --scale=0.4   # frames + sheet.jpg to look at
node scripts/motion/shoot.mjs draft  <Name>                                   # small quick MP4
node scripts/motion/shoot.mjs time   <Name> 100-102                           # seconds per full-size frame: check before filming
node scripts/motion/shoot.mjs film   <Name> --samples=12                      # final, out/motion/<Name>.mp4. Splits the work over 4 browsers
node scripts/motion/shoot.mjs film   <Name> --only=207-368                    # re-film part of a finished video. Cut where sections met (see --cuts)
python3 scripts/motion/check.py out/motion/<Name>.mp4                         # size, colour, loudness, stray flashes, frames to look at
python3 -c "import sys; sys.path.insert(0,'scripts'); from ig_copy import copy; copy('out/motion/<Name>.mp4','out/motion/<Name>-ig.mp4',enc='libx264')"  # upload copy under 9.4 MB
python3 scripts/motion/sound/<Name>.py                                        # writes public/motion/<Name>.mp3
```
- `src/motion/lib/stage.tsx`: `<Stage build samples until>` plus `floor`, `satin`, `paint` (text textures), `span`, `keys`, `ez`. Everything is posed from the frame number only, so any frame renders the same alone or in sequence. Randomness must be seeded.
- `src/motion/lib/ui.tsx`: `Say` (headline), `CtaSheet` (ending), `HANDLE`.
- `scripts/motion/synth.py`: foley, instruments, mixer. Put hits on the exact frame (`at = frame / 30`). Share timing through a small JSON in `src/motion/data/` that both the scene and the sound read. Music at 16 frames a beat (112.5 BPM) keeps every beat on a whole frame.
- Pass `until` (the frame when the comment sheet has fully covered the stage) and `still` (holds): both save render time.

## Before calling it done
- Frame 0 works as a cover. A sheet of every 15th frame reads as a story with no sound.
- Every line of text checked at full size: spelling, not clipped, not covered, in the safe area.
- `check.py` finds no problems. If it reports a flash, the camera went through something for a frame: cover that frame and film the section again with `--only`.
- The sheet and the jumps from the **finished MP4** looked at, not just stills. Each section starts its own browser, so look at every section.
