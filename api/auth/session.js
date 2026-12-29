
import {
  database,
  hashSession
} from "../../lib/hevy-auth.js";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "GET") {
    return res.status(405).send("Method not allowed");
  }

  const session = (req.headers.cookie || "")
    .match(/(?:^|;\s*)__Host-hevy_session=([a-f0-9]{64})(?:;|$)/)?.[1];

  if (!session) {
    return res.status(401).json({
      authenticated: false
    });
  }

  try {
    const query = new URLSearchParams({
      session_hash: `eq.${hashSession(session)}`,
      expires_at: `gt.${new Date().toISOString()}`,
      select: "expires_at"
    });

    const sessions = await database(
      `hevy_sessions?${query}`
    );

    if (!sessions?.length) {
      return res.status(401).json({
        authenticated: false
      });
    }

    res.setHeader("X-HForm-Session-Expires", sessions[0].expires_at);
    res.setHeader("X-HForm-View", hashSession("view:"+session));
    return res.status(200).json({
      authenticated: true,
      expiresAt: sessions[0].expires_at,
      message: "Welcome to Hevy Form!"
    });

  } catch {
    return res.status(500).json({
      error: "Session verification failed"
    });
  }
}
