import test from 'node:test';
import assert from 'node:assert/strict';
import {makeRunner,cycles,matrix,series,pose,landmarks} from './coach-fixtures.mjs';
import {timeCoverage} from '../public/coach-counter.mjs';
const run=await makeRunner();
const start=[170,170,170],rep=[148,125,105,90,90,110,132,150,166,170];
const replay=angles=>run('Push-up',series(angles)).rows;

test('Two cycles, pauses and a shallow preparation',()=>{
  const rows=replay([...start,160,169,...rep,...Array(24).fill(170),...rep]);
  assert.equal(rows.length,2);
  assert.ok(rows.every(r=>r.start<r.at&&r.at<r.end));
  assert.ok(rows[0].end<rows[1].start);
});
test('Partial, missing start, brief dropout, lost tracking and recovery',()=>{
  assert.equal(replay([...start,148,140,132,140,150,166]).length,0);
  assert.equal(replay(rep.slice(2)).length,0);
  const gap=n=>[...start,...rep.slice(0,5),...Array(n).fill(null),...rep.slice(5)];
  assert.equal(replay(gap(1)).length,1);
  assert.ok(replay(gap(1))[0].uncertain);
  assert.equal(replay(gap(6)).length,0);
  assert.equal(replay([...gap(6),...start,...rep]).length,1);
  const dropped=series([...start,...rep]);
  for(const sample of dropped.slice(7))sample.t+=1.2;
  assert.equal(run('Push-up',dropped).rows.length,0);
});
test('One angle spike cannot complete a cycle or split one at a false return',()=>{
  assert.equal(replay([...start,148,142,140,65,136,140,152,168,170]).length,0);
  assert.equal(replay([...start,...rep.slice(0,7),167,...rep]).length,1);
  const samples=series([...start,...rep]);
  assert.equal(run('Push-up',samples.flatMap(f=>[f,f,{...f,t:f.t-.1}])).rows.length,1);
});
test('Incomplete depth is reported separately from the counted reps and from small setup motion',()=>{
  for(const [name,kind,top,turn] of [
    ['Bodyweight squat','squat',174,134],['Push-up','push',170,130],
    ['Bench press (barbell)','bench',170,132],['Pull-up','pull',165,111],
    ['Glute bridge','bridge',116,142]
  ]){
    const sample=turn=>run(name,cycles(12,{top,turn,kind,reps:1}));
    const shallow=sample(turn);
    assert.equal(shallow.rows.length,0,name);
    assert.equal(shallow.partials.length,1,name);
    assert.equal(sample(top-6).partials.length,0,name);
  }
});
for(const [name,kind,top,turn] of matrix){
  test(name+' from side-view landmarks at 5–30 Hz',()=>{
    for(const hz of [5,6,8,10,12,15,24,30]){
      for(const seconds of [.95,1.35,2.4])for(const offset of [0,.45/hz,.84/hz]){
        const {rows,partials}=run(name,cycles(hz,{seconds,offset,kind,top,turn}));
        assert.equal(rows.length,2,JSON.stringify({name,hz,seconds,offset}));
        assert.equal(partials.length,0);
        for(const [i,r] of rows.entries()){
          assert.ok(Math.abs(r.at-(.5+offset+seconds*(i+.5)))<1/hz+.1);
          assert.ok(r.start<r.at&&r.at<r.end);
          if(kind==='squat')assert.ok(Number.isFinite(r.sq.bend));
        }
      }
    }
  });
}
test('Low confidence, out-of-frame joints and sustained disagreement do not count',()=>{
  for(const scenario of ['occluded','border','conflict','absent']){
    const samples=cycles(12,{tracked:false}).map(({t,p})=>{
      const points=landmarks(p,scenario==='conflict'?pose(170):null);
      if(scenario==='occluded')points[13].visibility=.2;
      if(scenario==='border')points[15].x=1.1;
      if(scenario==='absent')points[15].presence=.1;
      return {t,points};
    });
    const output=run('Push-up',samples);
    assert.equal(output.rows.length,0,scenario);
    if(scenario==='conflict')assert.ok(output.frames.some(f=>f.dispute));
  }
});
test('Usable opposite arm can track a cropped press, conflicting side change breaks it',()=>{
  const arm=cycles(12,{tracked:false,reps:1}).map(({p,t})=>({points:landmarks(null,p.slice(0,3)),t}));
  const cropped=run('Push-up',arm);
  assert.equal(cropped.rows.length,1);
  assert.ok(cropped.frames.every(f=>f.cropped&&!f.issue));
  const swap=series([...start,...rep]).map(({p,t},i)=>({
    t,points:i<8?landmarks(p):landmarks(null,pose(170))
  }));
  assert.equal(run('Push-up',swap).rows.length,0);
});
test('Muscle-up needs transition, press and sustained support',()=>{
  function highPull(angle,lift){
    // Wrist stays on a fixed bar. The elbow is one of two circle intersections.
    const wrist=[280,200],d=156*Math.sin(angle*Math.PI/360);
    const y=lift*100,x=Math.sqrt(d*d-y*y),h=Math.sqrt(78**2-d*d/4);
    const s=[280-x,200-y],e=[s[0]+x/2-y*h/d,s[1]+y/2+x*h/d];
    return [s,e,wrist,[s[0],s[1]+100],[s[0],s[1]+140],[s[0],s[1]+160]];
  }
  const pull=[[170,-1],[170,-1],[170,-1],[140,-.9],[100,-.5],[80,0],[82,.2],[120,.35],[150,.6],[160,.65],[166,.72]];
  const check=seq=>run('Bar muscle-up (strict)',seq.map(([x,y],i)=>({t:i/10,p:highPull(x,y)}))).rows;
  assert.equal(check(pull.slice(0,9)).length,0);
  const rows=check(pull);
  assert.equal(rows.length,1);
  assert.deepEqual(rows[0].steps.map(s=>s[1]),['Pull','Transition','Press','Support']);
});
test('Hold timer excludes tracking gaps and resumes without joining intervals',()=>{
  const good=Array(11).fill(0);
  for(const [name,kind] of [['Forearm plank','plank'],['High plank','high']]){
    const {rows}=run(name,series([...good,null,null,...good],kind));
    assert.equal(rows.length,2);
    assert.equal(rows[0].reason,'tracking');
    assert.ok(Math.abs(rows.reduce((n,r)=>n+r.end-r.start,0)-2)<1e-6);
    assert.equal(run(name,series([0,0,0,0,0],kind)).rows.length,0);
    const drift=run(name,series([...good,19,17,19,26,...good],kind)).rows;
    assert.equal(drift.length,2);
    assert.equal(drift[0].reason,'position');
    assert.equal(drift[0].end,1.3);
  }
});
test('Hold coverage includes missing elapsed time when the camera stalls',()=>{
  const {frames,rows}=run('Forearm plank',series(Array(22).fill(0),'plank').map((f,i)=>i<11?f:{...f,t:f.t+4}));
  assert.equal(rows.length,2);
  assert.ok(timeCoverage(frames,6.1)<45);
  assert.equal(timeCoverage([],2),0);
});

test('Static families track their own positions and ignore a lost view',()=>{
  const level=pose(0,'plank');
  const straight=[[110,180],[110,100],[110,20],...level.slice(3)];
  const handstand=[[250,300],[250,372],[250,444],[250,200],[250,120],[250,40]];
  const sit=[[110,100],[110,185],[110,270],[110,260],[235,260],[360,260]];
  const wall=[[150,120],[180,175],[210,190],[150,260],[270,260],[270,375]];
  const hang=[[300,160],[300,90],[300,20],[300,265],[300,350],[300,431]];
  for(const [name,p] of [['Full planche',straight],['Front lever',straight],['Back lever',straight],
    ['L-sit',sit],['Wall sit',wall],['Handstand',handstand],['Dead hang',hang],['Forearm plank',level]]){
    const sequence=Array.from({length:34},(_,i)=>({t:i/12,points:landmarks(p,null,i>=13&&i<21?.1:.95)}));
    const {rows}=run(name,sequence);
    assert.equal(rows.length,2,name);
    assert.ok(rows.every(r=>Math.abs(r.end-r.start-1)<.01),name);
  }
});
