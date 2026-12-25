
import { randomBytes } from "node:crypto";

export default function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).send("Method not allowed");
  }

  const clientId = process.env.HEVY_CLIENT_ID;
  const redirectUri = process.env.HEVY_REDIRECT_URI;

  if (!clientId || !redirectUri) {
    return res.status(500).send("Missing OAuth configuration");
  }

  const state = randomBytes(32).toString("hex");

  res.setHeader("Set-Cookie",
    `hevy_oauth_state=${state}; HttpOnly; Secure; SameSite=Lax; Path=/api/auth/hevy; Max-Age=600`
  );

  res.setHeader("Cache-Control", "no-store");

  const authUrl = new URL("https://hevy.com/oauth/authorize");

  authUrl.searchParams.set("client_id", clientId);
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("state", state);

  return res.redirect(302, authUrl.toString());
}
