// Offline tests. No network: fetch is mocked. Run: node test/run.mjs
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';

process.env.VERIFY_TOKEN = 'vtok';
process.env.IG_APP_SECRET = 'appsecret';
process.env.IG_USER_ID = '1784000000000000';
process.env.IG_ACCESS_TOKEN = 'SECRET_TOKEN_123';
process.env.CRON_SECRET = 'cronsecret';
delete process.env.KV_REST_API_URL;
delete process.env.UPSTASH_REDIS_REST_URL;

const { matchKeyword, PUBLIC_REPLIES, KEYWORDS } = await import('../config.js');
const { GET, POST, verifySignature } = await import('../api/ig-webhook.js');
const refresh = await import('../api/ig-token-refresh.js');

// fetch mock: records every call, answers from a queue (default 200 ok, and no replies yet for a GET).
let calls, replies, logs;
const realLog = console.log;
globalThis.fetch = async (url, opts = {}) => {
  calls.push({ url: String(url), method: opts.method ?? 'GET', headers: opts.headers ?? {}, body: opts.body ? JSON.parse(opts.body) : null, signal: opts.signal });
  const r = replies.shift() ?? { status: 200, body: opts.method === 'GET' ? { data: [] } : { id: 'x', recipient_id: 'r', message_id: 'm' } };
  return new Response(JSON.stringify(r.body), { status: r.status });
};
beforeEach(() => {
  calls = [];
  replies = [];
  logs = [];
  console.log = (...a) => logs.push(a.join(' '));
});

const sign = (raw, secret = 'appsecret') => 'sha256=' + crypto.createHmac('sha256', secret).update(raw).digest('hex');
let n = 0;
const comment = (text, extra = {}) => ({
  object: 'instagram',
  entry: [{ id: process.env.IG_USER_ID, time: 1, changes: [{ field: 'comments', value: {
    id: `c${++n}`, text, from: { id: '999', username: 'fan' }, media: { id: 'm1', media_product_type: 'REELS' }, ...extra } }] }],
});
async function post(payload, sig) {
  const raw = typeof payload === 'string' ? payload : JSON.stringify(payload);
  const req = new Request('https://x.test/api/ig-webhook', { method: 'POST', body: raw, headers: { 'x-hub-signature-256': sig ?? sign(raw) } });
  return POST(req);
}

test('signature: good passes, bad/missing/wrong secret fail', () => {
  const raw = Buffer.from('{"a":1}');
  assert.equal(verifySignature(raw, sign(raw), 'appsecret'), true);
  assert.equal(verifySignature(raw, sign(raw, 'other'), 'appsecret'), false);
  assert.equal(verifySignature(raw, 'sha256=abc', 'appsecret'), false);
  assert.equal(verifySignature(raw, undefined, 'appsecret'), false);
  assert.equal(verifySignature(raw, sign(raw), undefined), false);
});

test('POST with bad signature is 401 and sends nothing', async () => {
  const res = await post(comment('WEB'), 'sha256=deadbeef');
  assert.equal(res.status, 401);
  assert.equal(calls.length, 0);
});

test('GET verify: right token echoes challenge, wrong token 403', async () => {
  const ok = await GET(new Request('https://x.test/api/ig-webhook?hub.mode=subscribe&hub.verify_token=vtok&hub.challenge=1158201444'));
  assert.equal(ok.status, 200);
  assert.equal(await ok.text(), '1158201444');
  const bad = await GET(new Request('https://x.test/api/ig-webhook?hub.mode=subscribe&hub.verify_token=nope&hub.challenge=1'));
  assert.equal(bad.status, 403);
});

test('keyword matching table', () => {
  const cases = [
    ['WEB', 'WEB'], ['web!', 'WEB'], ['website', null], ['websites please', null],
    ['price pls', 'PRICE'], ['Price?', 'PRICE'], ['send the niche one', 'NICHE'],
    ['NICHE and PRICE', 'PRICE'], // two keywords: first in table order (PRICE before NICHE)
    ['CLOSE', 'CLOSE'], ['closed', null], ['dms', null], ['DM me', 'DM'],
    ['🔥WEB🔥', 'WEB'], ['"web"', 'WEB'], ['#PRICE', 'PRICE'], ['WEB👇please', 'WEB'], ['recall', null], ['offers', null],
    ['', null], [undefined, null], [null, null], [42, null],
  ];
  for (const [text, want] of cases) assert.equal(matchKeyword(text)?.word ?? null, want, `text=${JSON.stringify(text)}`);
});

test('every DM link and button title is sane, public replies have no links', () => {
  for (const k of KEYWORDS) {
    assert.ok(k.url.startsWith('https://'), k.word);
    assert.ok(k.button.length <= 20, `${k.word} button too long`);
  }
  assert.equal(PUBLIC_REPLIES.length, 5);
  for (const r of PUBLIC_REPLIES) {
    assert.ok(!/https?:|www\.|\.com|\.app/i.test(r), r);
    assert.equal(matchKeyword(r), null, `the bot would answer itself: ${r}`);
  }
});

