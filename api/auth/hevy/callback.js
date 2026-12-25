
export default async function handler(req, res) {
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Referrer-Policy", "no-referrer");

  if (req.method !== "GET") {
    return res.status(405).send("Method not allowed");
  }

  const { code, state, error } = req.query;

  const savedState = (req.headers.cookie || "")
    .match(/(?:^|;\s*)hevy_oauth_state=([a-f0-9]{64})(?:;|$)/)?.[1];

  res.setHeader(
    "Set-Cookie",
    "hevy_oauth_state=; HttpOnly; Secure; SameSite=Lax; Path=/api/auth/hevy; Max-Age=0"
  );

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

  if (
    !process.env.HEVY_CLIENT_ID ||
    !process.env.HEVY_CLIENT_SECRET
  ) {
    return res.status(500).send("Missing OAuth configuration.");
  }

  try {
    const tokenResponse = await fetch(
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

    if (!tokenResponse.ok) {
      return res.status(502).send(
        `Token exchange failed: ${tokenResponse.status}`
      );
    }

    const tokens = await tokenResponse.json();

    if (!tokens.access_token) {
      return res.status(502).send("Missing access token.");
    }

    const workoutResponse = await fetch(
      "https://api.hevyapp.com/v1/workouts?page=1&pageSize=5",
      {
        headers: {
          Authorization: `Bearer ${tokens.access_token}`
        }
      }
    );

    if (!workoutResponse.ok) {
      return res.status(502).send(
        `Workout request failed: ${workoutResponse.status}`
      );
    }

    const data = await workoutResponse.json();

    if (!Array.isArray(data.workouts)) {
      return res.status(502).send("Unexpected API response.");
    }

    return res.status(200).send(
      "Hevy Form connected successfully!\n\n" +
      `Workouts retrieved: ${data.workouts.length}\n` +
      "OAuth and Hevy API are working."
    );

  } catch {
    return res.status(500).send("Connection failed.");
  }
}
