// Canonical mass in the API and in memory is kg. Only convert at presentation.
(() => {
  'use strict';
  const kgPerLb = 0.45359237;
  const stock = {
    kg: [
      [25, 2.7],
      [20, 2.5],
      [15, 2.1],
      [10, 1.9],
      [5, 1.6],
      [2.5, 1.3],
      [1.25, 1],
      [0.5, 0.8],
      [0.25, 0.6],
    ],
    lb: [
      [55, 2.7],
      [45, 2.5],
      [35, 2.1],
      [25, 1.9],
      [10, 1.6],
      [5, 1.3],
      [2.5, 1],
      [1.25, 0.8],
    ],
  };
  const thickness = (weight, unit = 'kg') => stock[unit]?.find(([mass]) => mass === weight)?.[1];
  const convert = (kg, unit) => (unit === 'lb' ? kg / kgPerLb : kg);
  const kinds = new Map([
    ['Squat (barbell)', 'barbell'],
    ['Bench press (barbell)', 'barbell'],
    ['Squat (smith machine)', 'smith'],
    ['Bench press (smith machine)', 'smith'],
    ['Weighted pull-up', 'belt'],
    ['Weighted chin-up', 'belt'],
    ['Weighted dip', 'belt'],
    ['Chest dip (weighted)', 'belt'],
    ['Lateral raise (dumbbell)', 'dumbbell'],
    ['Front raise (dumbbell)', 'dumbbell'],
    ['Reverse fly (dumbbell)', 'dumbbell'],
    ['Biceps curl (dumbbell)', 'dumbbell'],
    ['Reverse biceps curl (dumbbell)', 'dumbbell'],
    ['Cable biceps curl', 'cable'],
    ['Reverse biceps curl (cable)', 'cable'],
    ['Kettlebell deadlift', 'kettlebell'],
  ]);
  const kindFor = (name) => kinds.get(name);
  // Dynamic programming in quarter-units. Minimize disc count, prefer matching 20s or 45s
  // (40 kg per side is 20 + 20, not 25 + 15). Reject impossible sleeve lengths.
  function pack(target, unit, space, compact = false) {
    const n = Math.round(target * 4);
    if (
      !stock[unit] ||
      !Number.isFinite(n) ||
      n < 0 ||
      Math.abs(target - n / 4) > 1e-8 ||
      target > (stock[unit][0][0] / stock[unit][0][1]) * space + 1e-8
    )
      return null;
    const standard = unit === 'kg' ? 20 : 45;
    const plans = [{ width: 0, count: 0, plate: 0 }];
    for (let i = 1; i <= n; i++) {
      let best;
      for (const [plate, width] of stock[unit]) {
        const previous = plans[i - plate * 4];
        if (!previous) continue;
        const nextWidth = previous.width + Math.round(width * 10);
        if (nextWidth > space * 10) continue;
        const count = previous.count + 1;
        if (
          !best ||
          (compact
            ? nextWidth < best.width
            : count < best.count || (count === best.count && i % (4 * standard) === 0 && plate === standard))
        )
          best = { width: nextWidth, count, plate };
      }
      plans[i] = best;
    }
    // If the preferred combination exceeds the sleeve, try the thinnest
    // combination before giving up. It may include more discs.
    if (!plans[n]) return compact ? null : pack(target, unit, space, true);
    const plates = [];
    for (let i = n; i > 0; i -= plans[i].plate * 4) plates.push(plans[i].plate);
    return plates.sort((a, b) => b - a);
  }
  function plan(kg, kind, unit = 'kg', options = {}) {
    if (
      !(kg > 0) ||
      !Number.isFinite(kg) ||
      !Object.hasOwn(stock, unit) ||
      !['barbell', 'smith', 'belt', 'dumbbell', 'kettlebell', 'cable'].includes(kind)
    )
      return null;
    const weight = convert(kg, unit) / (kind === 'dumbbell' && options.pair ? 2 : 1);
    const smith = kind === 'smith',
      belt = kind === 'belt',
      hasBar = kind === 'barbell' || smith;
    const bar = hasBar
      ? options.barKg != null
        ? convert(options.barKg, unit)
        : smith
          ? null
          : unit === 'lb'
            ? 45
            : 20
      : 0;
    const plates =
      bar == null || bar < 0
        ? null
        : hasBar
          ? pack((weight - bar) / 2, unit, 39)
          : belt
            ? pack(weight, unit, 9.5)
            : [];
    return { weight, kind, unit, bar, exact: plates !== null, plates: plates ?? [] };
  }
  globalThis.hfLoads = Object.freeze({ thickness, convert, plan, kindFor, kgPerLb });
})();
