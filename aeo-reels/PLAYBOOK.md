# AEO Reels Playbook

Goal: run the same content and funnel model as @aiwebsiteselling, pointed at **web design** (Dec 14 2026: Mo set the niche as web design, not AEO), with a sharper look and stronger motion. Sections below that still say AEO are from the first pass and get rewritten as each reel is redone.

> **What this analysis is based on.** All 89 of his posts, read one by one in a signed-in Chrome on Dec 14 2026 (views, likes, comments, length, cover hook, caption), plus his public Skool page. Every post is in `research/aiwebsiteselling-posts.md` (raw data: `.tsv`). His story highlights were not opened, because that would list our account as a viewer.

---

## 1. His model, broken down

### Funnel
| Layer | What he does | Why it works |
|---|---|---|
| Name field | "Martin \| AI Web Design & Learn Website Selling" | The niche keywords are in the searchable name field |
| Bio line 1 | Who he helps: "web designers sell AI-built websites" | Names the audience and the outcome |
| Bio line 2 | Method: "my LinkedIn DM system" | A named system feels like an asset, not advice |
| Bio line 3 | CTA: Skool community, "Free if you join today" | Urgency (free now, paid later) plus a low-risk yes |
| Highlights | My Story, Free Tips, Journey, Results, Skool | Trust (story, results), value (tips), and conversion (Skool) |
| Pinned 3 | Contrarian hook, referral system, pricing | His three strongest "save this" posts sit first |

### Visual system
- **Palette:** warm off-white paper, muted forest green, black type. It feels calm, premium and "not a guru".
- **Type:** a heavy grotesque sans mixed with italic serif in the same line ("you're turning their *existing referrals* into **paying clients**"). The italic words are the emotional ones and the bold words carry the meaning.
- **Props:** flat UI mockups (a website card, pricing cards with check marks, avatar grids, a calendar, competitor house cards). No faces and no stock footage.
- **Series chrome:** a small "$ W ✓" icon strip in the top left, so every post reads as part of one series.
- **Motion:** simple pops, slides and draw-on X marks. Short clips that loop.

### What actually performs (all 89 posts)
His account is **3 weeks old** (first post Nov 23) and posts **~4 times a day**: 77 reels, 12 carousels. The median reel gets 3.2K views, and a handful of breakouts (58K, 35K, 34K, 30K) carry the growth.

| Format | Reels | Median views | Best | Example cover |
|---|---|---|---|---|
| Contrarian **NEVER / STOP** | 12 | 3.9K | **58.4K** | "NEVER" alone in corner brackets |
| Personal result / "steal this" | 7 | 3.8K | 29.7K | "I sent 7 DMs. I got 1 high-paying client" |
| A vs B | 6 | 3.5K | 15.7K | "Two web designers. $500 vs ???" |
| **Objection quote** (his workhorse) | 20 | 3.3K | 35.3K | "Your client says: 'We get all our clients from Instagram.'" |
| Big number | 11 | 2.8K | 20.6K | "A web designer spends **6 hours**…" |
| Authority compression | 2 | 5.5K | 8.8K | "7 years of selling websites in 60 seconds" |
| Slow word build on blank paper | ~19 | 2.8K | 8.0K | "Try selling the…" (weakest: nothing on screen in second 1) |

**Three corrections to the first read:**
1. **Length.** His reels run **50–116 s (median 81 s)**, not 6–15 s. The cover is a hook card, and the body is a full teach-through, sometimes numbered ("2/13").
2. **The CTA is a comment keyword, not the bio.** 70 of 89 captions say *"If you want to learn how to [outcome], comment 'Web' below."* That gets ~29 comments per post. The two posts that offer a **named free asset** ("comment LINKEDIN" for his cold DM) got **568 and 205 comments**, and his free prompt-pack carousels got 232 and 331. Named asset beats "join my community" by 5–20×.
3. **Frame chrome.** Every reel uses the same set of parts: a 3-icon topic chip at the top, corner brackets around the key word, a strikethrough on the wrong word, a barcode plus a small "Pricing Problem —" note card at the bottom, and a 3D green tube drifting in from a corner.

---

## 2. Our version: what we keep and what we raise

| Keep | Raise |
|---|---|
| One idea per reel, first-person "what I'd do" | Every reel ends on a **proof object** the viewer can copy (an AI answer, a test, a price sheet) |
| Hook card in second 1, then a **60–90 s** teach-through | Our 11–12 s cuts become the **hook + payoff** of longer reels. Never open on a blank or slow build |
| "Comment [word]" CTA in every caption | Default keyword **AEO**. Each week, one post offers a **named free asset** ("comment TEST" for the free AI-visibility test, "comment PROMPTS" for the prompt pack) |
| Paper background, mixed serif and sans | **Nocturne Signal** palette: more contrast, one loud accent used only for the payoff |
| Flat UI props | AEO-native props: AI answer cards that type live, search box to question morph, "named / not named" verdicts |
| Series chrome | A citrus **AEO** chip, the handle, and a **progress bar** (lifts completion rate on loops) |
| Simple pops | Spring physics, word-by-word kinetic type, highlighter strokes, scene crossfades with lift |
| Silent motion graphic | Same, so you can add a trending sound in the app. Optional SFX pass later |

