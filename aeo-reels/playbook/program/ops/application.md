# Close & Keep: application form and scoring

Build this in Tally (free plan). Field mapping to the Google Sheet is in `payments-setup.md`.
The form is linked only from DMs and the sales page. The booking link is never on the form or its thank-you page. It goes out in the "accepted" email after scoring.

Target: about 3 minutes to fill in. 12 questions.

---

## 1. Form settings

- Form title: **Close & Keep: apply for a fit call**
- Intro text (top of form):

```text
This takes about 3 minutes.
We read every application ourselves, usually within 1 business day.
If it looks like a fit, we'll email you a link to book a 30-minute call.
If it doesn't, we'll tell you why and point you to the free material that fits.
No income promises here, and we never give out leads. Just so you know going in.
```

- Thank-you page text:

```text
Got it. Check your email in the next business day.
If you don't see anything, check spam for a message from [PROGRAM EMAIL].
In the meantime, the free playbook is still yours: [PLAYBOOK URL]
```

- Hidden fields (filled from the link, not shown): `source` (values: `dm`, `sales_page`, `bio`, `waitlist`), `keyword` (e.g. `CLOSE`).
- Link format: `[APPLICATION URL]?source=dm&keyword=CLOSE`

---

## 2. The questions

| # | Question | Type | Required | Options / notes |
|---|---|---|---|---|
| Q1 | First name, and the email we should use | Short text + email | Yes | Two fields on one page |
| Q2 | Are you 18 or older? | Yes / No | Yes | "No" ends the form with the under-18 message (section 5) |
| Q3 | Instagram handle | Short text | No | "So we can see our DM thread. Leave blank if you came from somewhere else." |
| Q4 | Where are you based? (city and country) | Short text | Yes | |
| Q5 | Can you build a website today? | Single choice | Yes | A) Yes, by hand (code) / B) Yes, with a builder (WordPress, Webflow, Framer, etc.) / C) Yes, with AI tools / D) Not yet, but I want to sell and have someone else build / E) Not yet, and I don't want to sell either |
| Q6 | Link to the best site you've built | URL | No | Placeholder: "or type none yet". Skip logic: hidden if Q5 = D or E |
| Q7 | Paying website clients in the last 6 months | Single choice | Yes | 0 / 1 to 2 / 3 to 5 / 6 or more |
| Q8 | Hours a week you can give this for the next 8 weeks | Single choice | Yes | Under 3 / 3 to 5 / 6 to 10 / More than 10 |
| Q9 | Have you sent cold messages to business owners? Roughly how many? | Single choice | Yes | None yet / Under 50 / 50 to 200 / More than 200 |
| Q10 | What's the main thing stopping you right now? (one or two sentences) | Long text | Yes | Max 400 characters |
| Q11 | What do you expect to have at the end of 8 weeks? | Single choice | Yes | A) A finished system: offer, demo, pipeline, contract, delivery and care plan / B) Feedback on my outreach and calls so I get better at them / C) A guaranteed number of clients or a set income / D) Not sure yet |
| Q12 | The program is $497 to $4,997 depending on the tier. Can you invest at that level right now without borrowing money? | Single choice | Yes | A) Yes, I could pay in full / B) Yes, with a payment plan / C) Not right now / D) Only if I borrowed or used credit I can't pay off |

Last screen, required checkbox:

```text
[ ] I understand Close & Keep is education and coaching. It does not guarantee clients, income or any business result, and it does not provide leads.
```

Optional last field (not scored): "Anything else we should know?" Long text.

Why 12 and not the 14 in `PROGRAM.md`: "what did you charge last" and "which playbook parts have you used" moved to the call. They help the call, not the decision.

---

## 3. Scoring rubric (0 to 2 per scored question)

Score in the Google Sheet the same day. Nine questions are scored. Max score: 18.

| # | 0 points | 1 point | 2 points |
|---|---|---|---|
| Q4 Location | Can't tell where they are | Outside the US (US rules in lessons; they must check their own) | US or Canada |
| Q5 Can build | E (no build, no sell): auto-decline, see section 4 | D (wants white-label, needs Group or higher) | A, B or C |
| Q6 Best site | Link broken, or not their work | "none yet", a site that works but is rough on a phone, or hidden (Q5 = D) | Live site that loads and works on a phone |
| Q7 Clients | (never 0, a beginner can still fit) | 0 | 1 or more |
| Q8 Hours | Under 3: auto-decline | 3 to 5 | 6 to 10, or more than 10 |
| Q9 Cold messages | (never 0) | None yet, or under 50 | 50 or more |
| Q10 Main blocker | Empty, off-topic, or asks for leads to be handed over | Vague ("everything", "motivation") | Specific and inside the program (replies, calls, pricing, contracts, delivery, care plans, building) |
| Q11 Expectation | C (guarantee): auto-decline | D (not sure) | A or B |
| Q12 Money | C or D: auto-decline | (never 1) | A or B |

