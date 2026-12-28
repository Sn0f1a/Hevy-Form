import test from 'node:test';
import assert from 'node:assert/strict';
import '../public/exercise-names.js';

const {catalogFor,display} = globalThis.hfNames;
const local = ['Bodyweight squat','Assisted pull-up','Weighted pull-up','Biceps curl (dumbbell)',
  'Reverse biceps curl (dumbbell)','Cable biceps curl','Bench press (barbell)','Bench press (smith machine)']
  .map((profile,i)=>({id:'local:'+profile,title:profile,...(i>=3?{preview:profile}:{profile})}));
const {match,combine}=catalogFor(local);
test('standard template replaces the duplicate squat, retaining the remote ID and existing Motion key',()=>{
  const results=combine([match({id:'A',title:'Squat (Bodyweight)'})]).filter(item=>item.title==='Squat (Bodyweight)');
  assert.equal(results.length,1);
  assert.equal(results[0].id,'A');
  assert.equal(results[0].profile,'Bodyweight squat');
  assert.equal(display('Bodyweight squat'),'Squat (Bodyweight)');
  assert.equal(match({title:'Squat (Bodyweight)',custom:true}).profile,undefined);
});
test('Hevy machine assistance, bands, weights, elbow flexion and equipment are separate identities',()=>{
  assert.equal(match({title:'Pull Up (Assisted)',equipment:'machine'}).profile,undefined);
  assert.equal(match({title:'Pull Up (Band)'}).profile,'Assisted pull-up');
  assert.equal(match({title:'Pull Up (Weighted)'}).profile,'Weighted pull-up');
  assert.equal(match({title:'Bicep Curl (Dumbbell)'}).preview,'Biceps curl (dumbbell)');
  assert.equal(match({title:'Reverse Curl (Dumbbell)'}).preview,'Reverse biceps curl (dumbbell)');
  assert.equal(match({title:'Bicep Curl (Cable)'}).preview,'Cable biceps curl');
  assert.equal(match({title:'Bench Press (Smith Machine)'}).preview,'Bench press (smith machine)');
  assert.equal(match({title:'Bench Press (Dumbbell)'}).preview,undefined);
});
