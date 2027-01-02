# Close & Keep: every email and DM

Send from the program inbox, [PROGRAM EMAIL], as **[FIRST NAME] from Close & Keep**.
At launch, every email is sent by hand from a saved Gmail template (Gmail: Settings, Advanced, Templates on). E01 is the only automatic one (Tally sends it). E05 and E06 can be automatic if Cal.com's reminder workflows are on your plan (see `payments-setup.md`).

Placeholders in [BRACKETS]. Fill every one before sending. Never send a template with a bracket still in it.

---

## Rules for every message

- No income claims, no timelines to a first client, no "most members", no "spots are filling fast" unless a real seat count says so.
- Seat counts and deadlines are only stated if true at the moment of sending. Check the sheet first.
- One message per trigger. The follow-ups listed here are the only follow-ups.
- DMs only go to people who messaged us first, and only inside Instagram's 24-hour window since their last message. Outside the window, use email.
- **Marketing emails** (E09, E14 open-cohort notice) carry the full footer with an unsubscribe line. **Transactional and relationship emails** (everything else: a reply to their application, their booking, their payment, their program) carry the short footer. When in doubt, use the full footer.
- Opt-outs: if anyone replies "stop", "unsubscribe" or similar, mark `do_not_email` in the sheet that day and never send them marketing again. CAN-SPAM requires honouring it within 10 business days; we do it same day.

**OWNER STEP:** CAN-SPAM needs a valid postal address on marketing email. The brand is faceless and has no public address, so get a PO box or a virtual mailbox address and put it in [MAILING ADDRESS]. Don't use a home address.

**Short footer (transactional):**

```text
Close & Keep by Website Closers · [PROGRAM EMAIL]
```

**Full footer (marketing):**

```text
Close & Keep by Website Closers · [MAILING ADDRESS]
You're getting this because you [applied to Close & Keep / joined the Close & Keep waitlist].
Don't want these? Reply "stop" or use this link and you won't get another: [UNSUBSCRIBE LINK]
```

At launch, [UNSUBSCRIBE LINK] can be a `mailto:` link to [PROGRAM EMAIL] with subject "unsubscribe". Move to a real list tool when the waitlist passes about 200 people.

---

## E01. Application received

**Trigger:** Tally form submitted (Tally "self email notification" to the respondent, automatic, immediate).
**Type:** transactional.

**Subject:** Got your application

```text
Hi [FIRST NAME],

Thanks for applying to Close & Keep. We got it.

We read every application ourselves, usually within 1 business day.
You'll get one of three emails from us:
- a link to book a 30-minute call,
- a quick question or two, or
- an honest "not right now", with the free material that fits where you are.

Nothing to do in the meantime. If you haven't opened the free playbook yet, it's here: [PLAYBOOK URL]

[FIRST NAME OF HOST]
```

---

## E02. Accepted + book your call

**Trigger:** application scored Accept (13 to 18, no auto-decline). Send within 1 business day of submission.
**Type:** transactional.

**Subject:** Let's talk: book your 30-minute call

```text
Hi [FIRST NAME],

I read your application. I think we can help, so let's talk.

Book a 30-minute call here: [CAL.COM LINK]

What the call is:
- You tell me where you're stuck. You said: "[THEIR Q10 WORDS, SHORT]".
- If the program fits, I'll tell you which option and what it costs.
- If it doesn't fit, I'll tell you that too.

What it isn't: a pitch you can't get out of. A clear no is a fine outcome.

Next cohort starts [COHORT START DATE]. All 16 live calls are already on the calendar.
[ONLY IF TRUE AT SENDING: Founding price for Group ($1,197) is open until [FOUNDING DEADLINE] or until 10 founding seats are taken, whichever comes first. [N] of 10 are taken right now.]

If none of the times work, reply with two that do.

[FIRST NAME OF HOST]
```

