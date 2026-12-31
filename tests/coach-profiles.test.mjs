import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import '../public/coach-profiles.js';
import '../public/exercise-names.js';

const {groups,tracked,get,support}=globalThis.hfCoachProfiles;
const names=groups.flatMap(([, ,list])=>list.split('|'));
const entries=names.map(get);
test('The catalogue and player share all local profiles without promoting variants',()=>{
 assert.equal(entries.length,68);
 assert.equal(new Set(entries.map(p=>p.id)).size,68);
 assert.equal(new Set(entries.map(p=>p.family)).size,24);
 assert.equal(entries.filter(p=>p.movement==='hold').length,15);
 assert.equal(entries.filter(p=>p.validation==='basic').length,61);
 assert.equal(tracked.length,7);
 for(const name of names){
  const p=get(name);
  assert.equal(p.id,'local:'+name);
  assert.equal(p.validation,tracked.includes(name)?'experimental':'basic');
  assert.ok(p.required.length>=3&&p.required.every(i=>i>=0&&i<6));
  assert.ok(p.guide&&p.confidence>0&&p.confidence<=1);
  assert.ok(['front','side'].includes(p.camera));
  if(p.movement==='hold')assert.equal(typeof p.holdTest,'function');
  else assert.notEqual(p.peak,p.base);
 }
 for(const file of ['coach-v4322.html','motion-v4322.html']){
  const page=readFileSync(new URL('../public/'+file,import.meta.url),'utf8');
  assert.ok(page.includes('src="/coach-profiles.js?'));
  assert.ok(!page.includes('Diamond push-up|Wide push-up'));
 }
});
test('IDs, required joints and support are independent from 3D assets or template names',()=>{
 assert.equal(get('Side plank').camera,'front');
 assert.equal(get('Forearm plank').kneeFallback,true);
 assert.deepEqual(get('Bench press (barbell)').required,[0,1,2]);
 assert.deepEqual(get('Assisted pull-up').equipment,['bar','band']);
 const {match}=hfNames.catalogFor(entries.map(p=>({id:p.id,title:p.name,profile:p.name})));
 const row=match({title:'Squat (Bodyweight)',id:'remote-1'});
 assert.equal(row.id,'remote-1');
 assert.equal(support(row.profile),'experimental');
 assert.equal(support(match({title:'Push-up',custom:true}).profile),'unsupported');
 assert.equal(support('Deadlift (barbell)'),'unsupported');
 assert.equal(support('constructor'),'unsupported');
 assert.equal(support('Chin-up'),'basic');
});
