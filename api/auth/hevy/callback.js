
import {
  encryptToken,
  createSession,
  hashSession,
  database
} from "../../../lib/hevy-auth.js";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Referrer-Policy", "no-referrer");

  if (req.method !== "GET") {
    return res.status(405).send("Method not allowed");
  }

  const { code, state, error } = req.query;

  const savedState = (req.headers.cookie || "")
    .match(/(?:^|;\s*)hevy_oauth_state=([a-f0-9]{64})(?:;|$)/)?.[1];

  const clearState =
    "hevy_oauth_state=; HttpOnly; Secure; SameSite=Lax; Path=/api/auth/hevy; Max-Age=0";

  res.setHeader("Set-Cookie", clearState);

  if (error) {
    return res.status(400).send("Authorization cancelled.");
  }

  if (
    typeof code !== "string" ||
    typeof state !== "string" ||
    !savedState ||
    state !== savedState
  ) {
    return res.status(400).send("Invalid OAuth state or code.");
  }

  try {
    const response = await fetch(
      "https://hevy.com/api/token",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded"
        },
        body: new URLSearchParams({
          grant_type: "authorization_code",
          code,
          client_id: process.env.HEVY_CLIENT_ID,
          client_secret: process.env.HEVY_CLIENT_SECRET
        })
      }
    );

    if (!response.ok) {
      return res.status(502).send("Token exchange failed.");
    }

    const tokens = await response.json();

    if (
      !tokens.user_id ||
      !tokens.access_token ||
      !tokens.refresh_token ||
      !Number.isFinite(tokens.expires_in) ||
      tokens.expires_in <= 0
    ) {
      throw new Error("Invalid token response");
    }

    const userId = tokens.user_id;

    await database(
      "hevy_connections?on_conflict=hevy_user_id",
      {
        method: "POST",
        headers: {
          Prefer: "resolution=merge-duplicates,return=minimal"
        },
        body: JSON.stringify({
          hevy_user_id: userId,
          access_token_enc: encryptToken(
            tokens.access_token, `${userId}:access`
          ),
          refresh_token_enc: encryptToken(
            tokens.refresh_token, `${userId}:refresh`
          ),
          token_expires_at: new Date(
            Date.now() + tokens.expires_in * 1000
          ).toISOString(),
          updated_at: new Date().toISOString()
        })
      }
    );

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

    res.setHeader("Set-Cookie", [
      clearState,
      `__Host-hevy_session=${session}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${sessionDuration}`
    ]);

    return res.redirect(303, "/api/auth/session");

  } catch (error) {
  const message = error.message || "";

  const safeError =
    /^(Invalid encryption key|Missing database configuration|Invalid token response|Database error: \d{3})$/.test(message)
      ? message
      : "Unexpected server error";

  return res.status(500).send(
    "Hevy Form connection setup failed: " + safeError
  );
}