**DM version** (only if they DM'd us in the last 24 hours):

```text
Read your application, looks like a fit. Here's the link to book a 30-min call: [CAL.COM LINK]
If it turns out it isn't a fit, I'll tell you straight.
```

---

## E03. Maybe / needs info

**Trigger:** application scored Maybe (9 to 12). Send within 1 business day. One question or two, never a new form.
**Type:** transactional.

**Subject:** One quick question about your application

```text
Hi [FIRST NAME],

Thanks for applying. Before I send a call link, I want to make sure it's worth your 30 minutes.

[PICK ONE OR TWO:]
- Your site link didn't load for me. Can you send another one, or a screenshot of your best work?
- You said about 3 to 5 hours a week. The weekly assignments take more like 6. Is there a way you'd get to that for 8 weeks, or would a later cohort suit you better?
- You said "[THEIR Q10 WORDS]". Can you tell me a bit more about where it breaks? For example: owners don't reply, calls don't turn into a yes, or things get messy after the yes.
- You're outside the US. The method works anywhere, but the texting and email rules in the lessons are US rules. Are you OK checking your own country's rules for those parts?

Just reply to this email. I'll get back to you within 1 business day of your answer.

[FIRST NAME OF HOST]
```

**No reply in 7 days:** close as `maybe_closed`. No chaser.

---

## E04. Declined, kindly

**Trigger:** application scored Decline (0 to 8) or hit an auto-decline rule (except under-18, which ends on the form).
**Type:** transactional. Add the waitlist line only for the time and money reasons.

**Subject:** About your Close & Keep application

```text
Hi [FIRST NAME],

Thanks for applying. I don't think Close & Keep is the right step for you right now, and I'd rather tell you now than on a call.

[PICK THE ONE REASON THAT APPLIES:]
- Time: the program needs about 6 to 10 hours a week for 8 weeks. With less than 3, you'd fall behind in week 1, and that's no good for anyone.
- Money: please don't borrow or use credit for this. It isn't worth going into debt for any course, ours included.
- Not right now: that's completely fine. The free material will take you a long way first.
- Guarantee: we can't promise clients or income, and nobody honestly can. We'd rather not take someone in who's joining for that.
- Fit: the program is built for people who either build sites or want to sell them. It sounds like neither is the goal right now.

What I'd do next: open the free playbook and start with [CHAPTER THAT FITS THEIR Q10: niche picker / cold DM pack / call script / pricing sheet / first-client roadmap].
Here it is: [PLAYBOOK URL]#[ANCHOR]

[ONLY FOR TIME OR MONEY REASONS:] If things change, you can join the waitlist here and we'll email you once when the next cohort opens: [WAITLIST URL]

Thanks again for taking the time.

[FIRST NAME OF HOST]
```

---

## E05. Call reminder, 24 hours before

**Trigger:** 24 hours before the booked Cal.com call. Automatic if Cal.com workflows are available on the free plan; otherwise send by hand during the daily check.
**Type:** transactional.

**Subject:** Tomorrow: your Close & Keep call at [TIME] [TIME ZONE]

```text
Hi [FIRST NAME],

Quick reminder: we're talking tomorrow, [DAY], at [TIME] [TIME ZONE].
Join here: [MEETING LINK]

To get the most from 30 minutes, think about the last business owner you talked to, from the first message to where it stopped. That's where we'll start.

Need to move it? Use this link: [RESCHEDULE LINK]

[FIRST NAME OF HOST]
```

---

## E06. Call reminder, 1 hour before

**Trigger:** 1 hour before the call. Same delivery as E05.
**Type:** transactional.

**Subject:** In 1 hour: your call

```text
Hi [FIRST NAME], we're on in 1 hour, at [TIME] [TIME ZONE].
Join here: [MEETING LINK]
See you then.
[FIRST NAME OF HOST]
```

---

## E07. No-show rebook (one only)

**Trigger:** they didn't join within 10 minutes of the start. Send the same day. Only once per person. A second no-show closes the row with no further contact.
**Type:** transactional.

**Subject:** Missed you today

```text
Hi [FIRST NAME],

Looks like today's call didn't work out. No problem, things come up.

If you still want to talk, pick a new time here: [CAL.COM LINK]
If now isn't the time, no need to reply. I won't chase you.

[FIRST NAME OF HOST]
```

---

## E08. Post-call yes, with the payment link

**Trigger:** they said yes on the call. Send the link in the call chat while still on the call, and this email right after, within 1 hour. Send only the link for the tier and payment option they chose.
**Type:** transactional.

**Subject:** Your Close & Keep link ([TIER])

```text
Hi [FIRST NAME],

Good talking with you. Here's the link for what we agreed:

[TIER], [PAY IN FULL $X / N payments of $Y, monthly]
[STRIPE PAYMENT LINK]

Before you pay, please read the program terms (the checkout asks you to tick that you have): [TERMS URL]
The short version of the parts people ask about:
- 14-day refund: come to the first 2 live calls and submit the week 1 assignment. If it's not for you, email us within 14 days and you get a full refund. [SELF-PACED: full refund within 14 days if you've opened fewer than 3 of the 8 weeks.] [DONE-WITH-YOU: minus any build credit already started.]
- Do the work, get more help: finish all 8 assignments and come to at least 10 of the 16 calls, and if you want more help you can join the next cohort's calls and reviews at no cost.
- No guarantee of clients, income or any result. We guarantee our part: lessons, calls, reviews and turnaround.
[PLAN ONLY: The payment plan costs $[DIFFERENCE] more in total than paying in full, and it stops after [N] payments.]

Once it goes through, you'll get your Skool invite and the week 0 sheet. First call: [KICKOFF DATE, TIME] Pacific.

What you said you wanted to fix: "[THEIR WORDS FROM THE CALL]". That's weeks [N to N].

[FIRST NAME OF HOST]
```

**If not paid within 48 hours:** one line, once: "Here's the link again in case it got buried: [LINK]. If you changed your mind, that's fine, just tell me and I'll free the seat." Then stop.

---

## E09. Post-call "thinking about it" (one follow-up after 48 hours, then stop)

**Trigger:** they said "I need to think" or "not sure" on the call and booked no follow-up. Send 48 hours after the call. Only once. No reply means the row closes as `lost`.
**Type:** marketing (it asks them to buy), so it gets the full footer.

**Subject:** Following up once

```text
Hi [FIRST NAME],

Following up once, as promised, and then I'll leave it with you.

On the call, the open question was [THE ONE THING: the money / the time / whether it would work for you].
[ONE OR TWO LINES THAT ANSWER EXACTLY THAT, e.g. "On time: every lesson is under 15 minutes and every call is recorded, so the 6 hours can fall wherever your week allows."]

If you want in, here's the link: [STRIPE PAYMENT LINK FOR THE TIER DISCUSSED]
[ONLY IF TRUE: I'm holding your seat until [HOLD DATE]. After that it goes to the next person on the list.]

If it's a no, that's a fine answer. Reply "no" and I won't follow up again. Either way, the playbook is still yours.

[FIRST NAME OF HOST]

[FULL FOOTER]
```

---

## E10. Payment received + Skool invite + kickoff date

**Trigger:** Stripe shows a successful first payment (seen in the daily check, or the Stripe app notification). Send within 1 hour during working hours, otherwise first thing next morning. Add the person to Skool first, then send.
**Type:** transactional.

**Subject:** You're in. Here's your Skool invite

```text
Hi [FIRST NAME],

Payment received, thank you. Stripe has emailed your receipt separately.

1. Join the group: [SKOOL INVITE LINK]
   Use this email address ([THEIR EMAIL]) so we can match you to your seat.
2. Answer the 3 short membership questions when you join.
3. Open "Week 0: Start here" in the Classroom and fill in your starting sheet before [WEEK 0 DUE DATE].

Your dates:
- Kickoff call: [KICKOFF DATE] at [TIME] Pacific ([TIME] Eastern)
- Week 1 starts: [WEEK 1 MONDAY]
- [GROUP / DWY: Live calls every Tuesday 5:00 pm and Saturday 9:00 am Pacific. All 16 are already in the Skool calendar.]
- [SELF-PACED: Monthly open Q&A on the first Wednesday of each month, 5:00 pm Pacific.]

[DWY ONLY: I'll email you separately today to book your first 1:1 call.]

Your refund window ends [DATE 14 DAYS FROM PAYMENT]. The terms are here: [TERMS URL]

Questions, reply to this email.

[FIRST NAME OF HOST]
```

---

## E11. Payment failed

**Trigger:** Stripe shows a failed payment on a plan (Stripe also sends its own automatic failed-payment email if that's switched on; this is the human one). Send the same day you see it. Access stays on for a 7-day grace period.
**Type:** transactional.

**Subject:** Your Close & Keep payment didn't go through

```text
Hi [FIRST NAME],

Heads up: your payment of $[AMOUNT] on [DATE] didn't go through. It happens, usually an expired card or a bank check.

You can update your card here: [STRIPE CUSTOMER PORTAL LINK]
Stripe will try again automatically over the next few days.

Your access stays on for 7 days, until [DATE + 7]. If it's still not sorted by then, access pauses (nothing is deleted) and comes back the moment the payment goes through.

No late fees, no collections. If money is tight right now, reply and tell me. We can talk about pausing instead.

[FIRST NAME OF HOST]
```

**Day 7, still failed:** pause access (move them out of the paid courses in Skool), send one line: "Access is paused until the payment goes through. Nothing is lost. Reply any time." No further messages.

---

## E12. Week 0 welcome

**Trigger:** Friday before kickoff weekend, to every paid member. Also send to anyone who pays after that Friday, right after E10.
**Type:** transactional.

**Subject:** Week 0: what to do this weekend

```text
Hi [FIRST NAME],

Welcome to cohort [N] of Close & Keep. Here's everything for this weekend, and it's short.

1. Fill in your starting sheet (10 minutes): Classroom, Week 0, "L01 How Close & Keep works, and your starting sheet". Due [SUNDAY DATE] before the call.
   It asks for your current price, your offer in one sentence, clients in the last 6 months, hours a week, your build tool and a screenshot of your best site.
   We use it in week 8 to show you what changed in your system. It's not a test.
2. Post a short intro in the "Introductions" category: where you are, what you build with, what niche you're thinking about.
3. Come to the kickoff call: [SUNDAY DATE], 10:00 am Pacific (1:00 pm Eastern). Link is in the Skool calendar. It's recorded if you can't make it.

How the 8 weeks work:
- Lessons drop every Monday at 6:00 am Pacific. Each is 15 minutes or less.
- One assignment a week, posted in the "Assignments" category by Sunday 11:59 pm Pacific.
- [GROUP / DWY: Reviews: up to [3 / 6] a week, back within [2 / 1] business day[s]. Post them in "Review requests" with the template pinned there.]

See you Sunday.

[FIRST NAME OF HOST]
```

---

## E13. Weekly assignment reminder

**Trigger:** every Friday of weeks 1 to 8, to members who haven't posted that week's assignment yet. Skip anyone who has. Never more than one a week.
**Type:** transactional.

**Subject:** Week [N] assignment: due Sunday night

```text
Hi [FIRST NAME],

Quick nudge: the week [N] assignment is due Sunday, 11:59 pm Pacific.

This week: [ONE-LINE ASSIGNMENT, e.g. "Build your demo template, re-skin it for 3 real businesses, record one walkthrough."]
Post it in "Assignments" with the title "Week [N]: [your name]".

Stuck? Post what you have, even if it's half done. Half done and reviewed beats finished and hidden.
[GROUP / DWY: Saturday's call at 9:00 am Pacific is a good place to bring it.]

Two late weeks (within 7 days) still count toward "Do the work, get more help".

[FIRST NAME OF HOST]
```

---

## E14. Cohort waitlist

Two messages. Nothing else goes to the waitlist.

### E14a. Joined the waitlist

**Trigger:** waitlist form submitted (Tally auto-confirmation, immediate).
**Type:** transactional (they asked for it).

**Subject:** You're on the Close & Keep waitlist

```text
Hi [FIRST NAME],

You're on the waitlist. Here's exactly what that means:
- We'll email you once when the next cohort opens for applications, with the dates and prices.
- That's it. No weekly emails, no countdowns.
- Being on the list doesn't hold a seat or a price. Applications are read in the order they come in.

Until then, the free playbook is the best place to start: [PLAYBOOK URL]

[FIRST NAME OF HOST]

Close & Keep by Website Closers · [MAILING ADDRESS]
Want off the list? Reply "stop" and you're off.
```

### E14b. Next cohort is open

**Trigger:** the next cohort's dates are on the Skool calendar and applications are open. Send once, to everyone on the waitlist who hasn't opted out.
**Type:** marketing. Full footer.

**Subject:** Close & Keep cohort [N] is open for applications

```text
Hi [FIRST NAME],

You asked us to tell you when the next cohort opens. It's open.

Dates: [START DATE] to [END DATE]. All 16 live calls are on the calendar already.
Prices: Self-paced $497, Group $1,997, Done-with-you $4,997. Payment plans available.
Seats: Group [20], Done-with-you [5]. These are set by how many reviews we can do well, not to rush you.
Applications close: [DATE], or earlier if seats fill. If they fill, we'll say so on the application page.

Apply here (about 3 minutes): [APPLICATION URL]?source=waitlist

This is the only email you'll get about it.

[FIRST NAME OF HOST]

[FULL FOOTER]
```

---

## Quick index

| ID | Name | Trigger | Type | Sent by |
|---|---|---|---|---|
| E01 | Application received | Form submitted | Transactional | Tally, automatic |
| E02 | Accepted + book | Score 13 to 18 | Transactional | Hand, Gmail template |
| E03 | Maybe | Score 9 to 12 | Transactional | Hand |
| E04 | Declined kindly | Score 0 to 8 or auto-decline | Transactional | Hand |
| E05 | Reminder 24h | 24h before call | Transactional | Cal.com if available, else hand |
| E06 | Reminder 1h | 1h before call | Transactional | Cal.com if available, else hand |
| E07 | No-show rebook | 10 min no-show, once | Transactional | Hand |
| E08 | Yes + payment link | Yes on call | Transactional | Hand, within 1 hour |
| E09 | Thinking follow-up | 48h after "thinking", once | Marketing | Hand |
| E10 | Paid + Skool invite | First payment succeeded | Transactional | Hand |
| E11 | Payment failed | Failed plan payment | Transactional | Hand (plus Stripe's own) |
| E12 | Week 0 welcome | Friday before kickoff | Transactional | Hand (one send to all) |
| E13 | Assignment reminder | Friday, weeks 1 to 8, not yet posted | Transactional | Hand |
| E14a | Waitlist joined | Waitlist form | Transactional | Tally, automatic |
| E14b | Cohort open | Next cohort dates set | Marketing | Hand, once |
