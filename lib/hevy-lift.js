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
function latestIndexed(items) {
  if (items.length < 2) return items[0];
  const indexes = items.map((item) => item.index);
  if (indexes.some((i) => !Number.isSafeInteger(i) || i < 0) || new Set(indexes).size !== items.length)
    return null;
  return items.reduce((a, b) => (a.index > b.index ? a : b));
}

async function lastSet(rows, id, get) {
  const latest = rows[0],
    workoutId = latest.workout_id;
  const candidates = rows.filter((r) => r.workout_id === workoutId);
  if (candidates.length === 1) return record(latest, latest);
  if (!/^[\w-]{1,100}$/.test(workoutId)) return null;
  const workout = await get('workouts/' + workoutId);
  if (workout.id !== workoutId) return null;
  const exercise = latestIndexed(
    workout.exercises.filter((e) => e.exercise_template_id === id && e.sets.some(completed)),
  );
  if (!exercise) return null;
  const last = latestIndexed(exercise.sets.filter(completed));
  // The workout may have been edited between these two reads.
  if (!last || !candidates.some((r) => r.weight_kg === last.weight_kg && r.reps === last.reps)) return null;
  return record(last, latest);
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