Notes for scoring:
- Score the person you can see, not the one you hope for. If Q6 and Q5 disagree (says "by hand", link is a template they didn't build), score Q6 as 0.
- Q3 (Instagram) is not scored. Use it to read the DM thread before the call.
- Write one line in the sheet's `notes` column: the reason for the outcome, in plain words.

---

## 4. Thresholds

| Outcome | Rule | What it triggers |
|---|---|---|
| **Accept** | Score 13 to 18, no auto-decline | "Accepted + book your call" email (E02) within 1 business day. Sheet status `accepted`. |
| **Maybe** | Score 9 to 12, no auto-decline | "Maybe / needs info" email (E03) with one or two specific questions. Re-score after they reply. If no reply in 7 days, close as `maybe_closed`. No second chase. |
| **Decline** | Score 0 to 8, or any auto-decline rule | "Declined kindly" email (E04) with the free playbook link and the chapter that fits Q10. Sheet status `declined`. |

Tie-breaks:
- A maybe whose only gap is building (Q5 = D) and who wants to sell: accept, and note "white-label, Group minimum" for the call.
- A maybe whose blocker in Q10 is something the program doesn't cover: decline and say what it doesn't cover.

---

## 5. Auto-decline rules (score doesn't matter)

| Rule | Trigger | Message to use |
|---|---|---|
| Under 18 | Q2 = No | Form ends at once with: "Thanks for your interest. The program is for adults only, so we can't take an application yet. The free playbook is yours to use: [PLAYBOOK URL]." No email, no data kept beyond what Tally stores; delete the row in the sheet the same day. |
| Wants a guarantee | Q11 = C | E04 with the "guarantee" line: we can't promise clients or income and won't take someone in who's joining for that. |
| Would need to borrow | Q12 = D | E04 with the "money" line: don't borrow for this; the playbook is the right step now. |
| Can't invest now | Q12 = C | E04 with the "not now" line, plus the waitlist link (E14). |
| Not enough time | Q8 = Under 3 | E04 with the "time" line, plus the waitlist link. |
| No build, no sell | Q5 = E | E04 with the "fit" line. |
| Wants leads handed over or fake results | Q10 asks for leads, "guaranteed page one", fake reviews, or similar | E04 with the "fit" line. Don't explain the rule in detail. |
| Didn't tick the education checkbox | Checkbox empty | Tally won't submit (required), so this can't happen. Listed here so nobody makes it optional. |

Never auto-decline for: being a beginner, being outside the US, being young (if 18+), English as a second language, or a low past price.

---

## 6. What each outcome triggers (full chain)

```text
Submit
  ├─ Q2 = No ............................ form ends, under-18 message, row deleted
  └─ row lands in Google Sheet (Tally integration)
        │
        E01 "application received" (Tally auto-confirmation email, immediate)
        │
        Daily check (see launch-plan.md): score the row
        ├─ Accept ..... E02 with Cal.com link → booking → E05 (24h) + E06 (1h) reminders
        │                 ├─ no-show ........ E07 rebook (one only) → second no-show = closed, no further contact
        │                 └─ call happens
        │                      ├─ yes ........ E08 payment link → paid → E10 welcome + Skool invite → E12 week 0
        │                      │                              └─ failed → E11
        │                      ├─ thinking ... E09 once after 48h → no reply = closed
        │                      └─ no ......... short thank-you, nothing after
        ├─ Maybe ...... E03 → reply → re-score → Accept or Decline
        │                 └─ no reply in 7 days → maybe_closed
        └─ Decline .... E04 (+ waitlist link E14 for time/money reasons)
```

Sheet statuses, in order: `new`, `scored`, `accepted`, `maybe`, `maybe_closed`, `declined`, `booked`, `no_show`, `rebooked`, `called`, `thinking`, `won`, `lost`, `paid`, `failed_payment`, `refunded`.

---

## 7. Data and privacy

- Keep applications in the Tally account and the one Google Sheet. Nowhere else.
- Don't share applications with anyone outside the program team.
- Delete declined applications after 12 months, unless the person is on the waitlist.
- If someone asks for their data to be deleted, delete the Tally submission and the sheet row within 7 days and reply to confirm.
- Add one line to the form footer: "We use your answers only to review your application. Delete request: [PROGRAM EMAIL]."
