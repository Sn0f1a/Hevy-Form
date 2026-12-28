const injuryReport = /(?:\b(?:i\s+(?:(?:think\s+i|might have|may have|have)\s+)?(?:injured|hurt|strained|sprained|pulled|tore)\s+my|i\s+(?:got injured|hurt myself|injured myself)|jag\s+fick\s+en\s+skada)\b|(?:^\s*|\bjag\s+)(?:har\s+)?(?:skadade|skadat|sträckte|sträckt|stukade|stukat)\s+(?:mig|min|mitt|mina|axeln|ryggen|knät|vaden)\b)/iu;
const briefReport = /^(?:(?:just |possibly )?(?:hurt|injured|strained|sprained|pulled|tore) (?:my |left |right )?(?:shoulder|chest|pec|back|lower back|biceps|triceps|quad|hamstring|calf|glute|knee|elbow|wrist)|(?:skadade|sträckte|stukade) (?:vänster |höger )?(?:axel|axeln|bröstet|ryggen|ländryggen|armen|benet|knät|knäet|vaden|låret|baksida lår|biceps|triceps|handleden|armbågen))(?![\p{L}])/iu;
const qualifiedReport = /\b(?:not|never|didn['’]t|don['’]t|no longer|previously|years ago|months ago|last year|if i|if you|recovered|healed|inte|ingen|om jag|läkt|aldrig|förut|förra året|månader sedan)\b/iu;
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
    const phrase = clause.trim();
    if (qualifiedReport.test(phrase)) continue;
    if (!injuryReport.test(phrase) && !briefReport.test(phrase)) continue;
    const reference = title ? phrase.toLowerCase().replace(title, "") : phrase;
    const matches = areas.filter(([, pattern]) => pattern.test(reference));
    return { area: matches.length === 1 ? matches[0][0] : null };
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
  const completedSets = exercises.map(exercise => (exercise.sets || []).filter(set =>
    set.type !== "warmup" && (Number(set.reps) > 0 || Number(set.duration_seconds) > 0 || Number(set.distance_meters) > 0)));
  const lastExercise = completedSets.findLastIndex(sets => sets.length > 0);
  return {
    id: String(workout.id),
    title: String(workout.title || "Workout").slice(0, 160),
    date: workout.end_time || workout.start_time,
    exercises: exercises.map((exercise, index) => {
      const sets = completedSets[index];
      const name = String(exercise.title || "").slice(0, 160);
      const note = noteSignal(exercise.notes) ?? noteSignal(workout.description, name) ?? noteSignal(workout.notes, name);
      const trainingSets = sets.filter(set => set.type !== "dropset");
      const failureSets = trainingSets.filter(set => set.type === "failure").length;
      const lateFailureSets = trainingSets.filter((set, setIndex) => {
        if (set.type !== "failure") return false;
        return trainingSets.slice(0, setIndex).filter(prior =>
          Number(prior.reps) >= 5 && comparableWeight(prior, set, .3)).length >= 2;
      }).length;
      const finalSet = sets.at(-1), priorSet = sets.at(-2);
      const performanceDrop = index === lastExercise && priorSet && finalSet &&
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
        failureSets, lateFailureSets, note, performanceDrop, volume };
    })
  };
}
