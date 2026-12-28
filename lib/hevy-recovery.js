const injuryReport = /(?:\b(?:i\s+(?:(?:think\s+i|might have|may have|have)\s+)?(?:injured|hurt|strained|sprained|pulled|tore)\s+my|i\s+(?:got injured|hurt myself|injured myself)|jag\s+fick\s+en\s+skada)\b|(?:^\s*|\bjag\s+)(?:har\s+)?(?:skadade|skadat|sträckte|sträckt|stukade|stukat)\s+(?:mig|min|mitt|mina|axeln|ryggen|knät|vaden)\b)/iu;
const qualifiedReport = /\b(?:not|never|didn['’]t|don['’]t|no longer|previously|years ago|months ago|inte|aldrig|förut|förra året|månader sedan)\b/iu;
const areas = [
  ["shoulders", /\b(?:shoulder|shoulders|axel|axeln|axlarna)\b/iu],
  ["chest", /\b(?:pecs?|chest|bröstmuskel|bröstet)\b/iu],
  ["lower_back", /\b(?:lower back|low back|ländrygg|ländryggen)\b/iu],
  ["upper_back", /\b(?:upper back|övre ryggen)\b/iu],
  ["biceps", /\b(?:biceps)\b/iu],
  ["triceps", /\b(?:triceps)\b/iu],
  ["hamstrings", /\b(?:hamstrings?|baksida lår|baksidan av låret)\b/iu],
  ["quadriceps", /\b(?:quads?|quadriceps|framsida lår|framsidan av låret)\b/iu],
  ["calves", /\b(?:calf|calves|vadmuskel|vaden)\b/iu],
  ["glutes", /\b(?:glutes?|gluteus|sätesmuskel|sätet)\b/iu]
];

function noteSignal(note, exerciseTitle) {
  if (typeof note !== "string") return null;
  const clauses = note.slice(0, 4000).split(/[.!?;\n]+/);
  const title = exerciseTitle?.trim().toLowerCase();
  for (const clause of clauses) {
    if (exerciseTitle !== undefined && (!title || !clause.toLowerCase().includes(title))) continue;
    if (!injuryReport.test(clause) || qualifiedReport.test(clause)) continue;
    return { area: areas.find(([, pattern]) => pattern.test(clause))?.[0] ?? null };
  }
  return null;
}

function measuredWeight(set) {
  return typeof set.weight_kg === "number" && Number.isFinite(set.weight_kg) && set.weight_kg >= 0
    ? set.weight_kg : null;
}

function comparableWeight(first, second, tolerance = .05) {
  const a = measuredWeight(first), b = measuredWeight(second);
  if (a === null || b === null) return a === b;
  return Math.abs(a - b) <= Math.max(a, b) * tolerance;
}

export function summarizeWorkout(workout) {
  const exercises = Array.isArray(workout.exercises) ? workout.exercises : [];
  return {
    id: String(workout.id),
    title: String(workout.title || "Workout").slice(0, 160),
    date: workout.end_time || workout.start_time,
    exercises: exercises.map((exercise, index) => {
      const sets = (exercise.sets || []).filter(set => set.type !== "warmup" &&
        (Number(set.reps) > 0 || Number(set.duration_seconds) > 0 || Number(set.distance_meters) > 0));
      const name = String(exercise.title || "").slice(0, 160);
      const note = noteSignal(exercise.notes) ?? noteSignal(workout.description, name) ?? noteSignal(workout.notes, name);
      const trainingSets = sets.filter(set => set.type !== "dropset");
      const failureSets = trainingSets.filter(set => set.type === "failure").length;
      const failureAfterVolume = trainingSets.some((set, setIndex) => {
        if (set.type !== "failure") return false;
        return trainingSets.slice(0, setIndex).filter(prior =>
          Number(prior.reps) >= 5 && comparableWeight(prior, set, .3)).length >= 2;
      });
      const finalSet = sets.at(-1), priorSet = sets.at(-2);
      const performanceDrop = index === exercises.length - 1 && priorSet && finalSet &&
        ["normal", "failure"].includes(finalSet.type) && ["normal", "failure"].includes(priorSet.type) &&
        Number(priorSet.reps) >= 6 && Number(finalSet.reps) > 0 &&
        Number(finalSet.reps) <= Number(priorSet.reps) * .35 && comparableWeight(priorSet, finalSet)
        ? { before: Number(priorSet.reps), after: Number(finalSet.reps) } : null;
      const repSets = trainingSets.filter(set => Number(set.reps) > 0);
      const weight = repSets.map(measuredWeight);
      const volume = repSets.length && weight.every(value => value > 0)
        ? { unit: "kg", amount: repSets.reduce((sum, set, i) => sum + weight[i] * Number(set.reps), 0) }
        : repSets.length && weight.every(value => value === 0 || value === null)
          ? { unit: "reps", amount: repSets.reduce((sum, set) => sum + Number(set.reps), 0) }
          : null;
      return { id: String(exercise.exercise_template_id || ""), name, index, sets: sets.length,
        failureSets, failureAfterVolume, note, performanceDrop, volume };
    })
  };
}
