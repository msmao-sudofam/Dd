# AEO Reels Playbook

Goal: run the same content and funnel model as @aiwebsiteselling, pointed at AEO (getting businesses named in AI answers) instead of AI-built websites, with a sharper look and stronger motion.

> **What this analysis is based on.** One screenshot of his profile (bio, highlights, the first six grid posts) plus his public Skool page (see `SKOOL-SETUP.md`). Instagram only shows posts to signed-in visitors, so the full 89-post pass needs a session on your own computer using your Chrome. The patterns below come from those six posts, so treat them as a first read.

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

### Hook formats seen (6 posts)
1. **Contrarian "NEVER":** "NEVER show your client a website"
2. **Reframe:** "you're turning their existing referrals into paying clients"
3. **Pricing ladder:** $1,500 / $2,500 / $5,000, "Every package needs REAL value", with a vague $3,999 tier crossed out
4. **From zero:** "Here's exactly how I'd start from zero"
5. **Authority compression:** "7 years of selling websites in 60 seconds"
6. **Process step:** "I'd visit their 3 biggest competitors and compare"

Each one is a single idea, about 6–15 seconds long, and can be saved or screenshotted. Most are "what I'd do" first person, which teaches without lecturing.

---

## 2. Our version: what we keep and what we raise

| Keep | Raise |
|---|---|
| One idea per reel, first-person "what I'd do" | Every reel ends on a **proof object** the viewer can copy (an AI answer, a test, a price sheet) |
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

All business names are made up. Prices are on-screen examples and labeled as such.

```bash
cd aeo-reels
npm install
npm run dev                  # Remotion Studio
npm run render               # all four -> out/*.mp4
npm run render -- Packages   # just one
```
To change the handle or series name, edit `HANDLE` / `SERIES` in `src/lib/theme.ts`.

---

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
- **Cadence:** 1 reel a day from the formats above. Each format comes back about every 6 days, so the grid stays varied.

See `SKOOL-SETUP.md` for the community.
