const injuryReport = /(?:\b(?:i\s+(?:(?:think\s+i|might have|may have|have)\s+)?(?:injured|hurt|strained|sprained|pulled|tore)\s+my|i\s+(?:got injured|hurt myself|injured myself)|jag\s+fick\s+en\s+skada)\b|(?:^\s*|\bjag\s+)(?:har\s+)?(?:skadade|skadat|sträckte|sträckt|stukade|stukat)\s+(?:mig|min|mitt|mina|axeln|ryggen|knät|vaden)\b)/iu;
const briefReport = /^(?:(?:just |possibly )?(?:hurt|injured|strained|sprained|pulled|tore) (?:my |left |right )?(?:shoulder|chest|pec|back|lower back|biceps|triceps|quad|hamstring|calf|glute|knee|elbow|wrist)|(?:skadade|sträckte|stukade) (?:vänster |höger )?(?:axel|axeln|bröstet|ryggen|ländryggen|armen|benet|knät|knäet|vaden|låret|baksida lår|biceps|triceps|handleden|armbågen))(?![\p{L}])/iu;
const qualifiedReport = /\b(?:not|never|didn['’]t|don['’]t|no longer|previously|years ago|months ago|last year|if i|if you|recovered|healed|inte|ingen|om jag|läkt|aldrig|förut|förra året|månader sedan)\b/iu;
const symptom = /(?:^|[^\p{L}])(?:ont i|gör ont|smärta|smärtade|smärtor|värk i|högg till|pain|painful|hurts|aching|me duele|me dolió|dolor|schmerzen|tut weh|j.ai mal|douleur|mi fa male|dolore|dor no|dor na)(?![\p{L}])/iu;
const qualifiedSymptom = /(?:^|[^\p{L}])(?:not|never|no|none|without|doesn['’]?t|didn['’]?t|isn['’]?t|wasn['’]?t|used to|previous|old|last week|history of|gone|resolved|pain[- ]?free|if|avoid|prevent|worry|someone|client|friend|his|her|ingen|inget|inga|inte|ej|utan|borta|förra|tidigare|gammal|om|risk|undvika|kompis|hans|hennes|sin dolor|ya no|nunca|antes|anterior|pas de|plus de|sans|kein[e]?|nicht|ohne|non|senza|sem|não)(?![\p{L}])/iu;
const bodyParts = [
  ["shoulders",/axel|axlar|shoulder|hombro|épaule|schulter|spalla|ombro/iu],
  ["lower_back",/ländrygg|lower back|low back|lumbar|bas du dos|unterer rücken/iu],
  ["upper_back",/övre ryggen|upper back/iu],
  ["chest",/bröst|chest|pectoral|pecho/iu],
  ["biceps",/biceps|bíceps/iu],["triceps",/triceps|tríceps/iu],
  ["hamstrings",/hamstring|baksida lår/iu],["quadriceps",/quad|framsida lår/iu],
  ["calves",/calf|calves|vaden/iu],["glutes",/glute|sätesmuskel/iu],
  ["elbow",/armbåg|elbow|codo|coude|ellenbogen|gomito|cotovelo/iu],
  ["knee",/knä|knee|rodilla|genou|knie|ginocchio|joelho/iu],
  ["wrist",/handled|wrist|muñeca|poignet|handgelenk/iu],
  ["ankle",/fotled|ankel|ankle|tobillo|cheville/iu],
  ["hip",/höft|\bhip\b|cadera|hanche/iu],["back",/\bback\b|ryggen|espalda/iu]
];

