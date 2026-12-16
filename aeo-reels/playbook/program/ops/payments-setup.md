# Close & Keep: payments, booking and forms setup

Three tools, all on free plans, joined by one Google Sheet and a daily manual check. No Zapier, no Make, no paid connectors at launch.

| Job | Tool | Plan | Cost to set up |
|---|---|---|---|
| Application and waitlist forms | Tally | Free | $0 |
| Booking the 30-minute fit call | Cal.com | Free | $0 |
| Taking payments | Stripe Payment Links | No monthly fee; Stripe charges a fee per successful payment | $0 until someone pays |
| Tracking everything | Google Sheets | Free | $0 |
| Sending emails | Gmail templates from [PROGRAM EMAIL] | Existing account | $0 |

Anything marked **OWNER STEP** needs the owner's own login, identity, bank details or signature. Nobody else can do it.

Check each tool's current free-plan limits on the day you set it up. The features below were on the free plans when this was written; if one has moved to a paid plan, use the manual fallback listed next to it.

---

## 1. The tracking sheet

**OWNER STEP:** create a Google Sheet called `Close & Keep: pipeline` in the program Google account. Share it only with whoever runs calls.

Tab `pipeline`, one row per applicant. Columns, in this order:

| Column | Filled by | Notes |
|---|---|---|
| `submitted_at` | Tally (auto) | |
| `first_name` | Tally Q1 | |
| `email` | Tally Q1 | The key that ties all three tools together |
| `adult` | Tally Q2 | Always "yes" (a "no" ends the form) |
| `instagram` | Tally Q3 | |
| `location` | Tally Q4 | |
| `can_build` | Tally Q5 | |
| `best_site` | Tally Q6 | |
| `clients_6mo` | Tally Q7 | |
| `hours_week` | Tally Q8 | |
| `cold_msgs` | Tally Q9 | |
| `blocker` | Tally Q10 | Quote this back in E02 and on the call |
| `expectation` | Tally Q11 | |
| `money` | Tally Q12 | |
| `education_ack` | Tally checkbox | |
| `anything_else` | Tally optional | |
| `source` | Tally hidden field | `dm`, `sales_page`, `bio`, `waitlist` |
| `keyword` | Tally hidden field | e.g. `CLOSE` |
| `score` | You, at the daily check | 0 to 18, rubric in `application.md` |
| `outcome` | You | `accept`, `maybe`, `decline` |
| `auto_decline_reason` | You | blank, or the rule name |
| `status` | You | Status list in `application.md` section 6 |
| `email_sent` | You | Last email ID sent (E02, E03...) and date |
| `call_at` | You, from Cal.com | Date and time, Pacific |
| `showed` | You, after the call | yes / no |
| `tier_pitched` | You, after the call | SP / GR / DWY |
| `call_outcome` | You | `won`, `thinking`, `lost` |
| `objection` | You | The one that came up, in their words |
| `founding` | You | yes / no, see section 3 |
| `payment_option` | You | `full` / `plan` |
| `link_sent` | You | The Payment Link ID (CK-GR-PLAN etc.) and date |
| `paid_on` | You, from Stripe | First successful payment date |
| `payments_made` | You, from Stripe | 1, 2, 3 |
| `final_payment_on` | You | Date the last plan payment is due |
| `sub_cancel_set` | You | yes / no, see section 4 |
| `skool_invited` | You | Date |
| `community_ends_on` | You | paid_on + 6 months (SP) or 12 months (GR, DWY) |
| `refund_window_ends` | You | paid_on + 14 days |
| `do_not_email` | You | yes if they opted out |
| `notes` | You | One line, plain words |

Tab `seats`: one row per cohort with `group_cap` (20), `group_sold`, `founding_cap` (10), `founding_sold`, `dwy_cap` (5), `dwy_sold`, `founding_deadline`. Check this tab before sending any payment link.

Tab `waitlist`: from the waitlist form (section 6).

Tab `daily`: the launch metrics from `launch-plan.md`.

---

## 2. Tally: the application form

**OWNER STEP:** create a free Tally account with [PROGRAM EMAIL].

Build the form from `application.md` section 2. Then:

