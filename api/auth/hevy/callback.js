import {
  encryptToken,
  createSession,
  hashSession,
  database
} from "../../../lib/hevy-auth.js";

import {
  attemptPrefix as COOKIE_PREFIX, cookieFlags as COOKIE_FLAGS, destinations, loginFor
} from "../../../lib/hevy-routes.js";

function cookieValues(req, name) {
  return (req.headers?.cookie || "")
    .split(";")
    .map(part => part.trim())
    .filter(part => part.startsWith(name + "="))
    .map(part => part.slice(name.length + 1));
}

// All titles and messages supplied to this helper are fixed or server-generated.
// Escape them to avoid accidentally rendering untrusted text.
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;",
    '"': "&quot;", "'": "&#39;"
  })[char]);
}

function retryPage(res, status, reason, title, message, view) {
  // Fixed diagnostic labels only. Never log the callback URL or credentials.
  console.warn("H/FORM OAuth:", reason);
  const destination = destinations.get(view) ?? "/app";
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Content-Security-Policy",
    "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'");
  return res.status(status).send(`<!doctype html>
<html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="/H-FORM-app-icon.svg"><title>H/FORM · Hevy connection</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#101214;color:#f5f6f7;font:16px/1.6 system-ui,sans-serif}
main{max-width:480px;margin:clamp(12px,9vh,96px) auto;padding:24px}small{color:#a7b5af}b{color:#b9ef80;letter-spacing:1px}
h1{font-size:28px;line-height:1.2}p{color:#bbc4c8}a{display:block;color:#101214;background:#b9ef80;text-align:center;padding:14px;border-radius:12px;text-decoration:none;font-weight:650;margin-top:22px}
a:focus-visible{outline:3px solid white;outline-offset:4px}a.back{background:#24292c;color:#f5f6f7;margin-top:10px}
</style>
<main><img src="/hform.svg" width="155" height="35" alt="H/FORM"><h1>${escapeHtml(title)}</h1>
<p>${escapeHtml(message)}</p>
<small>Connection reference · ${escapeHtml(reason)}</small>
<a href="${loginFor(view)}">Try again with Hevy</a>
<a class="back" href="${destination}">Return to H/FORM</a></main></html>`);
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("Referrer-Policy", "no-referrer");

  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).send("Method not allowed");
  }

  const { code, state, error } = req.query || {};
  const validState = typeof state === "string" && /^[a-f0-9]{64}$/.test(state);
  const cookieName = validState ? COOKIE_PREFIX + state : null;

  // Check only the cookie associated with this specific login attempt.
  const attempts = cookieName ? cookieValues(req, cookieName) : [];
  const view = [...destinations.keys()].find(name => attempts.includes(state + "." + name));
  const match = Boolean(view) || attempts.includes(state);
  const clearState = match ? [`${cookieName}=; ${COOKIE_FLAGS}; Max-Age=0`] : [];
  if (match) res.setHeader("Set-Cookie", clearState);
  const fail = (status, reason, title, message) =>
    retryPage(res, status, reason, title, message, view);

  if (error) {
    return fail(400, "cancelled", "Connection cancelled",
      "Hevy did not grant access. Try again when you’re ready or return to H/FORM.");
  }
  if (!validState) {
    return fail(400, "return-link", "Incomplete return link",
      "Start again from H/FORM and complete sign-in in the same browser.");
  }
  if (!match) {
    return fail(400, "browser", "We couldn’t verify this sign-in",
      "If Hevy opened another browser, go back to the original tab and start again. Otherwise try again here with cookies enabled and finish within ten minutes.");
  }
  if (typeof code !== "string" || !code.trim() || code.length > 4096) {
    return fail(400, "authorization", "Sign-in incomplete",
      "Hevy did not finish authorization. Start a new connection.");
  }

  let stage = "configuration";

  try {
    const requiredVariables = [
      "HEVY_CLIENT_ID",
      "HEVY_CLIENT_SECRET",
      "HEVY_TOKEN_ENCRYPTION_KEY",
      "SUPABASE_URL",
      "SUPABASE_SECRET_KEY"
    ];

    for (const variable of requiredVariables) {
      if (!process.env[variable]) {
        return fail(503, "configuration", "Connection unavailable",
          "H/FORM is unable to connect to Hevy right now. Please try again later.");
      }
    }

    stage = "exchange";

    const response = await fetch("https://hevy.com/api/token", {
      method: "POST",
      signal: AbortSignal.timeout(12000),
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        client_id: process.env.HEVY_CLIENT_ID,
        client_secret: process.env.HEVY_CLIENT_SECRET
      })
    });

    if (!response.ok) {
      return fail(502, response.status >= 500 ? "provider" : "exchange", "Hevy could not complete sign-in",
        "This sign-in link may have expired. Start a new connection instead of reloading this page.");
    }

    stage = "response";

    const tokens = await response.json();
    const expiresIn = Number(tokens.expires_in);

    if (
      !tokens.user_id ||
      !tokens.access_token ||
      !tokens.refresh_token ||
      !Number.isFinite(expiresIn) ||
      expiresIn <= 0
    ) {
      throw new Error("Invalid token response");
    }

    const userId = tokens.user_id;

    stage = "setup";

    const encryptedAccessToken = encryptToken(
      tokens.access_token, `${userId}:access`
    );
    const encryptedRefreshToken = encryptToken(
      tokens.refresh_token, `${userId}:refresh`
    );

    stage = "connection";

    await database("hevy_connections?on_conflict=hevy_user_id", {
      method: "POST",
      headers: {
        Prefer: "resolution=merge-duplicates,return=minimal"
      },
      body: JSON.stringify({
        hevy_user_id: userId,
        refresh_lock_id: null,
        access_token_enc: encryptedAccessToken,
        refresh_token_enc: encryptedRefreshToken,
        token_expires_at: new Date(
          Date.now() + expiresIn * 1000
        ).toISOString(),
        updated_at: new Date().toISOString()
      })
    });

    stage = "session";

    const session = createSession();
    const sessionDuration = 7 * 24 * 60 * 60;

    await database("hevy_sessions", {
      method: "POST",
      body: JSON.stringify({
        session_hash: hashSession(session),
        hevy_user_id: userId,
        expires_at: new Date(
          Date.now() + sessionDuration * 1000
        ).toISOString()
      })
    });

    stage = "browser-session";

    res.setHeader("Set-Cookie", [
      ...clearState,
      `__Host-hevy_session=${session}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${sessionDuration}`
    ]);

    stage = "return";
    return res.redirect(303, destinations.get(view) ?? "/app");
  } catch (error) {
    return fail(503, error?.name === "TimeoutError" ? stage + "-timeout" : stage,
      "Couldn’t finish connecting", "Please try again in a moment. Your training data in Hevy is unchanged.");
  }
}
