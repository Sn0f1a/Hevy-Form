import test from 'node:test';
import assert from 'node:assert/strict';
import { readLift } from '../lib/hevy-lift.js';
import handler from '../api/lift.js';
import '../public/loads.js';
const { plan, thickness, kgPerLb } = globalThis.hfLoads;

test('plate examples, micro plates and complete sleeve bounds', () => {
  for (const [kg, plates] of [
    [100, [20, 20]],
    [120, [25, 25]],
    [135, [25, 25, 5, 2.5]],
    [22.5, [1.25]],
    [20, []],
  ])
    assert.deepEqual(plan(kg, 'barbell').plates, plates);
  for (const kg of [19, 22.43, 1000]) assert.equal(plan(kg, 'barbell').exact, false);
  for (const kg of [0, null, NaN, Infinity, -5]) assert.equal(plan(kg, 'barbell'), null);
  for (const unit of ['kg', 'lb'])
    for (const kind of ['barbell', 'belt']) {
      for (let i = 1; i <= 2000; i++) {
        const target = i * (unit === 'kg' ? 0.5 : 1.25);
        const load = plan(target * (unit === 'kg' ? 1 : kgPerLb), kind, unit);
        if (!load.exact) {
          assert.equal(load.plates.length, 0);
          continue;
        }
        const { plates, bar } = load;
        assert.deepEqual(
          [...plates].sort((a, b) => b - a),
          plates,
        );
        assert.equal(plates.reduce((sum, p) => sum + p, 0) * (kind === 'belt' ? 1 : 2) + bar, target);
        assert.ok(
          plates.reduce((sum, p) => sum + thickness(p, unit), 0) <= (kind === 'belt' ? 9.5 : 39) + 1e-8,
        );
      }
    }
});
test('equipment semantics, machine tare, per dumbbell and exact conversion', () => {
  assert.equal(plan(30, 'dumbbell').weight, 30);
  assert.equal(plan(30, 'dumbbell', 'kg', { pair: true }).weight, 15);
  assert.equal(plan(30, 'smith').exact, false);
  assert.deepEqual(plan(30, 'smith', 'kg', { barKg: 10 }).plates, [10]);
  assert.deepEqual(plan(30, 'smith', 'kg', { barKg: 0 }).plates, [15]);
  assert.deepEqual(plan(225 * kgPerLb, 'barbell', 'lb').plates, [45, 45]);
  assert.equal(plan(100, 'barbell', 'lb').exact, false);
  assert.deepEqual(plan(45, 'belt').plates, [25, 20]);
  assert.equal(plan(90, 'belt').exact, false);
});
const row = (weight_kg, reps, day, exercise_template_id = 'A') => ({
  weight_kg,
  reps,
  exercise_template_id,
  workout_id: 'w' + day,
  workout_title: 'Session ' + day,
  workout_end_time: '2025-02-0' + day + 'T13:00:00Z',
  set_type: 'normal',
});
test('heaviest actual load and last indexed set stay within one template, with optional units', async () => {
  const results = {
    'exercise_history/A': {
      exercise_history: [
        row(200, 2, 2, 'other'),
        row(500, 0, 7),
        row(100, 1, 1),
        row(85, 20, 2),
        row(70, 8, 2),
        row(null, 12, 4),
        row(-10, 6, 6),
      ],
    },
    'user/info': { data: { weight_unit: 'lbs', name: 'Private name' } },
    'workouts/w2': {
      id: 'w2',
      exercises: [
        {
          exercise_template_id: 'A',
          index: 1,
          sets: [
            { index: 1, weight_kg: 70, reps: 8, type: 'failure' },
            { index: 0, weight_kg: 85, reps: 20 },
          ],
        },
        { exercise_template_id: 'other', index: 2, sets: [{ index: 2, weight_kg: 500, reps: 10 }] },
      ],
    },
  };
  const get = async (path) => {
    if (!results[path]) throw Error('unavailable');
    return results[path];
  };
  const lift = await readLift('A', get);
  assert.equal(lift.unit, 'lb');
  assert.equal(lift.pr.kg, 100);
  assert.equal(lift.pr.id, 'w1');
  assert.equal(lift.last.kg, 70);
  assert.equal(lift.last.type, 'failure');
  assert.ok(!JSON.stringify(lift).includes('Private name'));
  delete results['user/info'];
  delete results['workouts/w2'];
  assert.equal((await readLift('A', get)).last, null);
  results['exercise_history/A'].exercise_history = [];
  assert.deepEqual(await readLift('A', get), { pr: null, last: null, unit: null });
});
test('Last requires an unambiguous order within the exact exercise and a matching history entry', async () => {
  const sets = [{ weight_kg: 50, reps: 6, index: 0 }, { weight_kg: 60, reps: 4, index: 1 }];
  const block = { index: 3, exercise_template_id: 'A', sets };
  const workout = { id: 'w1', exercises: [block, { ...block, index: 1, sets: [sets[0]] }] };
  const get = async (path) => path === 'workouts/w1' ? workout : {
    exercise_history: [row(60, 4, 1), row(50, 6, 1), row(50, 6, 1)],
  };
  assert.equal((await readLift('A', get)).last.kg, 60);
  block.index = 1;
  assert.equal((await readLift('A', get)).last, null);
  block.index = 3;
  for (const index of [0, -1, null, undefined]) {
    sets[1].index = index;
    const lift = await readLift('A', get);
    assert.equal(lift.last, null);
    assert.equal(lift.pr.kg, 60);
  }
  sets[1].index = 1;
  sets[1].weight_kg = 70;
  assert.equal((await readLift('A', get)).last, null);
});
test('the per-exercise route rejects path injection and unauthenticated access', async () => {
  for (const [id, status] of [
    ['../user/info', 400],
    [['a', 'b'], 400],
    ['A1BF', 401],
  ]) {
    const res = {
      setHeader(k, v) {
        this[k] = v;
      },
      status(code) {
        this.code = code;
        return this;
      },
      json() {},
    };
    await handler({ method: 'GET', query: { id }, headers: {} }, res);
    assert.equal(res.code, status);
    assert.equal(res['Cache-Control'], 'private, no-store');
  }
});
test('a narrow belt can require a different mix than the preferred combination', () => {
  const belt = plan(142.5 * kgPerLb, 'belt', 'lb');
  assert.equal(belt.exact, true);
  assert.equal(
    belt.plates.reduce((sum, w) => sum + w, 0),
    142.5,
  );
  assert.ok(belt.plates.reduce((sum, w) => sum + thickness(w, 'lb'), 0) <= 9.5 + 1e-8);
});
