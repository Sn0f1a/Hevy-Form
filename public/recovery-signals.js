(() => {
  const hour = 3600000;
  const noticeLifetime = 14 * 24 * hour;
  const reviewWindow = 72 * hour;

  function recoveryContribution(exercise, groupWeight, ageHours) {
    const ordinary = exercise.sets * groupWeight * Math.pow(.5, ageHours / 24);
    const failure = Math.min(exercise.sets, exercise.failureSets || 0);
    if (!failure) return ordinary;
    const bonus = exercise.failureAfterVolume ? .5 : .25;
    const halfLife = exercise.failureAfterVolume ? 36 : 24;
    return ordinary + failure * groupWeight * bonus * Math.pow(.5, ageHours / halfLife);
  }

  function sessionSignals(history, templates, groups, now) {
    function exerciseWeight(exercise, group) {
      const template = templates.get(exercise.id);
      if (!template || group === undefined) return 0;
      if (groups[template.primary] === group) return 1;
      return template.secondary?.some(name => groups[name] === group) ? .5 : 0;
    }

    function groupSets(workout, group) {
      return (workout.exercises || []).reduce((total, exercise) =>
        total + exercise.sets * exerciseWeight(exercise, group), 0);
    }

    function followUp(workout, exercise, group, at) {
      const laterSessions = history.filter(later => Date.parse(later.date) > at);
      if (exercise.id && exercise.volume?.amount > 0) {
        for (const later of laterSessions) {
          const comparable = later.exercises.filter(item =>
            item.id === exercise.id && item.volume?.unit === exercise.volume.unit);
          if (!comparable.length) continue;
          const amount = comparable.reduce((total, item) => total + item.volume.amount, 0);
          if (amount < .85 * exercise.volume.amount) return "lower";
          return Date.parse(later.date) - at <= reviewWindow ? "early" : "resolved";
        }
      }

      const initialGroupSets = groupSets(workout, group);
      for (const later of laterSessions) {
        const laterGroupSets = groupSets(later, group);
        if (!laterGroupSets || !initialGroupSets) continue;
        if (laterGroupSets < initialGroupSets) return "lowerSets";
        if (Date.parse(later.date) - at <= reviewWindow) return "earlySets";
      }
      return "reported";
    }

    const signals = [];
    for (const workout of history) {
      const at = Date.parse(workout.date);
      if (now - at >= noticeLifetime) break;
      for (const exercise of workout.exercises || []) {
        const isReport = Boolean(exercise.note);
        if (!isReport && (!exercise.performanceDrop || now - at >= reviewWindow)) continue;
        const explicitGroup = groups[exercise.note?.area];
        const group = explicitGroup ?? groups[templates.get(exercise.id)?.primary];
        const status = isReport ? followUp(workout, exercise, group, at) : "checkIn";
        if (status === "resolved") continue;
        signals.push({
          key: JSON.stringify([workout.id, exercise.index ?? exercise.id, isReport ? "note" : "reps"]),
          workoutId: workout.id, title: workout.title || "Workout", date: workout.date,
          exercise: exercise.name || "Exercise", group, explicitGroup: explicitGroup !== undefined,
          status, drop: exercise.performanceDrop
        });
      }
    }
    return signals;
  }

  globalThis.hformRecovery = { recoveryContribution, sessionSignals };
})();
