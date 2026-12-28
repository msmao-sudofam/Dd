# Launch check

For whoever switches the bot on, once `IG_APP_SECRET` and `IG_ACCESS_TOKEN` are in Vercel. Do the steps in order and stop at the first one that fails. **Mo** marks the steps only the account owner can do.

Never print, paste or log a key. None of the commands here show one.

## Do we need App Review?

**Meta's public docs don't settle it.** They contradict each other, so step 7 is the real answer.

| Says Standard Access is enough (no review) | Says Advanced Access is needed (App Review and Business Verification) |
|---|---|
| "If your app only serves your Instagram professional account or an account you manage, Standard Access is all your app needs." [Overview](https://developers.facebook.com/documentation/instagram-platform/overview) | "Advanced Access is required for `comments` and `live_comments` notifications." [Webhooks setup](https://developers.facebook.com/documentation/instagram-platform/webhooks/setup) |
| "My app is only for a business I own or manage": Standard Access, review "Not required". [App Review](https://developers.facebook.com/documentation/instagram-platform/app-review) | "Standard Access apps can only access data for people who have a role on the app." [Private replies, messaging docs](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/features/private-replies) |

The account's own role on the app is not the issue. The open question is whether the **commenter** needs a role too. If so, the bot works for testers and for nobody else. So a test from a tester's account proves nothing about real followers.

## Steps

**1. Deploy the new code.** The live bot runs from a separate deploy folder. Copy `api/`, `lib/`, `config.js` and `vercel.json` from this folder into it, then redeploy to production. The redeploy also makes the two new keys active.

**2. Check that the address is protected.** Run in Git Bash:

```
curl -s -o /dev/null -w "%{http_code}\n" https://websiteclosers-dm-bot.vercel.app/api/ig-webhook
curl -s -o /dev/null -w "%{http_code}\n" -X POST -d "{}" https://websiteclosers-dm-bot.vercel.app/api/ig-webhook
```

Expect `403`, then `401`.

**3. Mo: save the webhook.** In the Meta app, Configure webhooks, click **Verify and save**. The log shows `verify ok`. Turn on `comments` and `messages`. Then click **Test** next to `comments`. The log should show `skip no_keyword` (or another normal line). `signature bad` means the wrong secret is in Vercel.

**4. Mo: connect the account.** Open PowerShell in your own window, not through Claude. Paste this, then paste the token when asked. It shows as stars.

```powershell
$s = Read-Host "Token" -AsSecureString
$h = @{ Authorization = "Bearer " + [Net.NetworkCredential]::new("", $s).Password }
(Invoke-RestMethod -Headers $h "https://graph.facebook.com/v27.0/me/assigned_instagram_accounts?fields=id,username").data
```

It lists thewebsiteclosers and its ID. That also proves the token works. Put the ID in the first line below and run:

```powershell
$id = "PASTE_THE_ID"
Invoke-RestMethod -Method Post -Headers $h "https://graph.facebook.com/v27.0/$id/subscribed_apps?subscribed_fields=comments,messages"
```

Expect `success : True`. Then close the window.

**5. Mo: publish the app.** It needs a privacy policy URL. If Meta asks for advanced access to `public_profile` first, follow that prompt.

**6. Control test, from an account WITH a role on the app** (a tester, not @thewebsiteclosers, whose own comments are ignored). Comment `WEB` on a reel. Expect one DM, one public reply and these log lines: `dm_sent`, `public_reply`.

**7. The deciding test, from an account with NO role on the app.** Use a friend's account that is not a tester, not an admin and not in the business portfolio. Comment `WEB`.

| What happens | Meaning | Do this |
|---|---|---|
| DM arrives, log says `dm_sent` | Standard Access is enough. No App Review. | Go on to step 8. |
| Step 6 worked, but no log line at all here | Meta holds back strangers' comments. | Mo requests Advanced Access for `instagram_manage_comments`, and most likely `instagram_manage_messages` too. |
| `dm_fail` with a permission message (code 10 or 200) | The comment arrives but the DM is blocked. | Mo requests Advanced Access for `instagram_manage_messages`. |

**8. Finish the test** from the same no-role account:

- Comment `site`, `Call!` and `price pls`, each as its own comment. Each gets one DM with the right link and one public reply.
- Comment `website` and `love this`. Nothing should happen.
- Reply `WEB` inside another person's comment thread. A DM should arrive.
- Answer one of the DMs. The log shows `dm_in` and the bot stays silent.
- Look at the comments again an hour later. Each still has one public reply.

## Reading the logs

Vercel, the bot's project, Logs. Look soon after each test, since old logs are not kept for long.

| Log line | Meaning |
|---|---|
| `verify ok` / `verify fail` | Meta's webhook check passed / the verify token doesn't match. |
| `signature bad` | The request didn't match `IG_APP_SECRET`. Nothing was sent. |
| `skip own_comment` | Our own comment or reply. Normal. |
| `skip no_keyword` | No keyword in the comment. Normal. |
| `skip duplicate` | Meta sent it again and this server remembered it. Normal. |
| `dm_sent` | The DM went out. |
| `dm_button_refused` | Instagram refused the button. The bot then tries plain text with the link. Fine if `dm_sent` follows. |
| `dm_fail` | No DM and no public reply. The `ig_error` line above it has Meta's reason. |
| `public_reply` / `public_reply_fail` | The public line went up / failed. The DM went out either way. |
| `skip already_replied` | The DM call went through, but our public line was already there. No second one was posted. |
| `public_reply_skipped` | The DM went out, but the bot couldn't read the replies, so it posted nothing. |
| `dm_in` | Someone answered a DM. A person should reply. |
| `ig_error ... code= msg=` | Meta's own error text. |
| `handler crash` / `comment crash` / `payload not_json` | Something unexpected. Send the line to Claude. |

## If something fails

| Problem | Likely cause and fix |
|---|---|
| `verify fail` | The token in Meta's form differs from `VERIFY_TOKEN` in Vercel, or the bot wasn't redeployed after setting it. |
| `signature bad` | Vercel has the Instagram app secret. Use App settings, Basic, App secret, then redeploy. |
| Test button works, real comments give no log line | App not published, step 4 not done, `comments` not turned on, or the account is private. |
| `dm_fail ... missing IG_ACCESS_TOKEN or IG_USER_ID` | The token isn't in Vercel for Production, or there was no redeploy. |
| `code=190` | The token is dead. Generate a new one and redeploy. |
| `code=200` about disabled access to messages | Turn on **Allow access to messages** in the Instagram app. |
| `code=10` naming `instagram_manage_messages` | The configuration lacks that permission. Add it, then reconnect the account and make a new token. |
| `code=100` "comment is invalid for a private reply" | Not a comment the bot can answer: deleted, older than 7 days or, probably, already answered. |
| `dm_sent`, but the person sees nothing | Look in their message requests. DMs from accounts they don't follow go there. |
| `public_reply_skipped` every time | Check that the configuration has `instagram_manage_comments`. |

**To switch the bot off fast:** turn off the `comments` field in Configure webhooks.

## Going back to comment keywords

- The seven reels from Dec 28 to Jan 3 say "link in my bio". They don't need the bot. Leave them alone.
- Use "comment WEB" in a reel only after step 7 passes with a no-role account. If App Review is needed, stay on "link in my bio" until it is approved.
- Start with one reel and one keyword. Watch the logs for the first hour, then switch the rest.
- Keep the bio link as a backup in the caption.
- Once live, the bot also answers everyday comments that contain a keyword, such as "nice site" or "call me", on every reel. `WEB` is the safest word. `SITE`, `CALL`, `PRICE`, `CLIENT` and `CLOSE` turn up in normal talk.