function noteSignal(note, exerciseTitle) {
  if(typeof note!=='string')return null;
  const title=exerciseTitle?.trim().toLowerCase();
  for(const clause of note.slice(0,4000).split(/[.!?;\n]+/)){
    const phrase=clause.trim().toLowerCase();
    if(exerciseTitle!==undefined&&(!title||!phrase.includes(title)))continue;
    const body=title?phrase.replace(title,''):phrase;
    if(qualifiedReport.test(body)||qualifiedSymptom.test(body.replace(/\bdor no\b/gu,'dor'))||/\b(?:free of pain|pain has stopped|no pain|pain is gone|to failure without)\b/i.test(body))continue;
    const injured=injuryReport.test(phrase)||briefReport.test(phrase);
    if(!injured&&!symptom.test(body))continue;
    if(/(?:pain|smärta|ont).{0,30}(?:went away|cleared up|försvann|släppte)|no longer|has healed|last year/iu.test(body))continue;
    const matches=bodyParts.filter(([,pattern])=>pattern.test(body)).map(([area])=>area);
    if(matches.includes('lower_back')||matches.includes('upper_back')){
      const generic=matches.indexOf('back');
      if(generic>=0)matches.splice(generic,1);
    }
    if(!injured&&!matches.length&&!/^(?:sharp pain|fick ont|gjorde ont|smärta|pain during)/iu.test(body))continue;
    const left=/vänster|\bleft\b|izquierd|gauche|links|sinistr|esquerd/iu.test(body);
    const right=/höger|\bright\b|derech|droit|rechts|destr|direit/iu.test(body);
    return {area:matches.length===1?matches[0]:null,side:left===right?null:left?'left':'right',
      kind:injured?'injury':'discomfort',ambiguous:matches.length>1};
  }
  return null;
}

function source(workout,exercise){
  const found=noteSignal(exercise.notes);
  if(found)return {signal:found,text:exercise.notes};
  for(const text of [workout.description,workout.notes]){
    const signal=noteSignal(text,String(exercise.title||''));
    if(signal)return {signal,text};
  }
  return null;
}

// A separate, explicit read rechecks the same user's page and exercise.
// Never include private text in the ordinary history response.
export function originalNote(items,id,index,template){
  const workout=items.find(w=>String(w.id)===id);
  const exercise=workout?.exercises?.[index];
  if(!exercise||String(exercise.exercise_template_id)!==template)return null;
  return source(workout,exercise)?.text.slice(0,4000)??null;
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
      const note = source(workout,exercise)?.signal ?? null;
      const trainingSets = sets.filter(set => set.type !== "dropset");
      const failureSets = trainingSets.filter(set => set.type === "failure").length;
      const lateFailureSets = trainingSets.filter((set, setIndex) => {
        if (set.type !== "failure") return false;
        return trainingSets.slice(0, setIndex).filter(prior =>
          Number(prior.reps) >= 5 && comparableWeight(prior, set, .3)).length >= 2;
      }).length;
      const finalSet = sets.at(-1), priorSet = sets.at(-2);
      const deliberate = /\b(?:rest[ -]?pause|drop[ -]?set|myo[ -]?reps?|intentional|avsiktligt|med flit|warm[ -]?up|uppvärmning)\b/iu.test(String(exercise.notes||'').slice(0,4000));
      const performanceDrop = !deliberate && index === lastExercise && priorSet && finalSet &&
        ["normal", "failure"].includes(finalSet.type) && ["normal", "failure"].includes(priorSet.type) &&
        ![priorSet,finalSet].some(set=>Number(set.duration_seconds)>0||Number(set.distance_meters)>0) &&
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
        failureSets, lateFailureSets, note, performanceDrop, volume,
        finalWork:!deliberate&&["normal","failure"].includes(finalSet?.type)&&Number(finalSet.reps)>0&&
          !(Number(finalSet.duration_seconds)>0||Number(finalSet.distance_meters)>0)
          ?{weight:measuredWeight(finalSet),reps:Number(finalSet.reps)}:null,
        dropContext:performanceDrop?{failure:finalSet.type==='failure',weight:measuredWeight(finalSet),
          rpe:typeof finalSet.rpe==='number'&&finalSet.rpe>=1&&finalSet.rpe<=10?finalSet.rpe:null}:null };
    })
  };
}
