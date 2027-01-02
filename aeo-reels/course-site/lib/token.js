// Signed access token: base64url(JSON {e: email, x: expiry unix seconds}) + "." + base64url(HMAC-SHA256).
// Web Crypto only, so the same file runs in the Vercel Function, the Routing Middleware and plain Node.
const enc = new TextEncoder();
export const COOKIE = "ck_access";
export const MAX_AGE = 400 * 24 * 60 * 60; // 400 days, the most browsers allow for a cookie

const b64u = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64u = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

const key = (secret) => {
  if (!secret || secret.length < 32) throw new Error("ACCESS_SECRET missing or shorter than 32 characters");
  return crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
};

export async function sign(email, secret, now = Date.now()) {
  const body = b64u(enc.encode(JSON.stringify({ e: email, x: Math.floor(now / 1000) + MAX_AGE })));
  const sig = await crypto.subtle.sign("HMAC", await key(secret), enc.encode(body));
  return body + "." + b64u(sig);
}

// Returns the payload if the signature is good and not expired, otherwise null. Never throws on bad input.
export async function verify(token, secret, now = Date.now()) {
  try {
    const [body, sig] = String(token || "").split(".");
    if (!body || !sig) return null;
    // subtle.verify compares in constant time
    if (!(await crypto.subtle.verify("HMAC", await key(secret), unb64u(sig), enc.encode(body)))) return null;
    const p = JSON.parse(new TextDecoder().decode(unb64u(body)));
    return typeof p.x === "number" && p.x * 1000 > now ? p : null;
  } catch {
    return null;
  }
}

export function readCookie(header, name = COOKIE) {
  for (const part of (header || "").split(";")) {
    const i = part.indexOf("=");
    if (i > 0 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
  }
  return null;
}
