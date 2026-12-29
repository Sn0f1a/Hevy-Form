// https://developers.hevy.com/openapi.json — the history endpoint is per
// template, unpaged, and both date filters are optional. No estimated 1RM.
function completed(row) {
  return (
    Number.isFinite(row.weight_kg) && row.weight_kg > 0 && Number.isSafeInteger(row.reps) && row.reps > 0
  );
}
function record(row, work) {
  return {
    kg: row.weight_kg,
    reps: row.reps,
    type: row.set_type || row.type,
    date: work.workout_end_time || work.workout_start_time,
    workout: String(work.workout_title || 'Workout').slice(0, 160),
    id: work.workout_id,
  };
}
const stamp = (row) => Date.parse(row.workout_end_time || row.workout_start_time);

// History rows have no set index, so request the latest workout only when
// multiple sets are candidates. Never infer execution order from weight.
async function lastSet(rows, id, get) {
  const latest = rows[0],
    workoutId = latest.workout_id;
  if (rows.filter((r) => r.workout_id === workoutId).length === 1) return record(latest, latest);
  if (!/^[\w-]{1,100}$/.test(workoutId)) return null;
  const workout = await get('workouts/' + workoutId);
  if (workout.id !== workoutId) return null;
  const byIndex = (a, b) => a.index - b.index;
  const sets = workout.exercises
    .filter((e) => e.exercise_template_id === id)
    .sort(byIndex)
    .flatMap((e) => e.sets.filter(completed).sort(byIndex));
  return sets.length ? record(sets.at(-1), latest) : null;
}

export async function readLift(id, get) {
  const [history, profile] = await Promise.all([
    get('exercise_history/' + id),
    get('user/info').catch(() => null), // Optional read-profile scope.
  ]);
  const preferred = profile?.data?.weight_unit;
  const unit = preferred === 'lbs' ? 'lb' : preferred === 'kg' ? 'kg' : null;
  if (!Array.isArray(history?.exercise_history)) throw Error('Invalid exercise history');
  const rows = history.exercise_history
    .filter((r) => r.exercise_template_id === id && completed(r) && Number.isFinite(stamp(r)))
    .sort((a, b) => stamp(b) - stamp(a));
  if (!rows.length) return { unit, pr: null, last: null };
  const best = rows.reduce((a, b) => (b.weight_kg > a.weight_kg ? b : a));
  const last = await lastSet(rows, id, get).catch(() => null);
  return { unit, pr: record(best, best), last };
}
