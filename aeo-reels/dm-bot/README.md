# wc-dm-bot

Our own comment-to-DM bot for **@thewebsiteclosers**, in place of ManyChat. Someone comments a keyword (WEB, SITE, CALL, PRICE, DM, CLIENT, OFFER, NICHE, CLOSE) on any post or reel. The bot sends them one DM with a button to that part of the playbook, then replies under their comment with one of 5 short lines (no links).

It uses Meta's official Instagram API. **Since Dec 22 2026 it defaults to Unified login** (graph.facebook.com, a business system-user token that never expires), because new Meta apps no longer get Instagram Login. Set `IG_GRAPH=https://graph.instagram.com/v27.0` only for an old Instagram-login app. No npm packages, Node 22, runs as two Vercel functions. What the docs say, with links and open questions: [NOTES.md](NOTES.md).

## Files

| File | What it does |
|---|---|
| `api/ig-webhook.js` | Meta calls this. Checks the signature, finds the keyword, sends the DM, then the public reply. |
| `api/ig-token-refresh.js` | Runs once a month (Vercel cron) to keep the login token alive. |
| `config.js` | Keywords, links, DM wording, the 5 public replies. Edit wording here. |
| `lib/ig.js` | Small Instagram client: retries server errors, never retries 4xx, never logs the token. |
| `lib/kv.js` | Optional Upstash / Vercel KV store, used only if its env vars are set. |
| `test/run.mjs` | Offline tests. Run `node test/run.mjs`. |

## How a comment is handled

