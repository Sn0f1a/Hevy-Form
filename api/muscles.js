
import {
  ApiError,
  getAuthenticatedUser,
  getAccessToken
} from "../lib/hevy-api.js";

import {
  analyzeMuscles
} from "../lib/muscle-analysis.js";

async function hevyRequest(path, token) {
  const response = await fetch(
    `https://api.hevyapp.com/v1/${path}`,
    {
      headers: {
        Authorization: `Bearer ${token}`
      },
      signal: AbortSignal.timeout(8000)
    }
  );

  if (response.status === 401) {
    throw new ApiError(401, "Please reconnect Hevy");
  }

  if (response.status === 429) {
    throw new ApiError(429, "Hevy rate limit reached");
  }

  if (!response.ok) {
    throw new ApiError(502, "Hevy API request failed");
  }

  return response.json();
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "GET") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  try {
    const userId = await getAuthenticatedUser(req);

    const token = await getAccessToken(userId);

    const workoutData = await hevyRequest(
      "workouts?page=1&pageSize=5",
      token
    );

    if (!Array.isArray(workoutData.workouts)) {
      throw new ApiError(502, "Invalid workout data");
    }

    const workouts = workoutData.workouts;

    const requiredIds = new Set(
      workouts.flatMap(workout =>
        (workout.exercises || [])
          .map(exercise => exercise.exercise_template_id)
          .filter(Boolean)
      )
    );

    const templates = new Map();

    for (
      let page = 1;
      page <= 10 && requiredIds.size > 0;
      page++
    ) {
      const data = await hevyRequest(
        `exercise_templates?page=${page}&pageSize=100`,
        token
      );

      if (!Array.isArray(data.exercise_templates)) {
        throw new ApiError(
          502,
          "Invalid exercise template data"
        );
      }

      for (const template of data.exercise_templates) {
        if (requiredIds.has(template.id)) {
          templates.set(template.id, template);
          requiredIds.delete(template.id);
        }
      }

      if (
        page >= Number(data.page_count) ||
        data.exercise_templates.length < 100
      ) {
        break;
      }
    }

    const latestWorkout = workouts[0];

    return res.status(200).json({
      latestWorkout: latestWorkout
        ? {
            title: latestWorkout.title,
            date: latestWorkout.start_time,
            ...analyzeMuscles(
              [latestWorkout],
              templates
            )
          }
        : null,

      recentWorkouts: {
        count: workouts.length,
        ...analyzeMuscles(workouts, templates)
      }
    });

  } catch (error) {
    if (error instanceof ApiError) {
      return res.status(error.status).json({
        error: error.message
      });
    }

    return res.status(500).json({
      error: "Muscle analysis failed"
    });
  }
}
