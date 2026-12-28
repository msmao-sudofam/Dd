// Instagram comment-to-DM webhook. Env: VERIFY_TOKEN, IG_APP_SECRET, IG_USER_ID, IG_ACCESS_TOKEN (+ optional KV).
import crypto from 'node:crypto';
import { matchKeyword, dmText, dmTextWithLink, PUBLIC_REPLIES } from '../config.js';
import { getToken, sendPrivateReply, replyToComment, replyTexts, buttonMessage } from '../lib/ig.js';
import { kvEnabled, kvClaim, kvDel } from '../lib/kv.js';

const SEVEN_DAYS = 7 * 24 * 3600;

// shortcut: this set is per warm instance and empties on cold start. After that, Meta's one-DM-per-comment
// rule and the replyTexts check stop repeats. Two copies handled at the same moment can still both reply; add KV if seen.
const seen = new Set();
const SEEN_MAX = 5000;

export function GET(request) {
  const q = new URL(request.url).searchParams;
  if (q.get('hub.mode') === 'subscribe' && process.env.VERIFY_TOKEN && q.get('hub.verify_token') === process.env.VERIFY_TOKEN) {
    console.log('verify ok');
    return new Response(q.get('hub.challenge') ?? '', { status: 200, headers: { 'Content-Type': 'text/plain' } });
  }
  console.log('verify fail');
  return new Response('Forbidden', { status: 403 });
}

export function verifySignature(raw, header, secret) {
  if (!secret || typeof header !== 'string' || !header.startsWith('sha256=')) return false;
  const expected = Buffer.from(crypto.createHmac('sha256', secret).update(raw).digest('hex'));
  const got = Buffer.from(header.slice(7));
  return got.length === expected.length && crypto.timingSafeEqual(got, expected);
}

export async function POST(request) {
  const raw = Buffer.from(await request.arrayBuffer());
  if (!verifySignature(raw, request.headers.get('x-hub-signature-256'), process.env.IG_APP_SECRET)) {
    console.log('signature bad');
    return new Response('Bad signature', { status: 401 });
  }
  let body;
  try {
    body = JSON.parse(raw.toString('utf8'));
  } catch {
    console.log('payload not_json');
    return new Response('EVENT_RECEIVED', { status: 200 });
  }

  const work = handlePayload(body).catch((e) => console.log(`handler crash ${e?.message}`));
  // Answer Meta right away when the platform lets the work finish after the response.
  // shortcut: reads the same request context @vercel/functions' waitUntil uses (zero deps); if it
  // isn't there we finish the work first, which is slower but still answers 200.
  const ctx = globalThis[Symbol.for('@vercel/request-context')]?.get?.();
  if (typeof ctx?.waitUntil === 'function') ctx.waitUntil(work);
  else await work;
  return new Response('EVENT_RECEIVED', { status: 200 });
}

export async function handlePayload(body) {
  const entries = Array.isArray(body?.entry) ? body.entry : [];
  for (const entry of entries) {
    for (const m of Array.isArray(entry?.messaging) ? entry.messaging : []) {
      if (!m?.message?.is_echo) console.log(`dm_in from=${m?.sender?.id ?? '-'} (answered by a person, not the bot)`);
    }
    // Accept both { changes: [{ field, value }] } and a flat { field, value } entry.
    const changes = Array.isArray(entry?.changes) ? entry.changes : entry?.field ? [entry] : [];
    for (const change of changes) {
      if (change?.field !== 'comments') continue;
      try {
        await handleComment(change.value ?? {}, entry?.id);
      } catch (e) {
        console.log(`comment crash ${e?.message}`);
      }
    }
  }
}

async function claim(id) {
  if (seen.has(id)) return false;
  if (kvEnabled()) {
    try {
      if (!(await kvClaim(`ig:c:${id}`, SEVEN_DAYS))) return false;
    } catch (e) {
      console.log(`dedupe kv_fail ${e.message} (memory only)`);
    }
  }
  seen.add(id);
  if (seen.size > SEEN_MAX) seen.delete(seen.values().next().value);
  return true;
}

async function release(id) {
  seen.delete(id);
  if (kvEnabled()) await kvDel(`ig:c:${id}`).catch(() => {});
}

async function handleComment(v, entryId) {
  const id = v?.id ?? v?.comment_id; // Unified-login payloads name it comment_id
  const fromId = v?.from?.id;
  const who = v?.from?.username ?? fromId ?? '-';
  if (!id) return console.log('skip no_comment_id');

  const own = process.env.IG_USER_ID;
  if (fromId && (fromId === own || fromId === entryId)) return console.log(`skip own_comment ${id}`);

  const k = matchKeyword(v?.text);
  if (!k) return console.log(`skip no_keyword ${id}`);

  if (!(await claim(id))) return console.log(`skip duplicate ${id}`);

  const token = await getToken();
  const igUser = own || entryId;
  if (!token || !igUser) {
    await release(id);
    return console.log(`dm_fail ${id} missing IG_ACCESS_TOKEN or IG_USER_ID`);
  }

  // Button first. If Instagram refuses it (4xx), nothing was delivered, so send plain text instead.
  // Not for a dead token (401 or code 190): the text would fail the same way.
  let dm = await sendPrivateReply(igUser, id, buttonMessage(dmText(k), k.button, k.url), token);
  if (!dm.ok && dm.status >= 400 && dm.status < 500 && dm.status !== 401 && dm.data?.error?.code !== 190) {
    console.log(`dm_button_refused ${id} trying text`);
    dm = await sendPrivateReply(igUser, id, { text: dmTextWithLink(k) }, token);
  }
  if (!dm.ok) {
    await release(id); // we still answer 200, so only a duplicate delivery from Meta could retry it
    return console.log(`dm_fail ${id} @${who} ${k.word} status=${dm.status}`);
  }
  console.log(`dm_sent ${id} @${who} ${k.word}`);

  // Only claim "sent to your DMs" publicly after the DM really went out.
  // A redelivered comment may already have our reply. Replies in a thread all hang off the top comment.
  const existing = await replyTexts(v?.parent_id ?? id, token);
  if (!existing) return console.log(`public_reply_skipped ${id} could not check for an earlier reply`);
  if (existing.some((t) => PUBLIC_REPLIES.some((p) => t.includes(p)))) return console.log(`skip already_replied ${id}`);

  const text = PUBLIC_REPLIES[Math.floor(Math.random() * PUBLIC_REPLIES.length)];
  const pub = await replyToComment(id, text, token);
  console.log(pub.ok ? `public_reply ${id} "${text}"` : `public_reply_fail ${id} status=${pub.status}`);
}
