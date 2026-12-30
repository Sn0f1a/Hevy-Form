import test from "node:test";
import assert from "node:assert/strict";
import { summarizeWorkout } from "../lib/hevy-recovery.js";
import "../public/recovery-signals.js";

const { recoveryContribution, sessionSignals } = globalThis.hformRecovery;
const now = Date.parse("2026-07-14T12:00:00Z");
const hour = 3600000;
const templates = new Map([
  ["bench", { primary: "chest", secondary: ["shoulders"] }],
  ["press", { primary: "shoulders", secondary: [] }]
]);
const groups = { chest: 0, shoulders: 1 };

const set = (reps, type = "normal", weight_kg = 120) => ({ type, reps, weight_kg });
const exercise = (id, sets, notes) => ({
  exercise_template_id: id, title: id === "bench" ? "Bench Press" : "Shoulder Press", sets, notes
});
const workout = (id, hoursAgo, exercises, description) => summarizeWorkout({
  id, title: "Push day", start_time: new Date(now - hoursAgo * hour).toISOString(),
  exercises, description
});
const signals = (...history) => sessionSignals(history, templates, groups, now);

test("failure after working volume increases only the recovery estimate", () => {
  const logged = workout("one", 0, [exercise("bench", [
    set(15, "warmup"), set(12), set(10), set(2, "failure")
  ])]).exercises[0];
  assert.equal(logged.sets, 3);
  assert.equal(logged.failureSets, 1);
  assert.equal(logged.lateFailureSets, 1);
  assert.equal(recoveryContribution(logged, 1, 0), 3.5);
  assert.equal(recoveryContribution(logged, .5, 36) - recoveryContribution({ sets: 3 }, .5, 36), .125);
  assert.equal(recoveryContribution({ sets: 3, failureSets: 1 }, 1, 0), 3.25);
  assert.equal(recoveryContribution({ sets: 3 }, 1, 24), 1.5);
});

test("notes produce scoped signals without returning raw notes", () => {
  const current = workout("report", 24, [
    exercise("bench", [set(12)], "Jag har skadat min axel."),
    exercise("press", [set(8)], "I did not injure my shoulder.")
  ]);
  assert.equal(current.exercises[0].note.area, "shoulders");
  assert.equal(current.exercises[1].note, null);
  assert.equal(JSON.stringify(current).includes("Jag har skadat"), false);
  assert.equal(signals(current)[0].group, 1);
  assert.equal(signals(current)[0].status, "reported");

  const fromDescription = workout("description", 24, [
    exercise("bench", [set(12)]), exercise("press", [set(8)])
  ], "I injured my shoulder during Bench Press.");
  assert.equal(fromDescription.exercises[0].note.area, "shoulders");
  assert.equal(fromDescription.exercises[1].note, null);
});

test("a later lighter session changes the notice, while an early full session keeps it visible", () => {
  const original = workout("report", 48, [exercise("bench", [set(12), set(12)], "I hurt my shoulder.")]);
  const lighter = workout("lighter", 8, [exercise("bench", [set(10, "normal", 80)])]);
  const full = workout("full", 4, [exercise("bench", [set(12), set(12)])]);
  assert.equal(signals(lighter, original)[0].status, "lower");
  assert.equal(signals(full, lighter, original)[0].status, "early");

  const otherExercise = workout("other", 2, [exercise("press", [set(8), set(6)])]);
  assert.equal(signals(otherExercise, original)[0].status, "earlySets");
  assert.equal(signals(otherExercise, lighter, original)[0].status, "lower");

  const older = workout("older", 120, [exercise("bench", [set(12), set(12)], "I hurt my shoulder.")]);
  assert.deepEqual(signals(full, older), []);
  const expired = workout("expired", 14 * 24, [exercise("bench", [set(12)], "I hurt my shoulder.")]);
  assert.deepEqual(signals(expired), []);
});

test("a comparable terminal rep drop requests review for both normal and failure sets", () => {
  for (const type of ["normal", "failure"]) {
    const current = workout(type, 12, [exercise("bench", [set(12), set(2, type)])]);
    assert.deepEqual(current.exercises[0].performanceDrop, { before: 12, after: 2 });
    assert.equal(signals(current)[0].status, "checkIn");
  }
  assert.equal(workout("dropset", 0, [exercise("bench", [set(12), set(2, "dropset", 80)])]).exercises[0].performanceDrop, null);
  assert.equal(workout("changed load", 0, [exercise("bench", [set(12), set(2, "normal", 150)])]).exercises[0].performanceDrop, null);
  assert.equal(workout("continued", 0, [exercise("bench", [set(12), set(2)]), exercise("press", [set(8)])]).exercises[0].performanceDrop, null);
});

