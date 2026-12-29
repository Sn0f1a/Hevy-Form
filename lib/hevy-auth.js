
import {
  randomBytes,
  createCipheriv,
  createHash
} from "node:crypto";

export function encryptToken(token, context) {
  const key = Buffer.from(
    process.env.HEVY_TOKEN_ENCRYPTION_KEY || "",
    "base64"
  );

  if (key.length !== 32) {
    throw new Error("Invalid encryption key");
  }

  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);

  cipher.setAAD(Buffer.from(context));

  const encrypted = Buffer.concat([
    cipher.update(token, "utf8"),
    cipher.final()
  ]);

  return [
    "v1",
    iv.toString("base64url"),
    cipher.getAuthTag().toString("base64url"),
    encrypted.toString("base64url")
  ].join(".");
}

export function hashSession(session) {
  return createHash("sha256")
    .update(session)
    .digest("hex");
}

export function createSession() {
  return randomBytes(32).toString("hex");
}

export async function database(path, options = {}) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;

  if (!url || !key) {
    throw new Error("Missing database configuration");
  }

  const response = await fetch(
    `${url.replace(/\/$/, "")}/rest/v1/${path}`,
    {
      signal: AbortSignal.timeout(8000),
      ...options,
      headers: {
        apikey: key,
        "Content-Type": "application/json",
        ...options.headers
      }
    }
  );

  if (!response.ok) {
    throw new Error(`Database error: ${response.status}`);
  }

  const body = await response.text();

  return body ? JSON.parse(body) : null;
}
