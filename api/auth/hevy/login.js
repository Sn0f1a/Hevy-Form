import { randomBytes } from "node:crypto";

const COOKIE_PREFIX = "__Host-hevy_oauth_";
const COOKIE_FLAGS = "HttpOnly; Secure; SameSite=Lax; Path=/";
const LIFETIME = 600;

export default function handler(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("Referrer-Policy", "no-referrer");

  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).send("Method not allowed");
  }

  // A speculative browser fetch must not start an OAuth flow.
  const purpose = [req.headers?.["sec-purpose"], req.headers?.purpose]
    .filter(Boolean).join(" ");
  if (/prefetch|prerender/i.test(purpose)) {
    return res.status(204).end();
  }

  const clientId = process.env.HEVY_CLIENT_ID;
  const redirectUri = process.env.HEVY_REDIRECT_URI;

  const view = ["home", "profile", "coach", "exercises", "body", "recovery", "anatomy", "feedback"]
    .find(name => name === req.query?.view);
  const target = new URL("/api/auth/hevy/login", "https://hevy-form.vercel.app");
  if (view) target.searchParams.set("view", view);

  // The host that receives the callback must also set the OAuth cookie.
  if (!clientId || !redirectUri) {
    if (process.env.VERCEL_ENV === "preview" && req.headers.host !== target.host) {
      return res.redirect(302, target.href);
    }
    return res.status(503).send("Hevy sign-in is temporarily unavailable. Please try again later.");
  }
  target.host = new URL(redirectUri).host;
  if (process.env.VERCEL && req.headers.host !== target.host) {
    return res.redirect(302, target.href);
  }

  const state = randomBytes(32).toString("hex");
  const cookieName = COOKIE_PREFIX + state;
  const attempt = view ? state + "." + view : state;

  // Separate cookies let two genuine login attempts finish independently.
  // Limit the number of short-lived pending cookies to keep headers small.
  const existing = (req.headers?.cookie || "")
    .split(";")
    .map(part => part.trim().split("=")[0])
    .filter(name => /^__Host-hevy_oauth_[a-f0-9]{64}$/.test(name));

  const remove = [...new Set(existing)]
    .slice(0, Math.max(0, new Set(existing).size - 7))
    .map(name => `${name}=; ${COOKIE_FLAGS}; Max-Age=0`);

  res.setHeader("Set-Cookie", [
    ...remove,
    `${cookieName}=${attempt}; ${COOKIE_FLAGS}; Max-Age=${LIFETIME}`
  ]);

  const authUrl = new URL("https://hevy.com/oauth/authorize");
  authUrl.searchParams.set("client_id", clientId);
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("state", state);

  return res.redirect(302, authUrl.toString());
}
