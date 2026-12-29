
import {
  createDecipheriv,
  randomUUID
} from "node:crypto";

import {
  database,
  encryptToken,
  hashSession
} from "./hevy-auth.js";

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function decryptToken(value, context) {
  const key = Buffer.from(
    process.env.HEVY_TOKEN_ENCRYPTION_KEY,
    "base64"
  );

  const [version, iv, tag, encrypted] = value.split(".");

  if (version !== "v1" || key.length !== 32) {
    throw new Error("Invalid encrypted token");
  }

  const decipher = createDecipheriv(
    "aes-256-gcm",
    key,
    Buffer.from(iv, "base64url")
  );

  decipher.setAAD(Buffer.from(context));
  decipher.setAuthTag(Buffer.from(tag, "base64url"));

  return Buffer.concat([
    decipher.update(Buffer.from(encrypted, "base64url")),
    decipher.final()
  ]).toString("utf8");
}

export async function getAuthenticatedUser(req, res) {
  const session = (req.headers.cookie || "")
    .match(/(?:^|;\s*)__Host-hevy_session=([a-f0-9]{64})(?:;|$)/)?.[1];

  if (!session) {
    throw new ApiError(401, "Not authenticated");
  }

  const query = new URLSearchParams({
    session_hash: `eq.${hashSession(session)}`,
    expires_at: `gt.${new Date().toISOString()}`,
    select: "hevy_user_id,expires_at"
  });

  const sessions = await database(
    `hevy_sessions?${query}`
  );

  if (!sessions?.length) {
    throw new ApiError(401, "Session expired");
  }

  if (res && sessions[0].expires_at) {
    res.setHeader("X-HForm-Session-Expires", sessions[0].expires_at);
    res.setHeader("X-HForm-View", hashSession("view:"+session));
  }
  return sessions[0].hevy_user_id;
}

async function getConnection(userId) {
  const query = new URLSearchParams({
    hevy_user_id: `eq.${userId}`,
    select: "*"
  });

  const connections = await database(
    `hevy_connections?${query}`
  );

  if (!connections?.length) {
    throw new ApiError(401, "Connect Hevy again");
  }

  return connections[0];
}

export async function getAccessToken(userId) {
  const connection = await getConnection(userId);

  const cutoff = Date.now() + 60000;

  if (Date.parse(connection.token_expires_at) > cutoff) {
    return decryptToken(
      connection.access_token_enc,
      `${userId}:access`
    );
  }

  const lockId = randomUUID();

  const lockQuery = new URLSearchParams({
    hevy_user_id: `eq.${userId}`,
    refresh_lock_id: "is.null",
    token_expires_at: `lte.${new Date(cutoff).toISOString()}`
  });

  const locked = await database(
    `hevy_connections?${lockQuery}`,
    {
      method: "PATCH",
      headers: {
        Prefer: "return=representation"
      },
      body: JSON.stringify({
        refresh_lock_id: lockId,
        updated_at: new Date().toISOString()
      })
    }
  );

  if (!locked?.length) {
    // Body and the exercise library can open together. Only the lock
    // owner renews the token. Allow a short wait for its database update.
    for (const delay of [0, 200, 500, 1000]) {
      if (delay) await new Promise(resolve => setTimeout(resolve, delay));
      const latest = await getConnection(userId);
      if (Date.parse(latest.token_expires_at) > cutoff) {
        return decryptToken(latest.access_token_enc, `${userId}:access`);
      }
      if (!latest.refresh_lock_id) break;
      // Refresh tokens are single use. Never steal the lock and replay
      // an old token after a crash or an ambiguous provider response.
      if (Date.parse(latest.updated_at) < Date.now() - 45000) {
        throw new ApiError(401, "Please reconnect Hevy");
      }
    }

    throw new ApiError(
      409,
      "Token renewal in progress. Retry or reconnect Hevy."
    );
  }

  try {
    const refreshToken = decryptToken(
      locked[0].refresh_token_enc,
      `${userId}:refresh`
    );
    const response = await fetch(
      "https://hevy.com/api/token",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded"
        },
        body: new URLSearchParams({
          grant_type: "refresh_token",
          refresh_token: refreshToken,
          client_id: process.env.HEVY_CLIENT_ID,
          client_secret: process.env.HEVY_CLIENT_SECRET
        }),
        signal: AbortSignal.timeout(12000)
      }
    );

    if (!response.ok) {
      throw new Error("Token refresh failed");
    }

    const tokens = await response.json();
    const expiresIn = Number(tokens.expires_in);

    if (
      !tokens.access_token ||
      !tokens.refresh_token ||
      !Number.isFinite(expiresIn) ||
      expiresIn <= 0
    ) {
      throw new Error("Invalid token response");
    }

    const updateQuery = new URLSearchParams({
      hevy_user_id: `eq.${userId}`,
      refresh_lock_id: `eq.${lockId}`,
      select: "hevy_user_id"
    });

    const updated = await database(
      `hevy_connections?${updateQuery}`,
      {
        method: "PATCH",
        headers: {
          Prefer: "return=representation"
        },
        body: JSON.stringify({
          access_token_enc: encryptToken(
            tokens.access_token,
            `${userId}:access`
          ),
          refresh_token_enc: encryptToken(
            tokens.refresh_token,
            `${userId}:refresh`
          ),
          token_expires_at: new Date(
            Date.now() + expiresIn * 1000
          ).toISOString(),
          refresh_lock_id: null,
          updated_at: new Date().toISOString()
        })
      }
    );

    if (!updated?.length) {
      throw new Error("Connection changed");
    }

    return tokens.access_token;

  } catch {
    // A login in another tab, or a successful write whose response was
    // lost, may already have supplied a usable replacement.
    const latest = await getConnection(userId);
    if (Date.parse(latest.token_expires_at) > cutoff) {
      return decryptToken(latest.access_token_enc, `${userId}:access`);
    }
    throw new ApiError(401, "Please reconnect Hevy");
  }
}
