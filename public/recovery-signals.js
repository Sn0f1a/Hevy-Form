(() => {
  const hour = 3600000;
  const noticeLifetime = 14 * 24 * hour;
  const reviewWindow = 72 * hour;

  function recoveryContribution(exercise, groupWeight, ageHours) {
    const ordinary = exercise.sets * groupWeight * Math.pow(.5, ageHours / 24);
    const failure = Math.min(exercise.sets, exercise.failureSets || 0);
    if (!failure) return ordinary;
    const late = Math.min(failure, exercise.lateFailureSets ?? (exercise.failureAfterVolume ? failure : 0));
    const earlyBonus = (failure - late) * .25 * Math.pow(.5, ageHours / 24);
    const lateBonus = late * .5 * Math.pow(.5, ageHours / 36);
    return ordinary + groupWeight * (earlyBonus + lateBonus);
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

    function compare(later, at, before, after, unit) {
      const byGroup = unit === "sets";
      const lower = after < before * (byGroup ? 1 : .85);
      let status = "resolved";
      if (lower) status = byGroup ? "lowerSets" : "lower";
      else if (Date.parse(later.date) - at <= reviewWindow) status = byGroup ? "earlySets" : "early";
      return {
        status, before, after, unit,
        workoutId: later.id, date: later.date, title: later.title || "Workout"
      };
    }

    function followUp(workout, exercise, group, at) {
      const laterSessions = history.filter(later => Date.parse(later.date) > at);
      if (exercise.id && exercise.volume?.amount > 0) {
        const unit = exercise.volume.unit;
        function exerciseVolume(session) {
          const matching = session.exercises.filter(item => item.id === exercise.id && item.sets > 0);
          if (!matching.length || matching.some(item => item.volume?.unit !== unit)) return null;
          return matching.reduce((total, item) => total + item.volume.amount, 0);
        }
        const original = exerciseVolume(workout);
        if (original) {
          for (const later of laterSessions) {
            const amount = exerciseVolume(later);
            if (amount) return compare(later, at, original, amount, unit);
          }
        }
      }
      const initialGroupSets = groupSets(workout, group);
      if (initialGroupSets) {
        for (const later of laterSessions) {
          const amount = groupSets(later, group);
          if (amount) return compare(later, at, initialGroupSets, amount, "sets");
        }
      }
      return null;
    }

    function previousFinish(exercise,at){
      if(!exercise.performanceDrop||!exercise.id||!exercise.finalWork)return null;
      for(const row of history){
        if(Date.parse(row.date)>=at)continue;
        const matching=row.exercises?.filter(x=>x.id===exercise.id&&x.sets>0);
        if(matching?.length!==1)continue;
        const last=matching[0].finalWork;
        if(!last||last.weight===null||last.weight!==exercise.finalWork.weight)continue;
        return {date:row.date,reps:last.reps};
      }
      return null;
    }
    const signals = [];
    for (const workout of history) {
      const at = Date.parse(workout.date);
      if (now - at >= noticeLifetime) break;
      for (const exercise of workout.exercises || []) {
        const isReport = Boolean(exercise.note);
        if (!isReport && (!exercise.performanceDrop || now - at >= reviewWindow)) continue;
        const explicitGroup = groups[exercise.note?.area];
        const group = exercise.note?.area || exercise.note?.ambiguous
          ? explicitGroup : groups[templates.get(exercise.id)?.primary];
        const comparison = isReport ? followUp(workout, exercise, group, at) : null;
        const status = isReport ? comparison?.status ?? "reported" : "checkIn";
        if (status === "resolved") continue;
        signals.push({
          key: JSON.stringify([workout.id, exercise.index ?? exercise.id, isReport ? "note" : "reps"]),
          workoutId: workout.id, title: workout.title || "Workout", date: workout.date,
          exercise: exercise.name || "Exercise", group, explicitGroup: explicitGroup !== undefined,
          status, comparison, drop: exercise.performanceDrop, context:exercise.dropContext, previous:previousFinish(exercise,at),
          note:exercise.note, page:workout.page, index:exercise.index, template:exercise.id
        });
      }
    }
    return signals;
  }

  globalThis.hformRecovery = { recoveryContribution, sessionSignals };
})();
