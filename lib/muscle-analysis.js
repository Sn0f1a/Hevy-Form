
function normalizeMuscle(value) {
  if (typeof value !== "string") {
    return null;
  }

  const muscle = value.trim().toLowerCase();

  const excluded = [
    "", "none", "unknown", "other",
    "cardio", "full_body"
  ];

  return excluded.includes(muscle) ? null : muscle;
}

export function analyzeMuscles(workouts, templates) {
  const muscles = new Map();

  let totalSets = 0;
  let mappedSets = 0;

  const unmapped = new Set();

  function addMuscle(name, sets, isPrimary) {
    if (!muscles.has(name)) {
      muscles.set(name, {
        muscle: name,
        primarySets: 0,
        secondarySets: 0,
        score: 0
      });
    }

    const muscle = muscles.get(name);

    if (isPrimary) {
      muscle.primarySets += sets;
      muscle.score += sets;
    } else {
      muscle.secondarySets += sets;
      muscle.score += sets * 0.5;
    }
  }

  for (const workout of workouts) {
    for (const exercise of workout.exercises || []) {
      const sets = (exercise.sets || []).filter(
        set => set.type !== "warmup"
      );

      if (!sets.length) continue;

      totalSets += sets.length;

      const template = templates.get(
        exercise.exercise_template_id
      );

      const primary = normalizeMuscle(
        template?.primary_muscle_group
      );

      if (!primary) {
        unmapped.add(exercise.title);
        continue;
      }

      mappedSets += sets.length;

      addMuscle(primary, sets.length, true);

      const secondaryGroups = Array.isArray(
        template.secondary_muscle_groups
      )
        ? template.secondary_muscle_groups
        : [];

      const secondary = new Set(
        secondaryGroups
          .map(normalizeMuscle)
          .filter(group => group && group !== primary)
      );

      for (const group of secondary) {
        addMuscle(group, sets.length, false);
      }
    }
  }

  const results = [...muscles.values()];

  const totalScore = results.reduce(
    (sum, muscle) => sum + muscle.score,
    0
  );

  return {
    totalSets,
    mappedSets,
    unmappedSets: totalSets - mappedSets,

    coverage: totalSets
      ? Math.round((mappedSets / totalSets) * 100)
      : 0,

    muscles: results
      .map(muscle => ({
        ...muscle,
        percentage: totalScore
          ? Number(
              ((muscle.score / totalScore) * 100)
              .toFixed(1)
            )
          : 0
      }))
      .sort((a, b) => b.score - a.score),

    unmappedExercises: [...unmapped]
  };
}
