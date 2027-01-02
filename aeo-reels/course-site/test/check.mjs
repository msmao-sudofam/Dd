// Self-check for the access token. Run: node test/check.mjs
import assert from "node:assert/strict";
import { sign, verify, readCookie, MAX_AGE } from "../lib/token.js";

const secret = "test-secret-0123456789-0123456789-abcdef";
const t = await sign("member@example.com", secret);

const p = await verify(t, secret);
assert.equal(p?.e, "member@example.com", "good token verifies");

const [body, sig] = t.split(".");
const forged = btoa(JSON.stringify({ e: "someone@example.com", x: p.x })).replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
assert.equal(await verify(`${forged}.${sig}`, secret), null, "tampered body is rejected");
assert.equal(await verify(`${body}.${sig.slice(0, -2)}AA`, secret), null, "tampered signature is rejected");
assert.equal(await verify(t, secret + "x"), null, "wrong secret is rejected");

const old = await sign("member@example.com", secret, Date.now() - (MAX_AGE + 60) * 1000);
assert.equal(await verify(old, secret), null, "expired token is rejected");

assert.equal(await verify("", secret), null, "empty token is rejected");
assert.equal(await verify("garbage", secret), null, "garbage is rejected");
assert.equal(await verify(t, undefined), null, "missing secret fails closed");
assert.equal(readCookie(`a=1; ck_access=${t}; b=2`), t, "cookie is read from the header");

console.log("check.mjs: all 10 checks passed");