| Tally setting | Value |
|---|---|
| Form name | Close & Keep: apply for a fit call |
| Question types | As in `application.md` (short text, email, yes/no, single choice, URL, long text, checkbox) |
| Required | As in `application.md` |
| Conditional logic | Q2 = No → jump to an ending page with the under-18 message, no submit. Q5 = D or E → hide Q6. |
| Hidden fields | `source`, `keyword` |
| Calculated field (optional) | A Tally calculated score can pre-fill the obvious parts (Q8, Q11, Q12). Still score by hand: Q6 and Q10 need a human. If calculated fields aren't on the free plan, skip it. |
| Respondent confirmation email | On. Paste E01 from `emails.md`. "Reply to" = [PROGRAM EMAIL]. If respondent emails aren't on the free plan, send E01 by hand at the daily check. |
| Owner notification email | On, to [PROGRAM EMAIL], so new applications show up in the inbox. |
| Integration | Google Sheets → the `pipeline` tab. Map fields to the columns in section 1 by the same names. |
| Thank-you page | Text from `application.md` section 1. **No booking link here.** |
| Footer line | "We use your answers only to review your application. Delete request: [PROGRAM EMAIL]." |

Test it 3 times before launch (one accept, one maybe, one auto-decline) and check each row lands in the sheet with every column filled. Delete the test rows.

---

## 3. Stripe: Payment Links

### OWNER STEPS first

1. **OWNER STEP:** create or open the Stripe account. Business details, tax ID, identity check and the bank account for payouts are the owner's to enter. Nobody else should type bank or ID numbers.
2. **OWNER STEP:** Settings, Public details: public business name `Close & Keep by Website Closers`, support email [PROGRAM EMAIL], support URL [SALES PAGE URL], **Terms of service URL** = [TERMS URL]. The terms checkbox on checkout only appears once this URL is set.
3. **OWNER STEP:** statement descriptor `CLOSEANDKEEP` (so the charge is recognisable on a card statement, which cuts disputes).
4. **OWNER STEP:** the program terms page at [TERMS URL] must exist and be reviewed by a lawyer (DECISION 13 in `PROGRAM.md`). It must include: the refund rules, the "do the work, get more help" guarantee, the payment plan terms (number of payments, total, what happens if one fails), no guarantee of results, no leads provided, removal rules, community access length by tier.
5. **OWNER STEP:** Settings, Customer emails: turn on emails for successful payments and refunds, and for failed payments on subscriptions.
6. **OWNER STEP:** Settings, Billing, Customer portal: turn it on, allow "update payment method" and "view invoices", **turn off "cancel subscription"** (plans are a fixed number of payments agreed at checkout; cancellations go through a refund conversation instead). Copy the portal login link into E11.
7. **OWNER STEP (with an accountant):** whether sales tax applies to online education in the owner's state and buyers' states. Stripe Tax can calculate it but has its own fee. Don't turn it on without that conversation.

### Products and prices

Create one product per tier. Each product gets its prices.

| Product name | Description (shows at checkout) |
|---|---|
| Close & Keep: Self-paced | 8-week program. All lessons and templates, community for 6 months, monthly open Q&A call. Education and coaching only: no guarantee of clients or income. |
| Close & Keep: Group | 8-week cohort. Everything in Self-paced, 2 live calls a week, up to 3 reviews a week back in 2 business days, community for 12 months. Education and coaching only: no guarantee of clients or income. |
| Close & Keep: Group (founding cohort) | Cohort 1 only, first 10 seats. Same as Group. In return we ask for honest feedback after week 8 (not a testimonial). Education and coaching only: no guarantee of clients or income. |
| Close & Keep: Done-with-you | 8-week cohort. Everything in Group, 4 private 1:1 calls, demo built with you, up to 6 reviews a week back in 1 business day, 1 white-label build credit. Education and coaching only: no guarantee of clients or income. |

### The 8 Payment Links

| Link ID (internal name) | Product | Price | Type | Payments | Total paid | Link limit |
|---|---|---|---|---|---|---|
| CK-SP-FULL | Self-paced | $497 | One-time | 1 | $497 | None |
| CK-SP-PLAN | Self-paced | $259 / month | Recurring monthly | 2, then cancel | $518 | None |
| CK-GR-FULL | Group | $1,997 | One-time | 1 | $1,997 | None (seat count in sheet) |
| CK-GR-PLAN | Group | $697 / month | Recurring monthly | 3, then cancel | $2,091 | None (seat count in sheet) |
| CK-GR-FOUND-FULL | Group (founding) | $1,197 | One-time | 1 | $1,197 | 10 |
| CK-GR-FOUND-PLAN | Group (founding) | $419 / month | Recurring monthly | 3, then cancel | $1,257 | 10 |
| CK-DWY-FULL | Done-with-you | $4,997 | One-time | 1 | $4,997 | None (seat count in sheet) |
| CK-DWY-PLAN | Done-with-you | $1,749 / month | Recurring monthly | 3, then cancel | $5,247 | None (seat count in sheet) |

**DECISION:** the founding plan price. `PROGRAM.md` doesn't set one. $419 x 3 keeps the same small plan markup as the other tiers (about 5%). Or offer founding seats as pay-in-full only.