### Palette: Nocturne Signal
| Role | Hex | Use |
|---|---|---|
| Paper | `#F6F2EA` | background |
| Paper deep | `#ECE6DA` | chips, placeholders |
| Ink | `#10131C` | type, hero card |
| Muted | `#8C90A0` | italic setup words |
| Cobalt | `#3D3BF3` | brand: NEVER, progress bar, AI mark |
| Citrus | `#D9FF43` | the payoff word only (highlighter, AEO chip) |
| Red | `#E5484D` | "not mentioned", crossed-out items |

Rule: **citrus appears once per scene.** It marks the word they should remember. Too much of it and it stops working.

Type: **Inter Tight 800** for statements, **Instrument Serif Italic** for setup and emotion, **JetBrains Mono** for labels.

---

## 3. Built so far: `aeo-reels/` (Remotion, 1080×1920, 30 fps)

| Reel | Format borrowed | Length | Payoff |
|---|---|---|---|
| `NeverSellSeo` | Contrarian NEVER | 11 s | AI answer naming a business, then "It's called AEO." |
| `ThreeCompetitors` | Process step | 12 s | AI answer that names 2 competitors and not your client: "That's the pitch." |
| `Packages` | Pricing ladder | 12 s | $750 audit / $2,500 setup / $900 monthly, each with a screenshot-able deliverable |
| `SearchBoxMorph` | Reframe / the shift | 11 s | "roofer tampa" becomes a full question, and ten links collapse into one answer |
| **`NeverSellLooksLong`** | **His #1 reel's beat map**: NEVER hook → problem (1,240 visitors, 3 calls) → client story → diagnosis → 01/02/03 on one phone mock → reframe → pretty site vs booking site → "comment SITE" CTA | **80 s** | "You're selling booked jobs"; free homepage checklist as the comment-keyword offer (checklist not built yet). Voiced: local Chatterbox Turbo, seed 7, lines in `vo/lines.json`, made with `scripts/vo_chatterbox.py` (run with talking-head/venv), mixed to -14 LUFS. OmniVoice was tested and lost (dropped a line, misread words) |

The short four are hooks and payoffs. `NeverSellSeoLong` is the template for full-length reels (see "Inside his top reels" in the research file). All business names are made up. Prices are on-screen examples and labeled as such.

```bash
cd aeo-reels
npm install
npm run dev                  # Remotion Studio
npm run render               # all four -> out/*.mp4
npm run render -- Packages   # just one
```
To change the handle or series name, edit `HANDLE` / `SERIES` in `src/lib/theme.ts`.

---

### New on Dec 28 2026
| Piece | Where | Status |
|---|---|---|
| **One broken button** (18 s, 3D dominoes, ends on link in bio) | `src/motion/OneBrokenButton.tsx`, caption in `social-queue/motion/` | Ready. How these are made: `MOTION.md` |
| **77 covers**, one per reel | `covers/out/`, words in `covers/covers.json` | Ready |
| **Sales call carousel** (10 slides, one phone cord through all of them, link in bio) | `carousels/out/call/`, caption in `social-queue/carousels/` | Ready |
| **Prompts carousel** (10 slides, link in bio) and the 40-prompt pack | `carousels/out/prompts/`, `playbook/chapters/prompts.md` | **Not yet:** the pack has to be on the playbook site first, because that is where the link goes |

`TheAnswer`, `TheBoard` and the four short reels in the table above are parked: they sell AI search, not websites, and show an old account name.

## 4. Next 20 reel ideas (same six formats)

**NEVER / contrarian**
1. NEVER send an SEO audit PDF. Send a screenshot of AI ignoring them.
2. NEVER promise "rank #1". Promise "get named when people ask."
3. Stop selling keywords. Sell questions.

**Process step ("I'd…")**
4. I'd ask AI the 20 questions their customers ask, and count how often they're named.
5. I'd read the competitor's FAQ page that AI keeps quoting.
6. I'd fix their Google Business Profile before touching the website.
7. I'd re-test in 30 days and send the before/after.

**Pricing / offer**
8. The $750 AEO audit that sells the $2,500 setup.
9. Why AEO retainers are easier to keep than SEO retainers (they can check it themselves).
10. One deliverable per tier, or it doesn't sell.

**From zero**
11. Here's exactly how I'd land my first AEO client with no case studies.
12. The 5-message DM that opens with their AI screenshot.

**Authority compression**
13. Everything I know about AEO in 60 seconds.
14. 3 AEO mistakes I see on every site I audit.

**Reframe / shift**
15. Ten blue links became one answer (done: `SearchBoxMorph`).
16. Reviews are now training data.
17. Your FAQ page is your new homepage.
18. "Near me" is turning into "who should I call?"

**Proof / results (once you have them)**
19. Before/after: not named, then named first. Real client, with permission.
20. A comment-reply reel: answering "does AEO actually work?" with a live test.

---

## 5. Profile setup (mirror his structure)

- **Name field:** `[Your name] | AEO for Web Designers & Agencies`
- **Bio:**
  - 🎯 I help web designers sell AEO: getting clients named by AI.
  - 🧪 Free "Is AI recommending you?" test inside.
  - ↓ Skool community (free while we're in beta)
- **Highlights:** Start Here · Free Tests · Pricing · Results · Skool
- **Pin:** `NeverSellSeo`, `ThreeCompetitors`, `Packages`
- **Cadence:** he does ~4 a day. Start at **2 a day** (one objection quote, one NEVER / result / A-vs-B) plus a give-away carousel every 2–3 days. Ramp up once a batch can be rendered in one sitting.

See `SKOOL-SETUP.md` for the community.
