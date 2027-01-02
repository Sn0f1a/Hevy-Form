// Display names and aliases never replace an internal motion ID or a Hevy ID.
(() => {
  'use strict';
  const key = (text) =>
    String(text)
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');
  const labels = {
    'Bodyweight squat': 'Squat (Bodyweight)',
    'Parallel bar dip': 'Dip (Parallel Bars)',
    'Weighted dip': 'Dip (Weighted)',
    'Straight bar dip': 'Dip (Straight Bar)',
    'Ring dip': 'Dip (Rings)',
    'Bench dip': 'Dip (Bench)',
    'Ring row': 'Row (Rings)',
    'Weighted pull-up': 'Pull-Up (Weighted)',
    'Weighted chin-up': 'Chin-Up (Weighted)',
    'Assisted pull-up': 'Pull-Up (Assisted)',
    'Pull Up (Assisted)': 'Pull-Up (Assisted Machine)',
    'Bar muscle-up (strict)': 'Strict Muscle-Up (Bar)',
    'Bar muscle-up (kipping)': 'Kipping Muscle-Up (Bar)',
    'Ring muscle-up': 'Muscle-Up (Rings)',
    'Archer push-up (one side)': 'Single-Side Archer Push-Up (Bodyweight)',
    'Kettlebell deadlift': 'Deadlift (Kettlebell)',
    'Cable biceps curl': 'Biceps Curl (Cable)',
    'Assisted pistol squat': 'Pistol Squat (Assisted)',
    'Box squat': 'Squat (Box)',
    'Feet-elevated row': 'Feet-Elevated Row (Bar)',
    'L-sit': 'L-Sit (Parallettes)',
    'Incline push-up': 'Incline Push-Up (Bench)',
    'Decline push-up': 'Decline Push-Up (Bench)',
    'Elevated pike push-up': 'Elevated Pike Push-Up (Bench)',
    'Hip thrust': 'Hip Thrust (Bodyweight)',
    'Bulgarian split squat': 'Bulgarian Split Squat (Bodyweight)',
  };
  const names = { none: 'Bodyweight', other: 'Other', resistance_band: 'Band', suspension: 'Suspension' };
  const barMoves = new Set([
    'Pull-up',
    'Chin-up',
    'Neutral grip pull-up',
    'Commando pull-up',
    'Australian pull-up',
    'Dead hang',
    'Active hang',
    'Hanging knee raise',
    'Hanging leg raise',
    'Hanging L-sit',
    'Toes to bar',
    'Front lever',
    'Back lever',
  ]);
  function title(text) {
    return text
      .replaceAll('_', ' ')
      .replace(/\b[a-z][a-z]*\b/gi, (part) =>
        /^(TRX|EZ|HIIT|V|L|T|Y|W|I|MMA|BJJ|BMX|MTB)$/.test(part)
          ? part
          : part[0].toUpperCase() + part.slice(1).toLowerCase(),
      )
      .replace(/\b(Pull|Chin|Push|Sit) Up\b/g, '$1-Up')
      .replace(/\bBicep Curl\b/g, 'Biceps Curl')
      .replace(/\bTo\b/g, 'to')
      .replace(/\bWith\b/g, 'with');
  }
  function display(name, equipment = 'none') {
    if (Object.hasOwn(labels, name)) return labels[name];
    const label = title(name);
    if (/\(.+\)$/.test(label)) return label;
    const eq = barMoves.has(name)
      ? 'Bar'
      : Object.hasOwn(names, equipment)
        ? names[equipment]
        : title(equipment || 'Bodyweight');
    return label + ' (' + eq + ')';
  }
  const aliases = {
    squatbodyweight: 'Bodyweight squat',
    plank: 'Forearm plank',
    pullupweighted: 'Weighted pull-up',
    chinupweighted: 'Weighted chin-up',
    tricepsdipweighted: 'Weighted dip',
    dipweighted: 'Weighted dip',
    ringdips: 'Ring dip',
    tricepsdip: 'Parallel bar dip',
    pullupband: 'Assisted pull-up',
    assistedpistolsquats: 'Assisted pistol squat',
    bicepcurldumbbell: 'Biceps curl (dumbbell)',
    bicepcurlcable: 'Cable biceps curl',
    bicepscurlcable: 'Cable biceps curl',
    reversecurldumbbell: 'Reverse biceps curl (dumbbell)',
    reversecurlcable: 'Reverse biceps curl (cable)',
    reardeltreverseflydumbbell: 'Reverse fly (dumbbell)',
    deadliftkettlebell: 'Kettlebell deadlift',
    lunge: 'Forward lunge',
    neutralgrippullup: 'Neutral grip pull-up',
  };
  function catalogFor(raw) {
    const byName = new Map(raw.map((item) => [key(item.title), item]));
    const all = raw.map((item) => ({
      ...item,
      originalTitle: item.title,
      title: display(item.title),
      group: /^(Walking lunge|Squat \(smith)/.test(item.title) ? 'Legs' : item.group,
      equipment: /smith machine/.test(item.title)
        ? 'machine'
        : /cable/i.test(item.title)
          ? 'cable'
          : item.equipment,
    }));
    function match(row) {
      // Preserve custom titles and never attach a standard lift to a custom ID.
      if (row.custom) return row;
      const nameKey = key(row.title);
      const equipment = row.equipment;
      const specific = ['barbell', 'kettlebell', 'dumbbell'].includes(equipment) ? nameKey + equipment : '';
      const local =
        byName.get(key(aliases[nameKey] || nameKey)) ||
        (specific && byName.get(key(aliases[specific] || specific)));
      const model = local?.profile || local?.preview;
      // Assistance via a machine is a different exercise from assistance by a band.
      const expected =
        model &&
        (model.match(/\((barbell|dumbbell)\)$/)?.[1] ||
          (/smith machine/.test(model) ? 'machine' : /Kettlebell/.test(model) ? 'kettlebell' : null));
      const linked =
        model &&
        !(model === 'Assisted pull-up' && equipment === 'machine') &&
        (!expected || !equipment || expected === equipment) &&
        !(row.type === 'bodyweight_assisted' && model !== 'Assisted pull-up');
      const originalTitle = row.title;
      const title = linked
        ? display(model)
        : nameKey === 'pullupassisted'
          ? 'Pull-Up (Assisted Machine)'
          : display(originalTitle, equipment || 'other');
      return {
        ...row,
        originalTitle,
        title,
        profile: linked ? local.profile : undefined,
        preview: linked ? local.preview : undefined,
        group: linked ? local.group : undefined,
      };
    }
    function combine(library) {
      const covered = new Set(library.filter((x) => !x.custom).map((x) => x.profile || x.preview || x.title));
      const remaining = all.filter((x) => !covered.has(x.profile || x.preview || x.title));
      // A few catalogues may expose both old and new names for the same
      // squat. Preserve both IDs in the source library and show the current one.
      const squat = library.filter((x) => !x.custom && x.profile === 'Bodyweight squat');
      const preferred = squat.find((x) => key(x.originalTitle) === 'squatbodyweight') || squat[0];
      return [...remaining, ...library.filter((x) => !squat.includes(x) || x === preferred)];
    }
    // Custom rows remain independent library entries. Offer only compatible
    // templates for an explicit, temporary choice in the load panel.
    function loadOptions(library, model, kind) {
      const expected = { cable: 'machine', smith: 'machine', belt: 'machine' }[kind] || kind;
      const type = kind === 'belt' ? 'bodyweight_weighted' : 'weight_reps';
      return library.filter((row) => {
        if (!row.custom || row.type !== type || row.equipment !== expected) return false;
        const candidate = match({ ...row, custom: false });
        return (candidate.profile || candidate.preview) === model;
      });
    }
    return { all, match, combine, loadOptions };
  }
  // The standing variations only. Never infer a grip from a translated title.
  function anatomyMode(item) {
    if (!item || item.custom || (item.equipment && item.equipment !== 'dumbbell')) return null;
    switch (item.id) {
      case '37FCC2BB':
      case 'local:Biceps curl (dumbbell)': return 'curl';
      case '7E3BC8B6':
      case 'local:Hammer curl (dumbbell)': return 'hammer';
      default: return null;
    }
  }
  globalThis.hfNames = Object.freeze({ display, catalogFor, anatomyMode });
})();
