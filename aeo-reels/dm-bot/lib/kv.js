// Optional Upstash Redis / Vercel KV over its REST API. Every function is a no-op when the env vars are missing.
const url = () => process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = () => process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

export const kvEnabled = () => Boolean(url() && token());

async function cmd(...args) {
  const res = await fetch(url(), {
    method: 'POST',
    headers: { Authorization: `Bearer ${token()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(args),
  });
  if (!res.ok) throw new Error(`kv ${args[0]} http ${res.status}`);
  return (await res.json()).result;
}

// True if this call claimed the key (it wasn't there before).
export async function kvClaim(key, ttlSeconds) {
  return (await cmd('SET', key, '1', 'NX', 'EX', String(ttlSeconds))) === 'OK';
}
export const kvDel = (key) => cmd('DEL', key);
export const kvGet = (key) => cmd('GET', key);
export const kvSet = (key, value) => cmd('SET', key, value);
