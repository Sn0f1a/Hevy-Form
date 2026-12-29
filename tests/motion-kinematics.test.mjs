import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRig} from './rig.mjs';

// Regression limits for this illustration, not clinical or coaching thresholds.
// Sample the real solver without the costly skin pass. The separate mesh audit
// checks triangles after skinning and the regular guide tests cover the cache.
const {body,names,window:w,THREE:T}=createRig();
body.shell.userData.solveArticulation=()=>{};
const axis=(part,x,y,z)=>new T.Vector3(x,y,z).applyQuaternion(part.quaternion);
const delta=(a,b)=>a.clone().sub(b).normalize();
const degrees=180/Math.PI;
const steps=240;

function angles(i){
  const leg=body.audit.legs[i],arm=body.audit.arms[i],side=body.sides[i];
  const thigh=delta(leg.j,leg.a),shin=delta(leg.b,leg.j);
  const upper=delta(arm.j,arm.a),fore=delta(arm.b,arm.j);
  // A raw acos cannot distinguish flexion from a knee bending backwards.
  // Reference the pelvis instead of the knee mesh to catch a flipped mesh too.
  const bend=thigh.clone().cross(shin).dot(axis(body.pelvis,1,0,0));
  return {
    knee:degrees*Math.atan2(bend,thigh.dot(shin)),
    flexion:degrees*thigh.angleTo(shin),
    hip:degrees*thigh.angleTo(axis(body.pelvis,0,-1,0)),
    ankle:degrees*shin.angleTo(axis(side.foot,0,-1,0)),
    elbow:degrees*upper.angleTo(fore),
    elbowForward:axis(side.arm,0,0,1).dot(fore),
    wrist:degrees*fore.angleTo(axis(side.hand,0,1,0))
  };
}

test('every guide keeps its joint direction, link lengths and orientation throughout the loop',()=>{
  for(const name of names)for(const [variant] of w.hfMotionVariants[name]||[['']]){
    const previous=new Map();
    for(let frame=0;frame<=steps;frame++){
      body.pose(name,frame/steps,variant);
      const label=name+' '+variant+' at '+frame+'/'+steps;
      for(let i=0;i<2;i++){
        const a=angles(i);
        assert.ok(a.knee>=-.01 && a.flexion<=138.01,label+' knee '+a.knee);
        assert.ok(a.hip<=132,label+' hip '+a.hip);
        assert.ok(a.ankle<=51,label+' ankle '+a.ankle);
        assert.ok(a.elbow<=145.01 && a.elbowForward>=-.00001,label+' elbow '+a.elbow);
        assert.ok(a.wrist<=89,label+' wrist '+a.wrist);
        const side=body.sides[i];
        for(const [chain,proximal,distal] of [[body.audit.legs[i],43,43],[body.audit.arms[i],29,27]]){
          assert.ok(Math.abs(chain.a.distanceTo(chain.j)-proximal)<.05,label+' proximal segment');
          assert.ok(Math.abs(chain.j.distanceTo(chain.b)-distal)<.05,label+' distal segment');
        }
        for(const key of ['arm','fore','hand','thigh','shin','foot']){
          const part=side[key],last=previous.get(part);
          if(last){
            assert.ok(degrees*last.q.angleTo(part.quaternion)<6.5,label+' rotation of '+key);
            assert.ok(last.p.distanceTo(part.position)<3.6,label+' displacement of '+key);
            last.p.copy(part.position);
            last.q.copy(part.quaternion);
          }else previous.set(part,{q:part.quaternion.clone(),p:part.position.clone()});
        }
      }
      for(const grip of body.audit.grips){
        assert.ok(grip.anchor.distanceTo(grip.model)<1e-5,label+' detached grip');
      }
    }
  }
});

test('strict toes to bar passes horizontal with both knees forward, straight arms and no ankle recoil',()=>{
  let lastHeight=-Infinity;
  const wrists=[];
  for(let f=0;f<=steps;f++){
    body.pose('Toes to bar',f/(steps*2));
    const [left,right]=body.audit.legs;
    assert.ok(left.b.y>=lastHeight-1e-7,'ankles reverse before reaching the bar');
    lastHeight=left.b.y;
    assert.ok(Math.abs(left.b.y-right.b.y)<1e-5);
    assert.ok(Math.abs(left.b.z-right.b.z)<1e-5);
    for(let i=0;i<2;i++){
      const a=angles(i);
      assert.ok(a.knee>=0 && a.knee<=10);
      assert.ok(a.elbow<=12);
      assert.ok(a.ankle<=20);
      const {b}=body.audit.arms[i];
      wrists[i]??=b.clone();
      assert.ok(wrists[i].distanceTo(b)<1e-6);
    }
  }
  assert.ok(lastHeight>body.bar.position.y-12);
});

test('supported and hanging guides extend the arms at the start of the movement',()=>{
  for(const name of ['Parallel bar dip','Weighted dip','Chest dip (weighted)','Ring dip',
    'Straight bar dip','Handstand','L-sit','Australian pull-up','Feet-elevated row','Ring row',
    'Bar muscle-up (strict)','Push-up','Bench press (barbell)']){
    body.pose(name,0);
    for(let i=0;i<2;i++)assert.ok(angles(i).elbow<21,name);
  }
  body.pose('Bar muscle-up (strict)',.5);
  for(let i=0;i<2;i++)assert.ok(angles(i).elbow<21,'muscle-up support');
});

test('the forefoot stays planted while a heel rolls off the floor',()=>{
  for(const name of ['Standing calf raise','Forward lunge']){
    body.pose(name,0);
    const supports=body.sides.slice(0,name==='Forward lunge'?1:2);
    const initial=supports.map(s=>s.toes.position.clone());
    for(let f=1;f<=steps/2;f++){
      body.pose(name,f/steps);
      supports.forEach((side,i)=>{
        const p=side.toes.position;
        assert.ok(Math.hypot(p.x-initial[i].x,p.z-initial[i].z)<.001,name+' sliding toes');
      });
    }
  }
});

test('rows pull the chest toward the handles and keep the grips clear of the face',()=>{
  for(const name of ['Australian pull-up','Feet-elevated row','Ring row']){
    body.pose(name,.5);
    for(const grip of body.audit.grips){
      const offset=grip.anchor.clone().sub(body.audit.arms[0].a);
      const alongSpine=offset.dot(axis(body.trunk,0,1,0));
      assert.ok(alongSpine<0 && alongSpine>-22,name+' handle beyond chest');
    }
  }
});