test('keyword comment: exact private reply then public reply request bodies', async () => {
  const res = await post(comment('need the PRICE sheet pls'));
  assert.equal(res.status, 200);
  assert.equal(calls.length, 3);

  const [dm, check, pub] = calls;
  assert.equal(dm.method, 'POST');
  assert.equal(dm.url, `https://graph.facebook.com/v27.0/${process.env.IG_USER_ID}/messages`);
  assert.equal(dm.headers.Authorization, 'Bearer SECRET_TOKEN_123');
  assert.deepEqual(dm.body, {
    recipient: { comment_id: `c${n}` },
    message: { attachment: { type: 'template', payload: {
      template_type: 'button',
      text: "Here's the pricing sheet you asked for 👇\n\nThree tiers ready to copy, the job-value math and the exact words to say the price.\n\nQuick question: are you already selling websites, or getting ready to land your first client?",
      buttons: [{ type: 'web_url', url: 'https://websiteclosers-playbook.vercel.app/#price', title: 'Open pricing sheet' }],
    } } },
  });

  assert.equal(check.method, 'GET');
  assert.equal(check.url, `https://graph.facebook.com/v27.0/c${n}/replies?fields=text&limit=100`);
  assert.ok(calls.every((c) => c.signal instanceof AbortSignal), 'every call needs a timeout');

  assert.equal(pub.method, 'POST');
  assert.equal(pub.url, `https://graph.facebook.com/v27.0/c${n}/replies`);
  assert.deepEqual(Object.keys(pub.body), ['message']);
  assert.ok(PUBLIC_REPLIES.includes(pub.body.message));
  assert.ok(logs.some((l) => l.startsWith(`dm_sent c${n} @fan PRICE`)));
});

test('button refused with 400: falls back to plain text with the link', async () => {
  replies = [{ status: 400, body: { error: { code: 100, message: 'Invalid parameter' } } }];
  await post(comment('WEB'));
  assert.equal(calls.length, 4);
  assert.equal(calls[1].body.message.text.includes('https://websiteclosers-playbook.vercel.app/'), true);
  assert.deepEqual(calls[1].body.recipient, { comment_id: `c${n}` });
});

test('5xx is retried, 4xx auth is not, token never logged', async () => {
  replies = [{ status: 500, body: {} }, { status: 502, body: {} }];
  await post(comment('SITE'));
  assert.equal(calls.length, 5); // 3 DM tries (2 fail, 1 ok) + reply check + public reply

  replies = [{ status: 401, body: { error: { code: 190, message: 'bad token SECRET_TOKEN_123' } } }];
  await post(comment('SITE'));
  assert.equal(calls.length, 6); // one try, no fallback, no public reply
  assert.ok(logs.some((l) => l.startsWith('dm_fail')));
  assert.ok(logs.every((l) => !l.includes('SECRET_TOKEN_123')), 'token leaked into logs');
});

test('DM failure: no public reply ("sent to your DMs" would be a lie)', async () => {
  replies = [{ status: 403, body: {} }, { status: 403, body: {} }];
  await post(comment('OFFER'));
  assert.equal(calls.length, 2); // button + text fallback, no /replies
  assert.ok(calls.every((c) => c.url.endsWith('/messages')));
});

test('own comment is ignored (by IG_USER_ID and by entry id)', async () => {
  await post(comment('Sent it to your DMs 📩 WEB', { from: { id: process.env.IG_USER_ID, username: 'thewebsiteclosers' } }));
  const p = comment('WEB', { from: { id: 'ENTRY1' } });
  p.entry[0].id = 'ENTRY1';
  await post(p);
  assert.equal(calls.length, 0);
  assert.equal(logs.filter((l) => l.startsWith('skip own_comment')).length, 2);
});

test('dedupe: the same comment id is handled once', async () => {
  const p = comment('CALL');
  await post(p);
  await post(p);
  assert.equal(calls.length, 3);
  assert.ok(logs.some((l) => l.startsWith('skip duplicate')));
});

const publicReplies = () => calls.filter((c) => c.method === 'POST' && c.url.endsWith('/replies'));

test('redelivery after a cold start: no second public reply, without KV', async () => {
  const p = comment('WEB');
  await post(p);
  const sent = publicReplies()[0].body.message;

  const cold = await import('../api/ig-webhook.js?cold'); // fresh module, empty memory
  replies = [{ status: 200, body: { message_id: 'm2' } }, { status: 200, body: { data: [{ id: 'r1', text: sent }] } }];
  await cold.handlePayload(p); // worst case: Meta accepts the second DM too
  assert.equal(publicReplies().length, 1);
  assert.ok(logs.some((l) => l.startsWith('skip already_replied')));
});

test('other people replying under the comment does not stop our public reply', async () => {
  replies = [{ status: 200, body: {} }, { status: 200, body: { data: [{ id: 'r1', text: 'same, need this' }, { id: 'r2' }] } }];
  await post(comment('WEB'));
  assert.equal(publicReplies().length, 1);
});

