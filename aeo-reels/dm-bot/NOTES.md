# What Meta's docs say (checked 2026-12-28)

**We use Unified login.** Sections 1 to 7 were written on 2026-12-19 for the older Instagram Login. Where they differ from this section, this section wins.

| Topic | Unified login | Source |
|---|---|---|
| Host and token | `graph.facebook.com/v27.0`, system-user token | [Get started](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/get-started) |
| Comment payload | `entry[].changes[].value` with `comment_id`, `text`, `from`, `media`, and `parent_id` when it is a reply in a thread | [Examples](https://developers.facebook.com/documentation/instagram-platform/webhooks/examples) |
| Permissions | `instagram_basic`, `instagram_manage_comments`, `instagram_manage_messages` | [Fields](https://developers.facebook.com/documentation/instagram-platform/webhooks/fields), [Private replies](https://developers.facebook.com/documentation/instagram-platform/private-replies) |
| Signature | SHA256 with the **Meta** app secret (App settings, Basic) | [Webhooks setup](https://developers.facebook.com/documentation/instagram-platform/webhooks/setup) |
| Subscribe the account | `POST /<IG_ID>/subscribed_apps?subscribed_fields=comments,messages` | same page |
| Find the account ID | `GET /me/assigned_instagram_accounts?fields=id,username` (`/me` is the system user) | Get started |
| Read replies (duplicate check) | `GET /<comment_id>/replies`, `text` is a default field. A reply to a reply lands on the top comment. | [Replies](https://developers.facebook.com/documentation/instagram-platform/instagram-graph-api/reference/ig-comment/replies) |
| App Review | The docs contradict each other. Quotes and the live test: [LAUNCH-CHECK.md](LAUNCH-CHECK.md) | |

**NOT CONFIRMED**, only a live test shows it: the button template in a private reply (only plain text is documented), whether `from.id` on our own comments equals our account ID, and which error a second private reply to the same comment gives. The closest listed one is code 100, subcode 2534025, "The comment is invalid for a private reply" ([error codes](https://developers.facebook.com/documentation/business-messaging/messenger-platform/error-codes)).

**Automation disclosure:** Meta says automated chats must say they are automated where the law requires it, and names California users. Our DM has no such line. Mo decides.

Setup: Instagram API with Instagram Login (Meta also calls it "Business Login for Instagram"). Host is `graph.instagram.com`, token is an Instagram User access token. Meta moved its docs from `/docs/...` to `/documentation/...`; the old URLs 404.

Anything marked **NOT CONFIRMED** is something the docs don't say. Test it before relying on it.

## 1. Webhooks

Sources: [Set up webhooks](https://developers.facebook.com/documentation/instagram-platform/webhooks/setup), [Fields and permissions](https://developers.facebook.com/documentation/instagram-platform/webhooks/fields), [Payload examples](https://developers.facebook.com/documentation/instagram-platform/webhooks/examples), [Webhooks overview](https://developers.facebook.com/documentation/instagram-platform/webhooks)

Verification (GET to your callback URL):
- `hub.mode` is always `subscribe`.
- `hub.verify_token` is the string you typed into the Verify Token field in the App Dashboard.
- `hub.challenge` is a number. Check the token matches, then send the challenge back (we send it as plain text with 200).

Signature (POST):
- Header `X-Hub-Signature-256: sha256=<hex>`.
- HMAC SHA256 of the payload with the **App Secret**, compared with the part after `sha256=`. We sign the raw request bytes, which is the standard approach. The docs say "the payload" and don't spell out raw vs parsed: **NOT CONFIRMED in words**, but raw is the only version that can match byte for byte.
- Docs: "You don't have to validate the payload, but you should."

Delivery rules:
- Answer every notification with 200. If not, Meta "will retry immediately, then try a few more times with decreasing frequency over the next 36 hours." After 36 hours they drop it.
- Duplicates happen and "Your server should handle deduplication."
- Up to 1000 updates per batch. No timeout number is given; the docs say send success "before it starts slow work."
- Webhooks keep no history. If a delivery is lost, it's gone.

`comments` payload (Instagram Login), per the examples page:
```json
{
  "object": "instagram",
  "entry": [{
    "id": "<OUR_IG_ACCOUNT_ID>",
    "time": 1700000000,
    "changes": [{
      "field": "comments",
      "value": {
        "id": "<COMMENT_ID>",
        "text": "WEB please",
        "from": { "id": "<COMMENTER_IGSID>", "username": "someone" },
        "media": { "id": "<MEDIA_ID>", "media_product_type": "REELS" }
      }
    }]
  }]
}
```
- `parent_id` (set when the comment is a reply to another comment) appears only in the Facebook Login example, not the Instagram Login one. **NOT CONFIRMED** for our setup. The code doesn't need it.
- The examples page layout made it slightly unclear whether Instagram Login wraps `field`/`value` in a `changes` array. The code accepts both shapes.
- Whether comments **we post ourselves** (our public replies) fire a `comments` webhook: **NOT CONFIRMED** by the docs. In practice they do, so the code ignores any comment whose `from.id` is our account.

Permissions per field (Instagram Login): `comments` needs `instagram_business_basic` + `instagram_business_manage_comments`. `messages` needs `instagram_business_basic` + `instagram_business_manage_messages`.

Turning it on for the account: `POST https://graph.instagram.com/v27.0/me/subscribed_apps?subscribed_fields=comments,messages` with the Instagram User token. Answer is `{"success": true}`. (The dashboard toggles do the same thing.)

Account rules: "The account that owns the media must be public. Private accounts do not receive comment or mention notifications."

## 2. Private Replies (the DM)

Sources: [Send a Private Reply](https://developers.facebook.com/documentation/instagram-platform/private-replies), [Private Replies (messaging docs)](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/features/private-replies)

- `POST https://graph.instagram.com/v27.0/<IG_USER_ID>/messages`, header `Authorization: Bearer <token>`.
- Body: `{"recipient": {"comment_id": "<COMMENT_ID>"}, "message": {"text": "..."}}`.
- Answer: `{"recipient_id": "...", "message_id": "..."}`.
- Must be sent **within 7 days** of the comment. For Live comments, only during the broadcast.
- **One message per comment**: "Only one message can be sent to the commenter."
- Follow-ups only after they reply, and within 24 hours of that reply.
- It lands in their Inbox if they follow us, otherwise in Message Requests.
- Docs: "The private reply message includes a link to the commented post."
- Permissions listed for Instagram Login: `instagram_business_basic`, `instagram_business_manage_comments`. Sending any message also needs `instagram_business_manage_messages` ([Messaging API](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/messaging-api)). Ask for all three.

**Button template, generic template or quick replies inside a private reply: NOT CONFIRMED.** The private replies pages only show a plain `text` example. The [button template](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/messaging-api/button-template) and [quick replies](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/messaging-api/quick-replies) pages only show `recipient.id` and never mention `comment_id`. ManyChat does send a button in the first DM, which suggests it works, but Meta doesn't say so. What the code does: sends a button template first, and if Meta rejects it with a 4xx, sends the same message as plain text with the link written out. Nothing was delivered by the failed try, so the one-message rule still holds.

Button template limits: 1 to 3 buttons, text up to 640 characters. Button title length is not given for Instagram (Messenger's is 20), so our titles are 20 characters or less. Quick replies: up to 13, titles cut at 20 characters.

## 3. Public reply under the comment

Sources: [Comment moderation](https://developers.facebook.com/documentation/instagram-platform/comment-moderation), [IG Comment Replies reference](https://developers.facebook.com/documentation/instagram-platform/instagram-graph-api/reference/ig-comment/replies)

- `POST https://graph.instagram.com/v27.0/<COMMENT_ID>/replies` with `message`. Answer: `{"id": "<new comment id>"}`.
- Instagram Login permissions: `instagram_business_basic` + `instagram_business_manage_comments`.
- Replies only go on top-level comments. A reply to a reply lands on the top-level comment. Hidden comments and Live comments can't be replied to.
- The reference page still shows the old Facebook Login permission list. The comment moderation page is the one that lists the Instagram Login permissions.

## 4. Permissions and App Review

Sources: [App Review](https://developers.facebook.com/documentation/instagram-platform/app-review), [Instagram use case setup](https://developers.facebook.com/documentation/development/create-an-app/instagram-use-case), [Platform overview](https://developers.facebook.com/documentation/instagram-platform/overview)

Permissions to request: `instagram_business_basic`, `instagram_business_manage_comments`, `instagram_business_manage_messages`.

App Review:
- The App Review page says an app "only for a business I own or manage" on Instagram Login with **Standard Access** does **not** need App Review.
- The Messaging API page says Standard Access works for accounts "you own, manage, or have added to your app in the App Dashboard."
- The use case page says App Review "is only required if you are creating solutions for clients."

**Conflict to flag:** the webhook setup page says the `comments` field needs **Advanced Access** (which needs App Review and Business Verification). The other three pages say an own-account app on Standard Access doesn't need review. The use case page also says "Some functionality, such as webhooks, require your app to be published." So: the app must be **published (Live)**, and it is **NOT CONFIRMED** whether comment webhooks arrive on Standard Access. If no comment webhooks arrive after publishing, the fallback is to request Advanced Access for `instagram_business_manage_comments` (App Review plus Business Verification).

## 5. Tokens

Sources: [Refresh access token](https://developers.facebook.com/documentation/instagram-platform/reference/refresh_access_token), [Platform overview](https://developers.facebook.com/documentation/instagram-platform/overview)

- Short-lived token: 1 hour. Long-lived token: **60 days**.
- Refresh: `GET https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=<long-lived token>`.
- Answer: `{"access_token": "...", "token_type": "bearer", "expires_in": <seconds>}`.
- The token must be at least 24 hours old and not expired. "Refreshed tokens are valid for 60 days from the date at which they are refreshed."
- Whether the old token still works after a refresh, and whether the new string differs from the old one: **NOT CONFIRMED**. The code assumes a new string, so it only refreshes when it has somewhere to save it (the KV store).
- What happens once the token has expired: not stated. Assume you have to log in again and generate a new token in the dashboard.

## 6. Rate limits

Source: [Platform overview](https://developers.facebook.com/documentation/instagram-platform/overview)

- Private replies on posts and reels: **750 calls per hour** per account. On Live comments: 100 per second.
- Send API: 100 per second for text and links, 10 per second for audio and video.
- Conversations API: 2 per second.
- Everything else: 4800 x number of impressions per 24 hours (per app and account pair).
- The public reply endpoint has no separate number given. The docs recommend webhooks to avoid hitting limits.

750 an hour is far above what one account's comments will hit, so the code doesn't queue. If a reel goes viral and errors show up, they'll appear in the logs as `dm_fail`.

## 7. The 24-hour window and Human Agent

Sources: [Messaging API](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/messaging-api), [Platform overview](https://developers.facebook.com/documentation/instagram-platform/overview)

- We can only message someone after they message us first (a comment's private reply is the one exception, and it's limited to one message).
- When they reply to our DM, a **24-hour window** opens and we can send normal messages in it.
- The `human_agent` tag lets a **person** answer up to **7 days** after the user's last message. It's meant for support that can't be finished in 24 hours. Meta's App Review page lists Human Agent as a feature that needs review for apps serving other people's accounts. For our own account it should be covered by Standard Access, but **NOT CONFIRMED**.
- Messages typed by hand in the Instagram app are not limited by any of this. This bot sends only the first DM, so the window only matters if bot follow-ups get added later.
