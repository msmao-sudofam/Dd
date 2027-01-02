// GET /api/access?session_id=cs_...
// Checks the Checkout Session with Stripe, then sets the signed ck_access cookie and sends the member to /learn/.
import { sign, COOKIE, MAX_AGE } from "../lib/token.js";

const back = (req, code) => Response.redirect(new URL(`/welcome.html?error=${code}`, req.url), 302);

export async function GET(req) {
  const id = new URL(req.url).searchParams.get("session_id") || "";
  // Only real Checkout Session ids go into the Stripe URL.
  if (!/^cs_(test|live)_[A-Za-z0-9]{10,200}$/.test(id)) return back(req, "badlink");

  const { STRIPE_SECRET_KEY, ACCESS_SECRET } = process.env;
  if (!STRIPE_SECRET_KEY || !ACCESS_SECRET) return back(req, "setup");

  let s;
  try {
    const r = await fetch(`https://api.stripe.com/v1/checkout/sessions/${id}`, {
      headers: { Authorization: `Bearer ${STRIPE_SECRET_KEY}` },
    });
    if (r.status === 404) return back(req, "notfound");
    if (!r.ok) return back(req, "stripe");
    s = await r.json();
  } catch {
    return back(req, "stripe");
  }

  // Paid, or a completed session that did not need payment (100% coupon). A completed session whose
  // bank payment is still pending (payment_status "unpaid") does not unlock yet.
  const ok = s.payment_status === "paid" || (s.status === "complete" && s.payment_status === "no_payment_required");
  const email = s.customer_details?.email;
  if (!ok || !email) return back(req, "notpaid");

  const token = await sign(email.toLowerCase(), ACCESS_SECRET);
  return new Response(null, {
    status: 302,
    headers: {
      Location: "/learn/",
      "Set-Cookie": `${COOKIE}=${token}; Path=/; Max-Age=${MAX_AGE}; HttpOnly; Secure; SameSite=Lax`,
      "Cache-Control": "no-store",
    },
  });
}