test("the larger failure bonus only applies to the qualifying sets", () => {
  const logged = workout("mixed", 0, [exercise("bench", [
    set(10, "failure"), set(10), set(4, "failure")
  ])]).exercises[0];
  assert.equal(logged.failureSets, 2);
  assert.equal(logged.lateFailureSets, 1);
  assert.equal(recoveryContribution(logged, 1, 0), 3.75);
});

test("comparison totals all matching blocks and identifies the follow-up workout", () => {
  const original = workout("first", 48, [
    exercise("bench", [set(12)], "Skadade höger axel"), exercise("bench", [set(12)])
  ]);
  const lighter = workout("later", 3, [exercise("bench", [set(12)])]);
  const [notice] = signals(lighter, original);
  assert.equal(notice.comparison.workoutId, "later");
  assert.equal(notice.comparison.before, 2880);
  assert.equal(notice.comparison.after, 1440);
  assert.equal(notice.status, "lower");
  assert.equal(notice.group, 1);
});

test("ignore hypothetical notes and check the last completed exercise", () => {
  const current = workout("end", 12, [
    exercise("bench", [set(12), set(2)], "If I hurt my shoulder, stop."),
    exercise("press", [], "Sträckte på mig.")
  ]);
  assert.deepEqual(signals(current).map(item => item.status), ["checkIn"]);
});

test('recognize localized discomfort, laterality and joint references without persisting text',async()=>{
 const {originalNote}=await import('../lib/hevy-recovery.js');
 for(const [text,area,side] of [['Jag skadade axeln.','shoulders',null],['Fick ont i vänster armbåge.','elbow','left'],['Sharp pain in my lower back.','lower_back',null],['Had to stop because of knee pain.','knee',null],['Me duele el hombro derecho.','shoulders','right'],['Douleur épaule gauche','shoulders','left'],['Schmerzen im Knie','knee',null],['Mi fa male il ginocchio','knee',null],['Dor no ombro','shoulders',null]]){
   const w={id:'w',exercises:[exercise('bench',[set(8)],text)]};
   const row=summarizeWorkout(w).exercises[0];
   assert.equal(row.note?.area,area,text);assert.equal(row.note.side,side);
   assert.equal(JSON.stringify(row).includes(text),false);
   assert.equal(originalNote([w],'w',0,'bench'),text);
   assert.equal(originalNote([w],'another',0,'bench'),null);
   assert.equal(originalNote([w],'w',0,'different'),null);
 }
});
test('ignore resolved, hypothetical and negative phrases, rest-pause and intentional reductions',()=>{
 for(const text of ['Axeln gör inte ont längre','Ingen smärta idag','Finally training pain-free','Previous injury has healed','No more pain in shoulder','Sin dolor de hombro','No me duele el hombro','If I feel pain in my knee','My friend has knee pain','Trained without shoulder pain']){
  assert.equal(workout('x',1,[exercise('bench',[set(8)],text)]).exercises[0].note,null,text);
 }
 for(const text of ['rest pause','myo-reps','intentional','Med flit']){
  assert.equal(workout('x',1,[exercise('bench',[set(10),set(2)],text)]).exercises[0].performanceDrop,null);
 }
});
test('prior comparisons require the same exercise and logged weight, never a timed set',()=>{
 const previous=workout('prior',120,[exercise('bench',[set(10),set(8)])]);
 const other=workout('other',50,[exercise('bench',[set(7,'normal',80)])]);
 const current=workout('current',1,[exercise('bench',[set(10),{...set(2,'failure'),rpe:10}])]);
 const signal=signals(current,other,previous)[0];
 assert.equal(signal.previous.reps,8);
 assert.equal(signal.context.rpe,10);
 assert.equal(signal.status,'checkIn');
 assert.equal(signals(current,other)[0].previous,null);
 assert.equal(workout('timer',1,[exercise('bench',[set(10),{...set(2),duration_seconds:12}])]).exercises[0].performanceDrop,null);
});
test('a joint mention is never projected onto the primary muscle of the exercise',()=>{
 const [signal]=signals(workout('w',1,[exercise('bench',[set(10)],'Fick ont i vänster armbåge')]));
 assert.equal(signal.note.area,'elbow');
 assert.equal(signal.group,undefined);
});
