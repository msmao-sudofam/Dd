// Tiny Instagram API client. New Meta apps use Unified login: graph.facebook.com + a system-user token
// that never expires. Old Instagram-login apps can set IG_GRAPH=https://graph.instagram.com/v27.0.
import { kvEnabled, kvGet } from './kv.js';

export const GRAPH = process.env.IG_GRAPH || 'https://graph.facebook.com/v27.0';
// Only Instagram-login tokens expire (60 days); read at call time so tests can flip it.
export const needsRefresh = () => (process.env.IG_GRAPH || '').includes('graph.instagram.com');
export const TOKEN_KEY = 'ig:token';

// Token lives in KV once the refresh job has run; the env var is the starting value.
export async function getToken() {
  if (kvEnabled()) {
    try {
      const t = await kvGet(TOKEN_KEY);
      if (t) return t;
    } catch (e) {
      console.log(`token kv_read_fail ${e.message}`);
    }
  }
  return process.env.IG_ACCESS_TOKEN;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Never let the token reach a log line, even if Meta echoes it back.
export function scrub(s, token) {
  s = String(s);
  return token ? s.split(token).join('***') : s;
}

// POST JSON. Retries network errors and 5xx (3 tries), never 4xx.
// Returns { ok, status, data } and never throws.
export async function igPost(path, body, token, tries = 3) {
  let last = { ok: false, status: 0, data: null };
  for (let i = 0; i < tries; i++) {
    if (i) await sleep(300 * 2 ** (i - 1));
    try {
      const res = await fetch(`${GRAPH}${path}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => null);
      last = { ok: res.ok, status: res.status, data };
      if (res.ok || res.status < 500) break;
    } catch (e) {
      last = { ok: false, status: 0, data: { error: { message: e.message } } };
    }
  }
  if (!last.ok) {
    const err = last.data?.error;
    console.log(scrub(`ig_error path=${path} status=${last.status} code=${err?.code ?? '-'} msg=${err?.message ?? '-'}`, token));
  }
  return last;
}

export function sendPrivateReply(igUserId, commentId, message, token) {
  return igPost(`/${igUserId}/messages`, { recipient: { comment_id: commentId }, message }, token);
}

export function replyToComment(commentId, text, token) {
  return igPost(`/${commentId}/replies`, { message: text }, token);
}

export function buttonMessage(text, title, url) {
  return {
    attachment: {
      type: 'template',
      payload: { template_type: 'button', text, buttons: [{ type: 'web_url', url, title }] },
    },
  };
}