1. Meta sends the comment to `/api/ig-webhook`. The bot checks the `X-Hub-Signature-256` header against the app secret. Bad signature means 401 and nothing happens.
2. It skips our own comments (that includes the bot's own public replies).
3. It looks for a keyword: any case, whole word, anywhere in the comment. "web!" counts, "website" doesn't. If a comment has two keywords, the one higher in the table wins (WEB, SITE, CALL, PRICE, DM, CLIENT, OFFER, NICHE, CLOSE).
4. It makes sure the same comment is never handled twice.
5. It sends the private reply: the DM text from DM-FLOW.md plus a button to the chapter. If Instagram refuses the button, it sends the same text with the link written out.
6. Only if the DM went out, it replies under the comment with one of the 5 lines, picked at random.
7. Every step writes one line to the Vercel logs: `dm_sent`, `public_reply`, `skip no_keyword`, `skip duplicate`, `skip own_comment`, `dm_fail` and so on.

## Env vars (set in Vercel)

| Name | What |
|---|---|
| `VERIFY_TOKEN` | Any long random string you make up. Type the same one into Meta's webhook form. |
| `IG_APP_SECRET` | Instagram app secret (App Dashboard, Instagram, API setup with Instagram login, under the app ID). |
| `IG_USER_ID` | The Instagram professional account ID of @thewebsiteclosers (the `user_id` field from `GET https://graph.instagram.com/v27.0/me?fields=user_id,username`). |
| `IG_ACCESS_TOKEN` | Unified login: the system-user token from Business Settings > System users (assets: the Instagram account; permissions: instagram_basic, instagram_manage_comments, instagram_manage_messages, instagram_content_publish). Never expires, so the monthly refresh job does nothing. |
| `CRON_SECRET` | Any long random string. Vercel sends it with the monthly cron so nobody else can trigger it. |
| `KV_REST_API_URL` and `KV_REST_API_TOKEN` | Optional. Added for you when you connect an Upstash Redis store in Vercel. Turns on lasting dedupe and automatic token refresh. |

## OWNER STEPS (in order)

**OWNER STEP 1. Make sure the Instagram account is ready.** @thewebsiteclosers must be a Professional account (Business or Creator) and **public**. Private accounts don't get comment notifications. In the Instagram app: Settings, Messages and story replies, Message controls, Connected tools: turn **Allow access to messages** on.

**OWNER STEP 2. Create a Meta developer account.** Go to developers.facebook.com, log in with Facebook, click Get Started and finish the sign-up.

**OWNER STEP 3. Create the app.** My Apps, Create App. Pick the use case **Manage messaging and content on Instagram** (in the older flow, pick app type **Business**). Name it something like "Website Closers DMs".

**OWNER STEP 4. Add the Instagram product.** In the app, open Instagram, **API setup with Instagram login**. Copy the Instagram app secret into `IG_APP_SECRET`.

**OWNER STEP 5. Ask for the permissions.** Under permissions, make sure these three are added: `instagram_business_basic`, `instagram_business_manage_comments`, `instagram_business_manage_messages`.

**OWNER STEP 6. Add @thewebsiteclosers and generate a token.** In **Generate access tokens**, click Add account, log in as @thewebsiteclosers, allow everything, then click Generate token. Copy the token into `IG_ACCESS_TOKEN`. Get the account ID for `IG_USER_ID` (see the env table). Treat the token like a password: don't paste it in chats or screenshots.

**OWNER STEP 7. Deploy to Vercel and set env vars.** Import this folder as a Vercel project (no framework, no build command). In Settings, Environment Variables, add every env var above for Production. Then redeploy so they take effect. Optional but recommended: Storage, connect an **Upstash Redis** store to the project, which adds the two KV vars.

**OWNER STEP 8. Set the webhook.** Back in API setup with Instagram login, **Configure webhooks**: Callback URL `https://<your-deploy>.vercel.app/api/ig-webhook`, Verify token = your `VERIFY_TOKEN`. Click Verify and save. It has to say verified.

**OWNER STEP 9. Subscribe to fields.** In the same section, subscribe to **comments** and **messages**, and turn on webhook subscription for the @thewebsiteclosers account. (`messages` is only logged as `dm_in`, so you can see who replied. A person answers those, not the bot.)

**OWNER STEP 10. Publish the app.** Meta says webhooks only work once the app is **published (Live)**. Publishing needs a privacy policy URL in App settings, Basic. For your own account you should not need App Review. If no comment webhooks arrive after publishing, read the "Conflict to flag" part of NOTES.md section 4.

**OWNER STEP 11. Test from a second account (below), then turn ManyChat off.** Don't run both at once, or people get two DMs.

## How to test from a second account

1. Use a second Instagram account that is **not** @thewebsiteclosers (the bot ignores the account's own comments on purpose). Follow @thewebsiteclosers with it so the DM lands in the main inbox and not in Requests.
2. Pick one post or reel. Comment each keyword as its own comment: `WEB`, `site`, `Call!`, `price pls`, `DM`, `client`, `offer`, `niche`, `close`.
3. Also comment `website` and `love this`. These should get no reply.
4. For each keyword comment, check: one DM arrived, the button opens the right chapter, and one public reply showed up under it with no link.
5. In Vercel, open the project, Logs, filter by `ig-webhook`. You should see one `dm_sent` and one `public_reply` per keyword comment, and `skip no_keyword` for the other two.
6. If you see `dm_button_refused`, Instagram didn't accept the button in a private reply, and the bot sent the plain text with the link instead. Tell me and I'll switch it to text only.
7. Reply to one of the DMs from the test account. You should see a `dm_in` line, and no bot answer.

## Keeping the token alive (honest version)

The token lasts **60 days**. It can be refreshed once it is at least 24 hours old and before it expires.

Running code **can't rewrite a Vercel env var**. Updating `IG_ACCESS_TOKEN` takes the dashboard (or the Vercel API) plus a redeploy. So:

- **With KV connected (recommended):** the monthly cron (`/api/ig-token-refresh`, 9:00 UTC on the 1st) refreshes the token and saves the new one in KV. The webhook reads the KV token first and falls back to the env var. Nothing else to do.
- **Without KV:** the cron only logs a reminder and doesn't refresh, because a refreshed token would have nowhere to go. Put a calendar reminder for every 50 days, run this in a terminal:
  ```
  curl "https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=<CURRENT_TOKEN>"
  ```
  Paste the new `access_token` into `IG_ACCESS_TOKEN` in Vercel and redeploy. Or just generate a fresh token in the dashboard (OWNER STEP 6).
- If the token does expire, DMs stop and the logs show `dm_fail ... status=401` or `400` with code 190. Generate a new token (OWNER STEP 6).

## Duplicates

Meta can send the same comment more than once, and retries for up to 36 hours. The bot remembers comment IDs it has handled:
- **With KV:** remembered for 7 days across all servers, so no duplicates.
- **Without KV:** remembered only in memory on the running server. After a cold start, or on a second server instance, a repeat delivery can be handled again. Instagram should refuse the second DM (one per comment, not tested), but the bot could post a second public reply. Connect KV to close this.

## What ManyChat did that this doesn't

- **Contact list / CRM.** ManyChat kept a profile per person, tags, custom fields and a history. Here there's only the log lines.
- **The step 3 replies and the 23-hour follow-up** from DM-FLOW.md (the "Nice, then start with..." answers and "Did the {ASSET} come through okay?"). Not built. A person answers DM replies.
- **Follow-gate** ("follow us first to get the link"). Not built.
- **Click tracking** on the button. Not built. Add UTM tags to the links in `config.js` and read them in your site analytics if you want this.
- **Per-post rules, an on/off switch, a visual editor and stats.** Here it's one table for all posts and reels, edited in `config.js`, with a redeploy to change it.
- **Live inbox and team assignment.** Use the Instagram app inbox.
- **Rate-limit queueing.** Meta allows 750 private replies an hour per account. The bot doesn't queue past that; failures show as `dm_fail`.
- **Story replies, mentions and Live comments.** Only feed and reel comments are handled.

## Placeholder to replace

`COURSE_URL` in `config.js` is `https://closeandkeep.example/`, a placeholder for the CLOSE keyword. The course name and one-line description next to it are placeholders too. Replace all three before going live, or remove the CLOSE row.
