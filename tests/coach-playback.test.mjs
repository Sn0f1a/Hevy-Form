import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewWindow,intervalsFor,phasesFor,currentEvent} from '../public/coach-playback.mjs';

const rep={start:1,at:1.75,end:2.5,steps:[[1,'Lower'],[1.75,'Press phase begins'],[2.5,'Return to start']]};
test('Chronological intervals preserve counted indices and leave original reports untouched',()=>{
 const partial={start:.1,at:.35,end:.7};
 const items=intervalsFor([rep],[partial],false);
 assert.deepEqual(items.map(i=>i.label),['Partial 1','Rep 1']);
 assert.equal(items[1].index,0);
 assert.equal(rep.index,undefined);
 assert.equal(intervalsFor([rep],[],true)[0].label,'Hold 1');
});
test('Phase replays stop on the next boundary and skip interrupted reps',()=>{
 const result=phasesFor([rep,{...rep,uncertain:true}]);
 assert.deepEqual(result.map(p=>[p.start,p.end,p.label]),[[1,1.75,'Lower'],[1.75,2.5,'Press']]);
 assert.deepEqual(reviewWindow(1.75,9,rep,result[1]),{at:1.75,start:1.75,end:2.5});
});
test('Review clips clamp at both ends, preserving the exact observation time',()=>{
 assert.deepEqual(reviewWindow(0,9),{at:0,start:0,end:1.25});
 assert.deepEqual(reviewWindow(9,9),{at:9,start:7.75,end:9});
 assert.deepEqual(reviewWindow(1.75,9,rep),{at:1.75,start:1,end:2.5});
});
test('Active observation follows seeking in either direction and duplicate timestamps',()=>{
 const ts=[.5,.9,2,2,4.2];
 assert.deepEqual([.2,.5,2,7,1].map(t=>currentEvent(ts,t)),[-1,0,3,4,1]);
 assert.equal(currentEvent([],4),-1);
});
