# wc-dm-bot

Our own comment-to-DM bot for **@thewebsiteclosers**, in place of ManyChat. Someone comments a keyword (WEB, SITE, CALL, PRICE, DM, CLIENT, OFFER, NICHE, CLOSE) on any post or reel. The bot sends them one DM with a button to that part of the playbook, then replies under their comment with one of 5 short lines (no links).

**Status, Dec 28 2026: not live.** Two keys are missing, see the owner steps. Launch order and tests: [LAUNCH-CHECK.md](LAUNCH-CHECK.md).

It uses Meta's official Instagram API with **Unified login** (graph.facebook.com and a system-user token). No npm packages, Node 22, runs as two Vercel functions. What the docs say, with links and open questions: [NOTES.md](NOTES.md).

## Files

| File | What it does |
|---|---|
| `api/ig-webhook.js` | Meta calls this. Checks the signature, finds the keyword, sends the DM, then the public reply. |
| `api/ig-token-refresh.js` | Monthly cron for old Instagram-login apps. Does nothing for our Unified login token. |
| `config.js` | Keywords, links, DM wording, the 5 public replies. Edit wording here. |
| `lib/ig.js` | Small Instagram client: 8-second timeout, retries server errors (except the public reply, which gets one try), never retries 4xx, never logs the token. |
| `lib/kv.js` | Optional Upstash / Vercel KV store, used only if its env vars are set. |
| `test/run.mjs` | Offline tests. Run `node test/run.mjs`. |

## How a comment is handled

