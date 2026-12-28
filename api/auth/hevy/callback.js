import {
  encryptToken,
  createSession,
  hashSession,
  database
} from "../../../lib/hevy-auth.js";

const COOKIE_PREFIX = "__Host-hevy_oauth_";
const COOKIE_FLAGS = "HttpOnly; Secure; SameSite=Lax; Path=/";
const LEGACY_COOKIE = "hevy_oauth_state";
const LEGACY_FLAGS = "HttpOnly; Secure; SameSite=Lax; Path=/api/auth/hevy";
const APP_PATH = "/coach-v42.html";
const destinations = new Map([
  ["home", "/app#home"], ["coach", "/app#coach"], ["exercises", "/app#exercises"],
  ["profile", "/app#profile"], ["body", "/app#body"], ["feedback", "/app/feedback"],
  ["recovery", "/app?bodyView=Recovery#body"], ["anatomy", "/app?bodyView=Anatomy#body"]
]);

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

function retryPage(res, status, title, message) {
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Content-Security-Policy",
    "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'");
  return res.status(status).send(`<!doctype html>
<html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="/H-FORM-app-icon.svg"><title>H/FORM · Hevy connection</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#101214;color:#f5f6f7;font:16px/1.6 system-ui,sans-serif}
main{max-width:480px;margin:12vh auto;padding:24px}b{color:#b9ef80;letter-spacing:1px}
h1{font-size:28px;line-height:1.2}p{color:#bbc4c8}a{display:block;color:#101214;background:#b9ef80;text-align:center;padding:14px;border-radius:12px;text-decoration:none;font-weight:650;margin-top:22px}
a.back{background:#24292c;color:#f5f6f7;margin-top:10px}
</style>
<main><img src="/hform.svg" width="155" height="35" alt="H/FORM"><h1>${escapeHtml(title)}</h1>
<p>${escapeHtml(message)}</p>
<a href="/api/auth/hevy/login">Try again with Hevy</a>
<a class="back" href="${APP_PATH}">Return to H Form</a></main></html>`);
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
  // Accept a matching in-flight login started just before deploying the fix.
  const legacyMatch = validState && cookieValues(req, LEGACY_COOKIE).includes(state);

  const clearState = [];
  if (match) clearState.push(`${cookieName}=; ${COOKIE_FLAGS}; Max-Age=0`);
  if (legacyMatch) clearState.push(`${LEGACY_COOKIE}=; ${LEGACY_FLAGS}; Max-Age=0`);

  if (error) {
    if (clearState.length) res.setHeader("Set-Cookie", clearState);
    return retryPage(res, 400, "Authorization cancelled",
      "Hevy did not grant access. You can start a new connection.");
  }

  if (typeof code !== "string" || !code.trim() || code.length > 4096) {
    return retryPage(res, 400, "Authorization code missing",
      "Hevy did not return a usable code. Start again from the connection button.");
  }

  if (!validState) {
    return retryPage(res, 400, "Authorization state missing or invalid",
      "The return link is incomplete. Start a fresh login and complete it in the same browser.");
  }

  if (!match && !legacyMatch) {
    return retryPage(res, 400, "Login attempt could not be verified",
      "The matching login cookie is missing or expired. Use the same browser and device, allow first-party cookies, and finish within ten minutes.");
  }

  // Consume this verified attempt only. Never erase unrelated attempts.
  res.setHeader("Set-Cookie", clearState);

  let stage = "Configuration";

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
        return retryPage(res, 500, "Connection configuration incomplete",
          `Missing environment variable: ${variable}`);
      }
    }

    stage = "Hevy token exchange";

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
      return retryPage(res, 502, "Hevy token exchange failed",
        `Hevy returned HTTP ${response.status}. The code may have expired or already been used. Start a new connection.`);
    }

    stage = "Token validation";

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

    stage = "Token encryption";

    const encryptedAccessToken = encryptToken(
      tokens.access_token, `${userId}:access`
    );
    const encryptedRefreshToken = encryptToken(
      tokens.refresh_token, `${userId}:refresh`
    );

    stage = "Save Hevy connection to Supabase";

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

    stage = "Create user session";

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

    stage = "Set session cookie";

    res.setHeader("Set-Cookie", [
      ...clearState,
      `__Host-hevy_session=${session}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${sessionDuration}`
    ]);

    stage = "Redirect";
    return res.redirect(303, destinations.get(view) ?? APP_PATH);
  } catch (error) {
    const message = error?.message || "";
    const safeError =
      /^(Invalid encryption key|Missing database configuration|Invalid token response|Database error: \d{3})$/.test(message)
        ? message
        : "Unexpected server error";

    console.error("H Form:", stage, safeError);
    return retryPage(res, 500, "Hevy connection setup failed",
      `Stage: ${stage}. Error: ${safeError}.`);
  }
}
