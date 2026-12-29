
import {
  ApiError,
  getAuthenticatedUser,
  getAccessToken
} from "../lib/hevy-api.js";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "GET") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  try {
    const userId = await getAuthenticatedUser(req);
    const accessToken = await getAccessToken(userId);

    const response = await fetch(
      "https://api.hevyapp.com/v1/workouts?page=1&pageSize=5",
      {
        signal: AbortSignal.timeout(9000),
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      }
    );

    if (response.status === 401) {
      throw new ApiError(401, "Please reconnect Hevy");
    }

    if (!response.ok) {
      throw new ApiError(
        502,
        "Could not retrieve workouts"
      );
    }

    const data = await response.json();

    return res.status(200).json(data);

  } catch (error) {
    if (error instanceof ApiError) {
      return res.status(error.status).json({
        error: error.message
      });
    }

    return res.status(500).json({
      error: "Workout request failed"
    });
  }
}