1. Meta sends the comment to `/api/ig-webhook`. The bot checks the `X-Hub-Signature-256` header against the app secret. Bad signature means 401 and nothing happens.
2. It skips our own comments (that includes the bot's own public replies).
3. It looks for a keyword: any case, whole word, anywhere in the comment. "web!" counts, "website" doesn't. If a comment has two keywords, the one higher in the table wins (WEB, SITE, CALL, PRICE, DM, CLIENT, OFFER, NICHE, CLOSE).
4. It skips a comment it remembers handling (see Duplicates).
5. It sends the private reply: the DM text from DM-FLOW.md plus a button to the chapter. If Instagram refuses the button, it sends the same text with the link written out.
6. Only if the DM went out, it reads the replies already under the comment. If one of our 5 lines is there, it stops. If not, it posts one, picked at random. If the replies can't be read, it posts nothing. The DM has already gone out either way.
7. Every step writes one line to the Vercel logs: `dm_sent`, `public_reply`, `skip no_keyword`, `skip own_comment`, `dm_fail` and so on. All of them are explained in [LAUNCH-CHECK.md](LAUNCH-CHECK.md).

## Env vars (set in Vercel)

| Name | Status | What |
|---|---|---|
| `VERIFY_TOKEN` | Set | A long random string. The same one goes into Meta's webhook form. |
| `IG_APP_SECRET` | **Missing** | The **Meta** app secret: App settings, Basic, App secret. Not the Instagram app secret. |
| `IG_ACCESS_TOKEN` | **Missing** | The token from "Generate access tokens" in the Unified login setup. |
| `IG_USER_ID` | Not set, optional | The Instagram account ID. Without it the bot uses the ID Meta sends with each comment. |
| `CRON_SECRET` | Not needed | Only for old Instagram-login apps. |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | Not needed | Only if you ever connect an Upstash Redis store. |

## OWNER STEPS

Treat the app secret and the token like passwords. They go from Meta straight into Vercel. Never paste them in a chat, a document or a screenshot.

**Already done**

- The Meta app "Website Closers Replies" exists.
- The bot is deployed at `https://websiteclosers-dm-bot.vercel.app`.
- `VERIFY_TOKEN` is set in Vercel.
- @thewebsiteclosers accepted the tester invite.
- The callback URL was typed into Meta's form, but **not saved**. Step 20 saves it.

**A. Check the Instagram account (phone)**

1. Open Instagram as @thewebsiteclosers.
2. Check that the account is public. Private accounts get no comment notifications.
3. Check that it is a Business or Creator account.
4. Go to Settings, Messages and story replies, Message controls, Connected tools.
5. Turn on **Allow access to messages**.

**B. Copy the app secret into Vercel**

6. Go to developers.facebook.com and open the app "Website Closers Replies".
7. Open App settings, then Basic.
8. Click Show next to **App secret** and copy it.
9. In Vercel, open the bot's project, then Settings, Environment Variables.
10. Add `IG_APP_SECRET` for Production, paste the secret as the value and save.

**C. Meta screen 1: Configure your app**

11. Back in the Meta app, open Use cases, then **Manage messaging & content on Instagram**, then Customize, then **API setup with Unified login**.
12. Under "Configure your app", check that a configuration is selected. If not, click Create new configuration, then Use this configuration.
13. Check that it includes `instagram_basic`, `instagram_manage_comments` and `instagram_manage_messages`.

**D. Meta screen 2: Generate access tokens**

14. Click Add account and pick @thewebsiteclosers.
15. Click Generate token.
16. In the preview, check the expiry. It should say the token never expires. If it says 60 days, stop and tell Claude (you can say that part in chat, just not the token).
17. Copy the token. Meta shows it only once, so save it in your password manager.
18. In Vercel, add `IG_ACCESS_TOKEN` for Production, paste the token as the value and save.
19. Tell Claude "both keys are in". Claude redeploys the bot so it can see them. Wait for the OK.

**E. Meta screen 3: Configure webhooks**

20. Callback URL: `https://websiteclosers-dm-bot.vercel.app/api/ig-webhook`. Verify token: the `VERIFY_TOKEN` value from Vercel. Click **Verify and save**.
21. Turn on the field `comments`.
22. Turn on the field `messages`.
23. Connect the account itself to the webhook. This is step 4 in [LAUNCH-CHECK.md](LAUNCH-CHECK.md).

**F. Publish**

24. In App settings, Basic, check that there is a privacy policy URL.
25. Publish the app. Meta only sends real comments to a published app.

**G. Meta screen 4: App Review**

26. Skip it for now. Meta's pages disagree on whether we need it. The stranger test in [LAUNCH-CHECK.md](LAUNCH-CHECK.md) settles it.

**H. Test**

27. Turn off any ManyChat automation on this account first, or people get two DMs.
28. Run the tests in [LAUNCH-CHECK.md](LAUNCH-CHECK.md) with Claude.

Once it is live, the bot answers keyword comments on **every** post and reel, old or new, even ones that only say "link in my bio".

## Keeping the token alive

Meta's docs say a Unified login token never expires by default, but that it depends on the app's configuration. That is why step 16 checks it. It can also stop working if the app is removed from the account or the account moves to another business portfolio.

If it stops, DMs stop and the logs show `code=190`. Generate a new token (steps 14 to 18) and redeploy.

## Duplicates

Meta can send the same comment more than once, for up to 36 hours. Three things stop a double answer, with nothing to pay for:

- The running server remembers the comments it handled.
- Meta allows one private reply per comment.
- Before the public reply, the bot looks for one of its own 5 lines under that comment.

Known limits:

- If Meta sends the same comment twice at the same second to two servers, both could still reply in public. Connecting a KV store would close that.
- A comment thread gets one public line from the bot. A second person who writes a keyword inside the same thread still gets the DM, but no public reply.
- If you change the wording in `PUBLIC_REPLIES`, the bot no longer recognizes the old lines.
- Comments that arrive in one batch are handled one after the other within 30 seconds. A very large batch could be cut short.

## What ManyChat did that this doesn't

- **Contact list / CRM.** ManyChat kept a profile per person, tags, custom fields and a history. Here there's only the log lines.
- **The step 3 replies and the 23-hour follow-up** from DM-FLOW.md (the "Nice, then start with..." answers and "Did the {ASSET} come through okay?"). Not built. A person answers DM replies.
- **Follow-gate** ("follow us first to get the link"). Not built.
- **Click tracking** on the button. Not built. Add UTM tags to the links in `config.js` and read them in your site analytics if you want this.
- **Per-post rules, an on/off switch, a visual editor and stats.** Here it's one table for all posts and reels, edited in `config.js`, with a redeploy to change it.
- **Live inbox and team assignment.** Use the Instagram app inbox.
- **Rate-limit queueing.** Meta allows 750 private replies an hour per account. The bot doesn't queue past that; failures show as `dm_fail`.
- **Story replies, mentions and Live comments.** Only feed and reel comments are handled.
