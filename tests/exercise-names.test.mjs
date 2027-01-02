import test from 'node:test';
import assert from 'node:assert/strict';
import '../public/exercise-names.js';

const { catalogFor, display } = globalThis.hfNames;
const local = [
  'Bodyweight squat',
  'Assisted pull-up',
  'Weighted pull-up',
  'Biceps curl (dumbbell)',
  'Reverse biceps curl (dumbbell)',
  'Cable biceps curl',
  'Bench press (barbell)',
  'Bench press (smith machine)',
].map((profile, i) => ({
  id: 'local:' + profile,
  title: profile,
  ...(i >= 3 ? { preview: profile } : { profile }),
}));
const { match, combine } = catalogFor(local);
test('only a matching custom template can be chosen, with its own ID and load type', () => {
  const model = 'Kettlebell deadlift';
  const { loadOptions } = catalogFor([{ title: model, preview: model }]);
  const custom = { id: 'my-lift', title: 'Deadlift (Kettlebell)', custom: true,
    type: 'weight_reps', equipment: 'kettlebell' };
  const library = [custom, { ...custom, custom: false }, { ...custom, type: 'duration' },
    { ...custom, equipment: 'barbell' }, { ...custom, title: 'Kettlebell Swing' }];
  assert.deepEqual(loadOptions(library, model, 'kettlebell'), [custom]);
  assert.deepEqual(loadOptions(library, 'Deadlift (Barbell)', 'barbell'), []);
  assert.equal(custom.preview, undefined);
});
test('standard template replaces the duplicate squat, retaining the remote ID and existing Motion key', () => {
  const results = combine([match({ id: 'A', title: 'Squat (Bodyweight)' })]).filter(
    (item) => item.title === 'Squat (Bodyweight)',
  );
  assert.equal(results.length, 1);
  assert.equal(results[0].id, 'A');
  assert.equal(results[0].profile, 'Bodyweight squat');
  assert.equal(display('Bodyweight squat'), 'Squat (Bodyweight)');
  assert.equal(match({ title: 'Squat (Bodyweight)', custom: true }).profile, undefined);
});
test('Hevy machine assistance, bands, weights, elbow flexion and equipment are separate identities', () => {
  assert.equal(match({ title: 'Pull Up (Assisted)', equipment: 'machine' }).profile, undefined);
  assert.equal(match({ title: 'Pull Up (Band)' }).profile, 'Assisted pull-up');
  assert.equal(match({ title: 'Pull Up (Weighted)' }).profile, 'Weighted pull-up');
  assert.equal(match({ title: 'Bicep Curl (Dumbbell)' }).preview, 'Biceps curl (dumbbell)');
  assert.equal(match({ title: 'Reverse Curl (Dumbbell)' }).preview, 'Reverse biceps curl (dumbbell)');
  assert.equal(match({ title: 'Bicep Curl (Cable)' }).preview, 'Cable biceps curl');
  assert.equal(match({ title: 'Bench Press (Smith Machine)' }).preview, 'Bench press (smith machine)');
  assert.equal(match({ title: 'Bench Press (Dumbbell)' }).preview, undefined);
});
test('old and new squat aliases collapse, but a custom workout name stays untouched', () => {
  const library = [
    match({ id: 'B', title: 'Bodyweight Squat' }),
    match({ id: 'A', title: 'Squat (Bodyweight)' }),
    match({ id: 'C', title: 'Bodyweight Squat', custom: true }),
  ];
  assert.deepEqual(
    combine(library)
      .filter((x) => x.profile === 'Bodyweight squat' || x.custom)
      .map((x) => x.id),
    ['A', 'C'],
  );
  assert.equal(library[0].id, 'B');
  assert.equal(match({ title: 'Bench Press', equipment: 'barbell' }).preview, 'Bench press (barbell)');
  assert.equal(match({ title: 'Bench Press (Barbell)', equipment: 'dumbbell' }).preview, undefined);
});

test('Anatomy Lab opens only for the two exact standing dumbbell curls', () => {
  const { anatomyMode } = globalThis.hfNames;
  for (const [id, mode] of [['37FCC2BB','curl'],['7E3BC8B6','hammer'],
    ['local:Biceps curl (dumbbell)','curl'],['local:Hammer curl (dumbbell)','hammer']]) {
    assert.equal(anatomyMode({ id, equipment:'dumbbell' }), mode);
    assert.equal(anatomyMode({ id, custom:true }), null);
    assert.equal(anatomyMode({ id, equipment:'barbell' }), null);
  }
  for (const id of ['C01F58D1','FAB6EB2F','A5AC6449','local:Reverse biceps curl (dumbbell)','unknown'])
    assert.equal(anatomyMode({ id, title:'Hammer Curl (Dumbbell)' }), null);
});
