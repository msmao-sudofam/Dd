// Vercel Routing Middleware: every /learn request needs a valid, unexpired ck_access cookie.
import { verify, readCookie } from "./lib/token.js";

export const config = { matcher: ["/learn", "/learn/:path*"] };

export default async function middleware(request) {
  const token = readCookie(request.headers.get("cookie"));
  if (await verify(token, process.env.ACCESS_SECRET)) return; // undefined = let the request through
  return Response.redirect(new URL("/?locked=1", request.url), 307);
}
