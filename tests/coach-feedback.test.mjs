import test from 'node:test';
import assert from 'node:assert/strict';
import {coachFeedback} from '../public/coach-feedback.mjs';
import {holdMetrics,timeCoverage} from '../public/coach-counter.mjs';
import {makeRunner,cycles,series} from './coach-fixtures.mjs';

const run=await makeRunner();
const rep=(i,travel=90)=>({start:i*2,at:i*2+.6,end:i*2+1.3,travel,extreme:170-travel});
const three=()=>[rep(0),rep(1),rep(2)];
const assess=data=>coachFeedback({key:'push',metric:'elbow',frames:[],coverage:100,rows:three(),...data});

test('Range evidence points to the reported rep, including a non-final example',()=>{
  const rows=[80,86,82,84,86,82,48,53,60].map((x,i)=>rep(i,x));
  const result=assess({rows});
  assert.deepEqual(result.evidence,[{type:'range-change',early:82,late:53,from:3,to:8,time:14.6}]);
  assert.match(result.why,/82° on rep 3 to 53° on rep 8/);
  assert.equal(result.moment,rows[7].at);
});
test('Timing distinguishes a slower ascent, a slower pull and a change to the whole rep',()=>{
  const rows=three();
  rows[2].end+=.65;
  const ascent=assess({rows,key:'back',metric:'knee'});
  assert.equal(ascent.evidence[0].type,'lifting-phase');
  assert.match(ascent.why,/ascent/);
  assert.equal(assess({rows,key:'pull'}).evidence[0].type,'timing');
  rows[2].at+=.65;
  assert.equal(assess({rows,key:'pull'}).evidence[0].type,'lifting-phase');
});
test('Bench wrist proxy needs a measured torso and a common side',()=>{
  const rows=three().map((r,i)=>({...r,path:[0,.34,.01][i],side:0}));
  const bench=()=>assess({rows,key:'bench'}).evidence[0];
  assert.equal(bench().type,'wrist-path');
  assert.equal(bench().time,rows[1].at);
  rows[1].side=1;
  assert.notEqual(bench().type,'wrist-path');
  rows[1].side=0;
  rows[2].path=NaN;
  assert.notEqual(bench().type,'wrist-path');
});
test('Scattered points, switches and disputed observations do not constitute a sustained hip drop',()=>{
  const frames=Array.from({length:14},(_,i)=>({m:{line:25},scope:'body',t:i/10,issue:'hip_low',side:0}));
  const rows=[rep(0)];
  for(const perturb of [{issue:null},{side:1},{dispute:true},{scope:'torso-thigh'}]){
    const f=frames.map((x,i)=>i%3===2?{...x,...perturb}:x);
    assert.notEqual(assess({frames:f,rows}).evidence[0].type,'alignment');
  }
  const cue=assess({frames,rows});
  assert.equal(cue.evidence[0].issue,'hip_low');
  assert.equal(cue.moment,.7);
});
test('No set comparison below coverage floor or across interrupted reps',()=>{
  const rows=[rep(0),rep(1),rep(2,50)];
  assert.equal(assess({rows,coverage:69}).limited,true);
  rows[1].uncertain=true;
  const result=assess({rows});
  assert.equal(result.evidence[0].type,'turn');
  assert.match(result.limits.join(' '),/interrupted/);
  rows.forEach(r=>r.uncertain=true);
  assert.equal(assess({rows}).moment,null);
});
test('A possible partial may be replayed without any counted reps',()=>{
  const data=run('Bodyweight squat',cycles(12,{kind:'squat',turn:134,reps:1}));
  assert.equal(data.rows.length,0);
  const c=assess({...data,key:'squat',metric:'knee'});
  assert.equal(c.moment,data.partials[0].at);
  assert.equal(c.evidence[0].reference,null);
  assert.equal(assess({...data,key:'squat',metric:'knee',coverage:25}).moment,null);
  const lost=run('Bodyweight squat',cycles(12,{kind:'squat',turn:134,reps:1}).map((s,i)=>i===14?{t:s.t,p:null}:s));
  assert.equal(lost.partials.length,0);
});
test('Break cue is anchored to the last observed position and timing excludes lost frames',()=>{
  const good=Array(11).fill(0);
  const {rows,frames}=run('Forearm plank',series([...good,null,null,...good],'plank'));
  const timing=holdMetrics(rows,frames,'line');
  for(const [field,expected] of Object.entries({longest:1,span:2.3,valid:2,spread:0})){
    assert.ok(Math.abs(timing[field]-expected)<.001,field);
  }
  const c=assess({rows,frames,key:'plank',metric:'line',timing,coverage:timeCoverage(frames,2.3)});
  assert.equal(c.moment,1);
  assert.equal(c.evidence[0].reason,'tracking');
  assert.match(c.good,/2.0 s in total/);
});
test('An unexplained pause resets the looser margin for continuing a hold',()=>{
  const good=Array(11).fill(0),drift=Array(10).fill(19);
  const {rows}=run('Forearm plank',series([...good,...drift],'plank').map((s,i)=>i<11?s:{...s,t:s.t+2}));
  assert.equal(rows.length,1);
  assert.equal(rows[0].reason,'tracking');
  assert.equal(rows[0].end,1);
});
test('A visible straight arm distinguishes the high plank from the forearm plank',()=>{
  const holds=Array(20).fill(0);
  for(const [name,kind] of [['High plank','plank'],['Forearm plank','high']]){
    const {rows,frames}=run(name,series(holds,kind));
    assert.equal(rows.length,0,name);
    const cue=assess({rows,frames,timing:holdMetrics(rows,frames,'line'),key:'plank',metric:'line'});
    assert.equal(cue.limited,true);
    assert.match(cue.headline,/variation/);
  }
});
test('Cropped wrist limits the arm claim and a switched lower reference suppresses angle spread',()=>{
  const samples=series(Array(25).fill(0),'plank');
  for(const [i,{p}] of samples.entries()){
    p[2]=[NaN,NaN];
    if(i>10)p[5]=[NaN,NaN];
  }
  const {rows,frames}=run('Forearm plank',samples);
  assert.equal(rows.length,1);
  const timing=holdMetrics(rows,frames,'line');
  assert.equal(timing.spread,null);
  const cue=assess({rows,frames,timing,key:'plank',metric:'line'});
  assert.match(cue.limits.join(' '),/elbow angle/);
});