"Link limit" uses the Payment Link setting that stops accepting payments after a set number. The 10 founding seats are shared across the two founding links, so the sheet's `seats` tab is the real count. When `founding_sold` hits 10, or the founding deadline passes, deactivate both founding links that same day.

### Settings on every Payment Link

| Setting | Value |
|---|---|
| Collect customer name | On |
| Collect email | Always on in Stripe |
| Collect phone number | On (for call no-shows and payment issues only, never for marketing texts) |
| Collect billing address | On (helps card checks and tax records) |
| Require terms of service acceptance | On. Shows a checkbox linking to [TERMS URL]. |
| Custom field 1 | Label: "Instagram handle (optional)". Type: text. Optional. |
| Custom field 2 | Label: "Email you applied with, if different". Type: text. Optional. |
| Promotion codes | Off (no hidden discounts) |
| Quantity | Fixed at 1 |
| After payment | Show confirmation page with the message below |
| Post-payment invoice (one-time links) | On, so buyers get a PDF invoice with the receipt |

**Confirmation page message (all links):**

```text
You're in. Thank you.

What happens next:
1. Stripe is emailing your receipt now.
2. Within 1 business day (usually much sooner) you'll get an email from [PROGRAM EMAIL] with your Skool invite and your dates.
3. Your 14-day refund window starts today. The terms are at [TERMS URL].

Questions: [PROGRAM EMAIL]
```

**Receipt text:** Stripe receipts show the product name and description above. If the account shows a receipt or invoice footer field, paste:

```text
Close & Keep is an education and coaching program. No guarantee of clients, income or any business result. Refund terms: [TERMS URL]. Questions: [PROGRAM EMAIL]
```

**Plan links only, add to the product description shown at checkout:**

```text
Payment plan: [2 / 3] monthly payments of $[X], total $[TOTAL]. Payments stop after the [2nd / 3rd]. The plan costs $[DIFFERENCE] more than paying in full.
```

### Where the links go

- Payment Links are **never** posted publicly, in reels, on the sales page, or in the free Skool group. They're sent only in E08 and E09, to one person, after a call.
- Prices are public (on the sales page). Links aren't.

---

## 4. Stopping plans after N payments ("cancel after N")

Payment Links create an ordinary monthly subscription that would keep billing. It has to be stopped after the last agreed payment.

1. If the Payment Link setup screen offers a way to end the subscription after a set number of payments, use it and set 2 (Self-paced) or 3 (Group, DWY).
2. If it doesn't, do it by hand (this is the launch default):
   - When a plan's first payment lands, fill `final_payment_on` in the sheet (first payment date + 1 month for Self-paced, + 2 months for Group and DWY).
   - On the day the **final** payment succeeds, open the subscription in Stripe, choose Cancel, and pick **"at the end of the current period"**. This stops it before the next charge without cutting access or creating credits.
   - Set `sub_cancel_set = yes`.
   - The daily check looks for any row where `payments_made` equals the plan's count and `sub_cancel_set` is not yes.
3. Safety net: if a payment beyond the agreed count is ever charged, refund it in full that day and email the person to say so.

---

## 5. Cal.com: the fit call

**OWNER STEP:** create a free Cal.com account with [PROGRAM EMAIL] and connect the program Google Calendar (so personal events block times).

| Setting | Value |
|---|---|
| Event name | Close & Keep fit call |
| Slug | `close-and-keep-fit-call` |
| Length | 30 minutes |
| Hidden from profile | On (only people who got E02 have the link) |
| Location | Google Meet or Cal Video (both free). Pick one and keep it. |
| Availability | Suggested: Mon to Fri 9:00 am to 6:00 pm PT, Sat 9:00 am to 12:00 pm PT. Owner sets the real hours. |
| Minimum notice | 12 hours |
| Buffer after | 10 minutes (log the call before the next) |
| Daily limit | 6 calls |
| Booking window | Next 14 days only |
| Confirmation | Automatic (no manual approval) |
| Description | "30 minutes. You talk about where you're stuck; if the program fits, I'll tell you which option and the price. If it doesn't, I'll say so. Recorded only if you agree at the start." |

**Booking questions:**

| Question | Type | Required | Maps to sheet |
|---|---|---|---|
| Your name | Name (default) | Yes | `first_name` (check) |
| Email you applied with | Email (default) | Yes | `email` (the match key) |
| Instagram handle | Short text | No | `instagram` (check) |
| Anything you want me to look at before the call? (a link, a DM, a site) | Long text | No | `notes` |

Prefill from E02: send the link as `[CAL.COM LINK]?name=[FIRST NAME]&email=[EMAIL]` so the email matches the sheet.

