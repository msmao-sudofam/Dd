// Monthly cron: refresh the 60-day Instagram token. See README "Keeping the token alive".
// Vercel env vars can't be rewritten by running code, so a refreshed token is only kept if KV is set up.
import { getToken, scrub, TOKEN_KEY, needsRefresh } from '../lib/ig.js';
import { kvEnabled, kvSet } from '../lib/kv.js';

export async function GET(request) {
  // Vercel cron sends "Authorization: Bearer <CRON_SECRET>" when CRON_SECRET is set.
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return new Response('Unauthorized', { status: 401 });
  }

  if (!needsRefresh()) return Response.json({ refreshed: false, reason: 'system_user_token_never_expires' });

  if (!kvEnabled()) {
    // Refreshing here would mint a token we can't save. Remind instead.
    console.log('token_refresh skipped: no KV. Refresh by hand (README) and update IG_ACCESS_TOKEN before day 60.');
    return Response.json({ refreshed: false, reason: 'no_kv' });
  }

  const token = await getToken();
  if (!token) return Response.json({ refreshed: false, reason: 'no_token' }, { status: 500 });

  try {
    const url = `https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(token)}`;
    const res = await fetch(url);
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.access_token) {
      console.log(scrub(`token_refresh_fail status=${res.status} msg=${data?.error?.message ?? '-'}`, token));
      return Response.json({ refreshed: false, status: res.status }, { status: 502 });
    }
    await kvSet(TOKEN_KEY, data.access_token);
    const days = Math.round((data.expires_in ?? 0) / 86400);
    console.log(`token_refresh ok, valid ~${days} days`);
    return Response.json({ refreshed: true, days });
  } catch (e) {
    console.log(scrub(`token_refresh_fail ${e.message}`, token));
    return Response.json({ refreshed: false }, { status: 502 });
  }
}
