# Close & Keep: course site

Sales page, Stripe success page and a members-only course area for the self-paced tier.
Plain HTML, CSS and JS, one Vercel Function, Vercel Routing Middleware. No npm packages.

**Status: not live.** Nothing is deployed. Checkout links are placeholders. Terms and privacy are drafts for lawyer review.

## Files

| File | What it does |
|---|---|
| `index.html` | Sales page. Price, curriculum (all 30 lessons), what's included, refund, FAQ, earnings disclaimer. Shows a "members only" note when sent here with `?locked=1`. |
| `config.js` | The only place the Stripe links go: `STRIPE_LINK_FULL` and `STRIPE_LINK_PLAN`. Fills every `data-buy` button. Hides the yellow "Preview" banner once both links are real. |
| `terms.html` | Member Terms, rendered from `program/templates/program-terms.md`, with the TEMPLATE / lawyer banner on top. |
| `privacy.html` | Short privacy page. Marked DRAFT for lawyer review. |
| `welcome.html` | Stripe success page. Reads `?session_id=`, sends the browser to `/api/access`, shows a plain error if that fails, and explains how to get access back (DM with the receipt email). |
| `api/access.js` | Vercel Function (Node). Checks the Checkout Session with Stripe, sets the signed `ck_access` cookie, redirects to `/learn/`. |
| `lib/token.js` | Signs and checks the access token (HMAC-SHA256, Web Crypto). Shared by the function, the middleware and the test. |
| `middleware.js` | Vercel Routing Middleware on `/learn` and `/learn/*`. No valid, unexpired cookie: redirect to `/?locked=1`. |
| `learn/index.html` | Course home: weeks 0 to 8, each lesson with length and a done tick box, progress bar, worksheet links per week. |
| `learn/lesson.html` + `learn/lesson.js` | One lesson: `lesson.html?id=L01`. Video player, notes, "Do this now", done tick box, week's worksheets, previous / next. |
| `learn/progress.js` | Saves done ticks in the browser (localStorage). Nothing is sent to a server. |
| `learn/lessons.json` | All lesson data: `weeks`, `lessons` (id, week, title, minutes, video, summary, doNow) and `files` (worksheet name and path). |
| `assets/site.css`, `assets/favicon.svg` | Shared look, same family as the free playbook. |
| `test/check.mjs` | Self-check for the token: signs, verifies, rejects tampered, expired and wrong-secret tokens. Run `node test/check.mjs`. |
| `package.json` | Only sets `"type": "module"` and Node 22. No dependencies. |

The lesson titles on `index.html` and `learn/index.html` are typed out as plain HTML so they work without JavaScript. If you rename a lesson, change it in `lessons.json` and in both pages.

## How the gate works

1. The buyer pays on a Stripe Payment Link. Stripe sends them to `/welcome.html?session_id=cs_...`.
2. `welcome.html` forwards to `/api/access`, which asks Stripe for that session. If it's paid, it sets an HttpOnly, Secure, SameSite=Lax cookie `ck_access` holding the email and an expiry 400 days out, signed with `ACCESS_SECRET`, then redirects to `/learn/`.
3. `middleware.js` checks that signature and expiry on every `/learn` request (pages, `lessons.json`, `files/`). Bad or missing cookie goes to `/?locked=1`.

Known limits:
- A refund or a cancelled plan doesn't remove access. The cookie lasts until it expires. To cut everyone off, change `ACCESS_SECRET` (all members then need a new link).
- Anyone holding a buyer's welcome link can unlock the course in their own browser. The session id is long and random, but it's in the buyer's browser history.
- Videos hosted elsewhere are not behind the gate. Use a host that limits playback to your domain.

## Environment variables (set in Vercel, never in code)

| Name | What |
|---|---|
| `STRIPE_SECRET_KEY` | Stripe secret key. Use a **restricted key** with only "Checkout Sessions: Read". Test key (`rk_test_...` / `sk_test_...`) while testing. |
| `ACCESS_SECRET` | Random string, at least 32 characters. Make one with `node -e "console.log(crypto.randomBytes(32).toString('hex'))"`. Changing it logs every member out. |

## OWNER STEPS

Do these yourself. They need your logins, identity or signature.

1. **Lawyer review first.** Have a lawyer read `terms.html`, `privacy.html` and the earnings disclaimer in the `index.html` footer. Fill every `[BRACKET]` (legal entity, address, email, state, dates). Remove the TEMPLATE and DRAFT banners only after that. No payment link goes out before this.
2. **Create two Stripe Payment Links** for the Self-paced course:
   - Full: $497 one-time.
   - Plan: $259 a month, set to stop after 2 payments (see `ops/payments-setup.md`).
   - On both: After payment, "Don't show confirmation page", redirect to `https://<your-domain>/welcome.html?session_id={CHECKOUT_SESSION_ID}` (type it exactly, Stripe fills in the curly part).
   - On both: turn on "Require customers to accept your terms of service" and set your terms URL to `https://<your-domain>/terms.html` in Stripe's public details. This is the checkout tick box from the earnings disclaimer.
   - Collect the customer's email (Stripe does by default).
3. **Paste the links** into `config.js` (`STRIPE_LINK_FULL`, `STRIPE_LINK_PLAN`). The Preview banner disappears by itself.
4. **Set the env vars** `STRIPE_SECRET_KEY` and `ACCESS_SECRET` in the Vercel project (Settings, Environment Variables) for Production and Preview.
5. **Upload the videos** to a private video host (for example Bunny Stream, Vimeo with domain-level privacy, or Cloudflare Stream), limited to your domain. Paste each embed URL (or a direct `https://...mp4`) into that lesson's `"video"` field in `learn/lessons.json`. Empty field shows the "Video coming soon" poster.
6. **Upload the worksheets** as files under `learn/files/` with the names listed in `lessons.json` (`files[].path`). They sit behind the same gate. Until then those links 404.
7. **Lost access requests:** when someone DMs with their receipt email, find the payment in Stripe, copy its Checkout Session id (`cs_live_...`) and send them `https://<your-domain>/welcome.html?session_id=<that id>`.
8. Remove `<meta name="robots" content="noindex">` from `index.html` when you want the sales page in search.

## Test locally

Self-check (no network, no keys):

```
node test/check.mjs
```

Full flow with the Vercel CLI (needs your own Vercel login and a linked project, so this is an owner step too):

```
vercel link
vercel env pull .env.local      # or create .env.local with STRIPE_SECRET_KEY=sk_test_... and ACCESS_SECRET=...
vercel dev
```

Then:
- `http://localhost:3000/learn/` should send you to `/?locked=1`.
- Make a Stripe **test mode** Payment Link with success URL `http://localhost:3000/welcome.html?session_id={CHECKOUT_SESSION_ID}`, pay with card `4242 4242 4242 4242`, and you should land on `/learn/` unlocked.
- `http://localhost:3000/welcome.html?session_id=cs_test_fake12345` should show "We couldn't find that payment."
