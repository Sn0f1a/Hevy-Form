import { randomBytes } from "node:crypto";

import {
  attemptPrefix as COOKIE_PREFIX, cookieFlags as COOKIE_FLAGS,
  callbackPath, destinations, loginFor, productionOrigin
} from "../../../lib/hevy-routes.js";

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

  const view = req.query?.view;
  const path = loginFor(view);
  const productionHost = new URL(productionOrigin).host;
  // Preview and deployment aliases must never initiate a production
  // authorization in a different cookie jar, even with inherited env vars.
  if ((process.env.VERCEL || process.env.VERCEL_ENV === "preview") &&
      req.headers.host !== productionHost) {
    return res.redirect(302, productionOrigin + path);
  }
  if (!clientId || !redirectUri ||
      (process.env.VERCEL && redirectUri !== productionOrigin + callbackPath)) {
    console.warn("H/FORM OAuth: configuration");
    return res.status(503).send("Hevy sign-in is temporarily unavailable. Please try again later.");
  }

  const state = randomBytes(32).toString("hex");
  const cookieName = COOKIE_PREFIX + state;
  const attempt = destinations.has(view) ? state + "." + view : state;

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