**Reminders (E05 24h, E06 1h):** use Cal.com Workflows if they're on the free plan: two email reminders to the attendee, 24 hours and 1 hour before, with the E05 and E06 text. If Workflows are a paid feature, send both by hand: E05 at the daily check the day before, E06 from a phone reminder set when the booking comes in. No SMS reminders (phone numbers aren't collected for texting and there's no texting consent).

**No-shows:** after 10 minutes, mark the booking as no-show in Cal.com (if the option is there), set `showed = no` and send E07.

---

## 6. Tally: the waitlist form

Second Tally form, `Close & Keep: waitlist`.

| Field | Type | Required | Sheet column (`waitlist` tab) |
|---|---|---|---|
| First name | Short text | Yes | `first_name` |
| Email | Email | Yes | `email` |
| Which option are you most interested in? | Single choice: Self-paced / Group / Done-with-you / Not sure | Yes | `interest` |
| Consent | Checkbox: "Email me once when the next cohort opens. I can unsubscribe any time." | Yes | `consent` |
| `source` | Hidden field | | `source` |

Respondent email: E14a. Integration: Google Sheets, `waitlist` tab. No booking or payment link on this form.

---

## 7. How the tools connect without automation (the daily check)

Run once a day at a fixed time (suggest 9:00 am PT). During launch Days 8 to 20, add a second, shorter check at 4:00 pm PT. About 20 to 30 minutes.

```text
1. Sheet: sort pipeline by submitted_at. For every new row:
     score it (application.md), set outcome and status,
     send E02 / E03 / E04 from Gmail templates, fill email_sent.
2. Inbox: answer every reply (maybe answers, reschedules, questions). Re-score maybes.
     Anyone who said "stop" → do_not_email = yes.
3. Cal.com bookings: copy each new booking's date into call_at, status = booked.
     Send E05 by hand for tomorrow's calls if Workflows aren't on.
4. Yesterday's calls: fill showed, tier_pitched, call_outcome, objection.
     No-shows without a rebook yet → E07 (once).
     "Thinking" calls from 48 hours ago → E09 (once).
5. Stripe, Payments: every new successful payment →
     match by email to the sheet row, fill paid_on, payments_made, founding,
     update the seats tab,
     invite the email to Skool, add private courses by tier,
     send E10, fill skool_invited, community_ends_on, refund_window_ends.
6. Stripe, failed payments → E11, note the grace end date (+7 days).
     Any grace that ended today and still failed → pause Skool access, send the one-line pause note.
7. Plans: any row where payments_made = final count and sub_cancel_set ≠ yes →
     cancel at end of period (section 4).
8. Seats: if founding_sold = 10 or founding_deadline has passed → deactivate both founding links today.
     If group_sold = 20 or dwy_sold = 5 → stop sending that tier's links, say so on the application thank-you page.
9. Skool: membership requests (approve only matched emails), reported posts, new posts in Review requests.
10. Daily metrics tab: fill today's row (launch-plan.md section 4).
```

When to add automation: when the daily check takes more than 45 minutes on most days, or past about 30 applications a week. Not before.

---

## 8. Refunds

1. Check the request against the terms (14 days, attendance and week 1 for Group/DWY, fewer than 3 weeks opened for Self-paced, build credit started for DWY).
2. Inside the terms: refund in Stripe (full payment, or every plan payment made so far) and cancel any plan subscription **immediately**. Remove from Skool. Reply: "Done. The refund is on its way; it usually shows up in 5 to 10 business days depending on your bank. Thanks for giving it a go." No exit survey, no persuasion.
3. Outside the terms: reply kindly with what the terms say, and offer what is possible (pause, switch tier). If in doubt, refund. A refund costs less than a dispute and a bad review.
4. Sheet: `status = refunded`, update the `seats` tab.

---

## OWNER STEP checklist (in order)

- [ ] Program email address created ([PROGRAM EMAIL])
- [ ] PO box or virtual mailbox for [MAILING ADDRESS] (CAN-SPAM)
- [ ] Program terms written and lawyer-reviewed, live at [TERMS URL]
- [ ] Google Sheet created and shared
- [ ] Tally account, application form, waitlist form, Sheets integration
- [ ] Cal.com account, calendar connected, event type, booking questions, reminders
- [ ] Stripe account verified, bank connected, public details incl. terms URL, descriptor, customer emails, customer portal
- [ ] Sales tax question answered with an accountant
- [ ] 4 products, 8 Payment Links created and tested in Stripe test mode first
- [ ] Optional: one live purchase of the cheapest link, then refunded, to see the real receipt (Stripe usually keeps its fee on a refunded payment, so this costs a few dollars; test mode is free and is enough for most checks)
- [ ] Skool plan chosen and group created (see `skool-build-sheet.md`)