test('reply check fails: the DM still went out, public reply is skipped', async () => {
  replies = [{ status: 200, body: {} }, { status: 403, body: { error: { code: 10, message: 'no' } } }];
  await post(comment('WEB'));
  assert.ok(logs.some((l) => l.startsWith(`dm_sent c${n}`)));
  assert.ok(logs.some((l) => l.startsWith(`public_reply_skipped c${n}`)));
  assert.equal(publicReplies().length, 0);
});

test('keyword inside a thread: checks the top comment for our reply', async () => {
  await post(comment('WEB', { parent_id: 'top1' }));
  assert.ok(calls[1].url.includes('/top1/replies?'));
});

test('public reply is tried once: a 5xx may still have posted it', async () => {
  replies = [{ status: 200, body: {} }, { status: 200, body: { data: [] } }, { status: 500, body: {} }];
  await post(comment('WEB'));
  assert.equal(publicReplies().length, 1);
  assert.ok(logs.some((l) => l.startsWith('public_reply_fail')));
});

test('dead token sent as 400 code 190: no text fallback', async () => {
  replies = [{ status: 400, body: { error: { code: 190, message: 'expired' } } }];
  await post(comment('WEB'));
  assert.equal(calls.length, 1);
  assert.ok(!logs.some((l) => l.startsWith('dm_button_refused')));
});

test('no keyword: nothing sent', async () => {
  await post(comment('love this reel'));
  assert.equal(calls.length, 0);
});

test('missing fields and junk payloads never crash and always 200', async () => {
  const junk = [
    {}, { entry: null }, { entry: [null] }, { entry: [{}] }, { entry: [{ changes: [null, {}] }] },
    { entry: [{ changes: [{ field: 'comments' }] }] },
    { entry: [{ changes: [{ field: 'comments', value: { text: 'WEB' } }] }] }, // no id
    { entry: [{ changes: [{ field: 'comments', value: { id: 'z1' } }] }] }, // no text, no from
    { entry: [{ changes: [{ field: 'mentions', value: { id: 'z2' } }] }] },
    { entry: [{ messaging: [{ sender: { id: '5' }, message: { text: 'hi' } }, null] }] },
    [], 'null', '"str"', '{not json',
  ];
  for (const j of junk) {
    const res = await post(typeof j === 'string' ? j : JSON.stringify(j));
    assert.equal(res.status, 200, JSON.stringify(j));
  }
  assert.equal(calls.length, 0);
});

test('flat entry shape (field/value on the entry) also works', async () => {
  await post({ object: 'instagram', entry: [{ id: process.env.IG_USER_ID, field: 'comments', value: { id: 'flat1', text: 'niche', from: { id: '7' } } }] });
  assert.equal(calls[0].body.recipient.comment_id, 'flat1');
});

test('token refresh: system-user token (Unified login) is never refreshed', async () => {
  const res = await refresh.GET(new Request('https://x.test/api/ig-token-refresh', { headers: { authorization: 'Bearer cronsecret' } }));
  assert.deepEqual(await res.json(), { refreshed: false, reason: 'system_user_token_never_expires' });
  assert.equal(calls.length, 0);
});

test('Unified-login payload names the comment comment_id', async () => {
  await post({ object: 'instagram', entry: [{ id: process.env.IG_USER_ID, changes: [{ field: 'comments', value: { comment_id: 'u1', text: 'niche', from: { id: '7', username: 'x' } } }] }] });
  assert.equal(calls[0].body.recipient.comment_id, 'u1');
});

test('token refresh: needs CRON_SECRET, skips without KV', async () => {
  process.env.IG_GRAPH = 'https://graph.instagram.com/v27.0';
  const no = await refresh.GET(new Request('https://x.test/api/ig-token-refresh'));
  assert.equal(no.status, 401);
  const res = await refresh.GET(new Request('https://x.test/api/ig-token-refresh', { headers: { authorization: 'Bearer cronsecret' } }));
  assert.deepEqual(await res.json(), { refreshed: false, reason: 'no_kv' });
  assert.equal(calls.length, 0);
});

test('token refresh with KV: calls refresh endpoint and stores the new token', async () => {
  process.env.KV_REST_API_URL = 'https://kv.test';
  process.env.KV_REST_API_TOKEN = 'kvtok';
  try {
    replies = [
      { status: 200, body: { result: null } }, // GET ig:token (none yet, use env)
      { status: 200, body: { access_token: 'NEW_TOKEN', token_type: 'bearer', expires_in: 5184000 } },
      { status: 200, body: { result: 'OK' } }, // SET
    ];
    const res = await refresh.GET(new Request('https://x.test/api/ig-token-refresh', { headers: { authorization: 'Bearer cronsecret' } }));
    assert.deepEqual(await res.json(), { refreshed: true, days: 60 });
    assert.ok(calls[1].url.startsWith('https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=SECRET_TOKEN_123'));
    assert.deepEqual(calls[2].body, ['SET', 'ig:token', 'NEW_TOKEN']);
    assert.ok(logs.every((l) => !l.includes('SECRET_TOKEN_123') && !l.includes('NEW_TOKEN')));
  } finally {
    delete process.env.KV_REST_API_URL;
    delete process.env.KV_REST_API_TOKEN;
  }
});

test.after(() => { console.log = realLog; delete process.env.IG_GRAPH; });
