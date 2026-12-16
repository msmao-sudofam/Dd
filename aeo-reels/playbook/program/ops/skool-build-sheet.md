# Close & Keep: Skool build sheet

Everything to paste into a **new, separate, private** Skool group for paying members. (The free AEO kit in `SKOOL-SETUP.md` is a different group with a different style. Don't copy its "first client in 30 days" lines or its limited-time framing here.)

Nothing here needs money until the owner creates the group. Creating it does.

---

## 0. OWNER STEPS before anything else

1. **OWNER STEP:** decide the Skool plan (section 4). Creating a group needs a paid Skool plan on the owner's account and card.
2. **OWNER STEP:** create the group with your own login. Skool asks for your name and photo on your profile. Faceless option: use the brand avatar (`brand/websiteclosers-avatar.png`) and first name only, which matches DECISION 3 in `PROGRAM.md`.
3. **OWNER STEP:** decide who hosts calls and does reviews (DECISION 3). The posts below use [HOST FIRST NAME].

---

## 1. Group name options

| # | Name | Notes |
|---|---|---|
| 1 | **Close & Keep** | Recommended. Same as the program. Short in the Skool sidebar. |
| 2 | Close & Keep by Website Closers | Clearer tie to the IG account. Longer. |
| 3 | Close & Keep Members | Says "paid area" plainly. |

URL slug: `close-and-keep` (or the closest free one).

**Tagline (short description field):**

```text
Sell the site. Deliver it right. Keep the client every month after. An 8-week program for web designers who sell to local businesses.
```

---

## 2. Group settings

| Setting | Value | Why |
|---|---|---|
| Privacy | Private | Members only see posts and lessons. |
| Show in Skool Discovery | Off | It's a paid program sold through applications, not a directory listing. |
| Price inside Skool | Free, with members added by invite only | Payments run through Stripe (fixed-length plans aren't native in Skool). See section 4. |
| Join requests | Off, or "approve manually" if Skool forces requests on | Nobody gets in without a Stripe payment matched in the sheet. |
| Membership questions | On, 3 questions (section 6) | Matches the member to their payment. |
| Calendar | On | All 16 calls must be visible before anyone pays. |
| Map | Off | Members are worldwide; a map adds nothing and shares locations. |
| Leaderboard / levels | On, with the rewards in section 11 | |
| Brand colour | Match the IG account | |
| Custom links in the sidebar | "Free playbook" → [PLAYBOOK URL], "Program terms" → [TERMS URL], "Book a 1:1 (DWY)" → inside the DWY course only | |

---

## 3. Cover image brief

- **Size:** check the size Skool's upload screen asks for when you upload (it has been around 1084 x 576). Keep text inside the middle 80% so it doesn't crop on phones.
- **Faceless. No stock people, no hands, no models.**
- **Scene:** dark, quiet desk surface. Three real objects, nothing else:
  1. a phone standing upright showing a clean local-business homepage (a plumber or dentist demo from our own work, with a big "Call now" button),
  2. a single-page paper agreement with a blank signature line and a pen,
  3. a wall or desk calendar with a small mark on the same date in each month (the care plan, "keep").
- **Text on the image:** "Close & Keep" (large) and "Sell it. Deliver it. Keep it." (small). Nothing else.
- **Never on the image:** money, cash stacks, revenue dashboards, "$10K/mo", cars, laptops on beaches, arrows pointing up, countdowns, "limited", fake member counts, anyone's logo but ours.
- **Make it:** a real photo of real objects, or a 3D render in the account's existing reel look. Either is fine. The phone screen must show a real demo we built.

---

## 4. Pricing and tier mapping

### How access works

Payment happens on a Stripe Payment Link (spec in `payments-setup.md`). The owner then invites the paid email to Skool by hand during the daily check. Skool never takes the money.

| Tier | Stripe link(s) | Skool access | Community length | Private courses they get |
|---|---|---|---|---|
| Self-paced | CK-SP-FULL ($497) or CK-SP-PLAN (2 x $259) | Weeks 0 to 8, Templates, all community categories | 6 months from payment date | none |
| Group | CK-GR-FULL ($1,997), CK-GR-PLAN (3 x $697), or founding CK-GR-FOUND-FULL ($1,197) / CK-GR-FOUND-PLAN | Everything in Self-paced | 12 months | "Group: live calls and replays", "White-label: order a build" |
| Done-with-you | CK-DWY-FULL ($4,997) or CK-DWY-PLAN (3 x $1,749) | Everything in Group | 12 months | Group's two, plus "DWY: your 1:1s and build credit" |

Track in the sheet: `tier`, `paid_on`, `community_ends_on` (paid_on + 6 or 12 months), `private_courses_added` (yes/no).
On `community_ends_on`, remove the member and send a one-line thank-you with the free playbook link. No upsell in that message.

**Self-paced and the cohort calendar:** weeks unlock on cohort dates (section 9). A Self-paced member who joins during cohort 1 sees each week when the cohort does. After cohort 1 ends, every week stays open, so later Self-paced members get all of it on day one. Say this in the Self-paced checkout description.

**Payment plans:** plan members see the same weeks as everyone else. A failed payment pauses access after 7 days (E11). This replaces "each payment unlocks the next stretch" in `PROGRAM.md` section 9, which Skool can't do without per-member manual work. **DECISION:** confirm this change.

**Seat caps (real, set by review capacity):** Group 20 per cohort, Done-with-you 5 per cohort, Self-paced open. Count in the sheet before sending any payment link.

### Skool plan cost (owner decides, nothing to buy now)

- Skool's plans and fees change. Check skool.com's pricing page on the day you sign up.
- What to compare: the monthly plan cost, and the transaction fee Skool charges **only if you take payments through Skool**. With payments in Stripe, the Skool transaction fee doesn't apply; Stripe's own card fees do.
- The cheapest plan that allows one private group with courses, calendar and levels is enough. Nothing in this sheet needs a higher plan.
- **DECISION:** which plan, and when. Don't sign up until the launch plan's Day 1 (owner said yes).

---

## 5. About page (paste)

```text
Close & Keep is an 8-week program for web designers who sell websites to local service businesses.

The free playbook gets you to the yes. This is everything after it: checking your niche against real businesses, a demo you can re-skin in about an hour, a pipeline across four channels, a sales call someone actually listens to, the contract, payment, delivery, and a monthly care plan with real automations behind it.

How it works
- Every lesson and template is finished before the cohort starts.
- All 16 live calls are on the calendar before anyone pays.
- One assignment a week. You leave each week with one finished thing.
- Group and Done-with-you members get video reviews of their real work, with a set number a week and a set turnaround.
- Can sell but don't want to build? Our studio can build under your name at a wholesale price. You keep the client.

Who runs it
The team behind a working web studio that builds and maintains sites for local businesses. The agreement, onboarding kit, launch checklist and care plan here are the ones we use with our own clients.

What we don't do
We don't promise clients, income, rankings or AI mentions. We don't hand out leads. Results depend on your work, your market and your skills.

Joining is by application and a 30-minute call: [APPLICATION URL]
```

---

## 6. Membership questions (Skool allows 3)

1. `What email did you use to pay? (We match it to your seat.)`
2. `Which option did you join: Self-paced, Group, or Done-with-you?`
3. `Type "yes" to agree to the community rules and program terms ([TERMS URL]).`

Approve only if Q1 matches a `paid` row in the sheet. If it doesn't match, hold the request and email them the same day.

---

## 7. Community rules (paste into the rules field, keep to 8)

```text
1. Your work, not your income. Share what you built, sent and learned. No income screenshots, no "$X this month" posts. They make other members feel behind and they aren't the point.
2. No selling to members. No pitching your services, courses or affiliate links in posts or DMs.
3. Other members' prospects are off limits. If someone shares a business they're pitching, you don't contact it.
4. Keep client details private. Blur names, phone numbers and emails in screenshots unless you have the client's OK.
5. No fake proof. No fake reviews, made-up case studies, or "page one guaranteed" offers, here or to clients.
6. Ask before you record. Role-play and real calls are recorded only with everyone's OK.
7. Be direct and be kind. Critique the work, not the person.
8. Post in the right category. Reviews in "Review requests", assignments in "Assignments".
```

---

## 8. Categories

| Category | Who can post | Use |
|---|---|---|
| Start here | Admin only | Welcome post, how reviews work, how to submit. Pinned. |
| Announcements | Admin only | Call changes, weekly unlocks, anything that affects dates. |
| Introductions | Everyone | One intro post each in week 0. |
| Assignments | Everyone | One post per member per week, titled "Week N: [name]". |
| Review requests | Group and DWY (Self-paced may post, but reviews are a Group/DWY service; say so in the pinned template) | One request per post, using the pinned template. |
| Questions | Everyone | Anything about lessons or templates. |
| Role-play partners | Everyone | Find a partner for week 4 practice calls. |
| Wins and lessons | Everyone | What happened, what you'd do differently. Rule 1 applies. |
| White-label | Group and DWY | Scope questions only. Orders go through the private course form. |

**Pinned review request template:**

```text
What it is: [DM / demo / call recording / proposal / other]
Link or file: 
The business it's for (link): 
What I want checked: [one thing]
Week: 
```

---

## 9. Classroom structure and unlock schedule

One course per week, plus three private courses. Each week course is set to **draft** until its unlock time, then published by the owner (Skool doesn't unlock courses on a calendar date by itself). Unlocks: Monday 6:00 am Pacific.

Lessons are 15 minutes or less. Every lesson page has: the video, a 3 to 5 line summary, the template link (Google Drive "make a copy"), and the assignment line at the bottom.

Note: `PROGRAM.md` lists 36 lesson topics. To land on 30 short lessons, a few close topics are merged (marked "+"). Nothing is dropped.

| Course | Unlocks | Lessons |
|---|---|---|
| **Week 0: Start here** | On join | L01 How Close & Keep works, and your starting sheet (submitting, reviews, calls, the starting sheet) |
| **Week 1: Niche and offer** | Week 1 Monday | L02 Picking your niche from 3 finalists with real Google Maps data · L03 Writing the offer around one result the owner can count · L04 Your price ladder on one page + positioning your profiles |
| **Week 2: The demo system** | Week 2 Monday | L05 One demo template you can re-skin in under an hour · L06 What goes on it: the 9 homepage items + AI-search basics · L07 The 60-second walkthrough video + hosting demos privately |
| **Week 3: The pipeline** | Week 3 Monday | L08 Your tracker + the daily block · L09 Four channels and when to use each (DM, email, phone, walk-in) · L10 Reading replies: which ones get a call |
| **Week 4: The sales call, on tape** | Week 4 Monday | L11 The call as a diagnosis · L12 Running the job-value math live · L13 Your niche's 3 objections + recording calls legally |
| **Week 5: Proposal, contract, payment** | Week 5 Monday | L14 The same-day proposal · L15 The agreement, clause by clause · L16 Getting paid: deposits, owner payment plans, failed payments · L17 Scope creep and change orders |
| **Week 6: Delivery** | Week 6 Monday | L18 Onboarding: welcome email, content form, access checklist · L19 Ownership done right: everything in the client's name · L20 The build-to-launch checklist · L21 Handoff + when to use white-label |
| **Week 7: Care plans and automations** | Week 7 Monday | L22 Care plans worth paying for · L23 Missed-call text-back and A2P 10DLC · L24 Review requests without gating · L25 Estimate and lead follow-up · L26 AI-search visibility: what you can honestly promise · L27 The monthly report |
| **Week 8: Proof and the next 90 days** | Week 8 Monday | L28 The honest case study · L29 Reviews, referrals and pricing up · L30 Your 90-day plan |
| Group: live calls and replays | On join (Group, DWY only, set to Private) | Call links, then each replay posted the same day it's recorded, titled "Wk N Tue Q&A" / "Wk N Sat hot seat" |
| White-label: order a build | On join (Group, DWY only, Private) | How it works · Scope form link · The white-label agreement · Current wholesale prices |
| DWY: your 1:1s and build credit | On join (DWY only, Private) | Book a 1:1 (Cal.com link) · Using your build credit (expires 6 months from join) |

**Rule from `PROGRAM.md` section 3b:** no course goes on sale until it's recorded. If the founding cohort opens with weeks 1 to 4 finished and weeks 5 to 8 dated (DECISION 14), the draft courses for weeks 5 to 8 get a one-line description with their recording date, and the sales page says exactly that.

---

## 10. Calendar events

Times are suggestions (**DECISION 4**). Pacific first, Eastern in brackets. Every event is created before the first payment link goes out. All calls recorded; replay posted the same day.

| Event | When | Who | Length | Repeats |
|---|---|---|---|---|
| Kickoff call (week 0) | Sunday before week 1, 10:00 am PT (1:00 pm ET) | All tiers | 60 min | Once per cohort |
| Lesson Q&A | Tuesday 5:00 pm PT (8:00 pm ET) | Group, DWY | 60 min | Weekly, weeks 1 to 8 (8 calls) |
| Hot seat | Saturday 9:00 am PT (12:00 pm ET) | Group, DWY | 75 min | Weekly, weeks 1 to 8 (8 calls) |
| Final presentations | Week 8 Saturday hot seat slot | Group, DWY | 90 min | Counts as hot seat 8 |
| Monthly open Q&A | First Wednesday of each month, 5:00 pm PT (8:00 pm ET) | All tiers, incl. Self-paced | 60 min | Monthly, ongoing |
| Office hours (level reward) | Third Wednesday of each month, 5:00 pm PT | Level 4 and up | 30 min | Monthly, ongoing |

Tuesday is the day after lessons drop, for lesson questions. Saturday is the day before assignments are due, for live review of work in progress. One evening slot and one weekend-morning slot covers most US time zones and people with day jobs.

Event title format: `[Group + DWY] Week 3 hot seat`. Put the meeting link in the event **and** in the private "Group: live calls" course.

**Missed call rule (from `PROGRAM.md`):** if a call is cancelled, post the new time in Announcements and the calendar within 24 hours, inside the same week.

---

## 11. Leaderboard and levels (real rewards only)

Skool gives points when other members like your posts and comments. Levels unlock courses. Rewards below cost the owner time we've budgeted for, not cash or prizes.

| Level | Reward | What it really costs |
|---|---|---|
| 2 | "Extra niches" course: the playbook's DM pack and demo checklist adapted for 6 more niches | Made once before launch |
| 3 | "Call library" course: every past cohort's hot-seat replays, sorted by topic | Already recorded |
| 4 | Monthly 30-minute office hours (third Wednesday) | 30 min a month |
| 5 | One extra review in any week, over your tier's cap (Self-paced members at level 5 get one review per cohort) | About 10 min per member |
| 6 | Your asset (with your OK) used as a worked example on a Tuesday call, credited to you | Call time already scheduled |

Rules:
- No gift cards, cash, "lifetime membership", "inner circle" or free upgrades.
- Levels never gate the core lessons or templates. Everything you paid for is open by tier.
- The leaderboard is about helping each other. If points come from low-effort posts ("great post!"), moderators remove them (section 13).
- Check Skool's current level point thresholds in settings when you set this up, and keep the rewards to levels members can actually reach in 8 weeks (2 to 5 for most).

---

## 12. Posts to publish

### Welcome post (Start here, pinned)

```text
Welcome to Close & Keep.

Here's how to get going in the next 15 minutes:

1. Open Classroom, Week 0. Watch L01 and fill in your starting sheet before Sunday's kickoff call.
2. Post a short intro in Introductions: where you're based, what you build with, the niche you're leaning toward.
3. Check the calendar. The kickoff is [DATE] at 10:00 am Pacific. [Group and DWY: your two weekly calls are Tuesdays 5:00 pm and Saturdays 9:00 am Pacific.]

How the 8 weeks run:
- New lessons every Monday, 6:00 am Pacific. Each is 15 minutes or less.
- One assignment a week, posted in Assignments by Sunday 11:59 pm Pacific.
- Group and DWY: reviews go in Review requests, using the pinned template. Group gets up to 3 a week, back in 2 business days. DWY gets up to 6, back in 1 business day.

What we promise: the lessons are finished, the calls happen on the dates shown, and reviews come back on time.
What we don't promise: clients or income. That part is your work and your market, and we'll help you do the work well.

Read the rules (8 of them, short), then say hi.

[HOST FIRST NAME]
```

### Week 1 kickoff post (Announcements, Monday of week 1, 6:00 am PT)

```text
Week 1 is open: Niche and offer.

This week you pick one niche using real businesses, not gut feel, and write an offer the owner can count.

Lessons (about 40 minutes total):
L02 Picking your niche from 3 finalists
L03 Writing the offer around one result
L04 Your price ladder + positioning your profiles

The assignment, due Sunday 11:59 pm Pacific:
1. Score 3 niches with the sheet in L02.
2. For the winner, list 100 real businesses in your area: site yes/no, phone-test result, review count, ad signs.
3. Write your offer sentence and your one-page price ladder.
Post all three in Assignments, titled "Week 1: [your name]".

What you'll have by Sunday: a 100-business market sheet and an offer that's been checked before you send it to anyone.

Calls this week (Group and DWY):
Tuesday 5:00 pm PT: lesson Q&A. Bring your 3 niches.
Saturday 9:00 am PT: hot seat. Bring your offer sentence; we'll work on a few live.

If you're stuck on picking, post your 3 finalists in Questions today. Don't wait till Saturday.

[HOST FIRST NAME]
```

---

## 13. Moderation rules (for the host and any moderator)

| Situation | Action | Timing |
|---|---|---|
| Income claim or screenshot ("made $X") | Remove. DM the member: rule 1, no hard feelings. | Same day |
| Member pitches services, courses or links to others | Remove. First time: warning DM. Second time: removed from the group per the terms. | Same day |
| Contacting another member's shared prospect | Warning DM, ask them to stop. Second time: removed. | Same day |
| Fake reviews, fake case studies, guaranteed-ranking offers shown as their own practice | Remove the post. DM why it's not allowed and what to do instead. | Same day |
| Unblurred client data in a screenshot | Remove, ask them to repost blurred. | Same day |
| Low-effort posts for points | Remove quietly. Repeat: short DM. | Weekly sweep |
| Harassment or abuse | Remove the member, refund the unused portion per the terms. | At once |
| Someone in distress about money | Reply privately and kindly. Remind them not to borrow, offer a pause. Never sell an upgrade. | Same day |
| A complaint about the program | Reply within 1 business day, in private first. Fix it if it's ours to fix, and say what changed in Announcements. | 1 business day |

Daily: open Skool notifications and the "Reported" queue during the daily check. Weekly (Sunday night): sweep Assignments, list who didn't post, use that list for Friday's E13 reminders.

Removal from the group follows the program terms. Never remove someone for disagreeing or asking for a refund.
