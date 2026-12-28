import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRig} from './rig.mjs';
const {body,names,THREE:T}=createRig();
const object=name=>body.root.getObjectByName(name);

test('weighted variants share a waist mount, vertical chain and bored plate',()=>{
  for(const name of ['Weighted pull-up','Weighted chin-up','Weighted dip','Chest dip (weighted)']){
    assert.ok(names.includes(name));
    for(const t of [0,.25,.5,.75,1]){
      body.pose(name,t);
      body.root.updateMatrixWorld(true);
      assert.ok(object('Waist load').visible);
      const mount=object('Dip belt').parent;
      assert.ok(mount.position.distanceTo(body.trunk.position)<1e-6);
      const plate=object('Weight plate').parent;
      assert.ok(plate.position.y < mount.position.y-24);
      assert.equal(object('Load chain').count,34);
      for(const grip of body.audit.grips) assert.ok(grip.anchor.distanceTo(grip.model)<1e-6);
    }
  }
});
test('band wraps bar and sole throughout pull-up, then hides on switching exercises',()=>{
  for(const t of [0,.125,.25,.375,.5,.625,.75,.875,1]){
    body.pose('Assisted pull-up',t);
    const band=object('Continuous band').geometry.attributes.position;
    assert.equal(band.count,192);
    const foot=body.sides[0].foot.position;
    let top=-Infinity,low=Infinity;
    for(let i=0;i<band.count;i++){
      top=Math.max(top,band.getY(i));low=Math.min(low,band.getY(i));
    }
    assert.ok(top>body.bar.position.y+1.6);
    assert.ok(low<foot.y-8 && low>foot.y-9);
  }
  body.pose('Pull-up',.25);
  assert.equal(object('Assistance loop').visible,false);
  assert.equal(object('Waist load').visible,false);
});
test('both feet approach the bar from below and touch together only near the peak',()=>{
  for(let f=0;f<=60;f++){
    body.pose('Toes to bar',f/120);
    const {position,artPosition}=body.shell.geometry.attributes;
    const {position:bar,scale}=body.bar;
    const gaps=[Infinity,Infinity];
    for(let i=0;i<position.count;i++){
      if(position.getY(i)>14)continue;
      const side=Number(position.getX(i)>0);
      const dy=artPosition.getY(i)-bar.y,dz=artPosition.getZ(i)-bar.z;
      gaps[side]=Math.min(gaps[side],Math.hypot(dy,dz)-scale.x);
    }
    for(const gap of gaps){
      assert.ok(gap>=0,'foot crosses bar at '+f);
      if(f===60)assert.ok(gap<.25,'missed contact at peak');
      if(f<54)assert.ok(gap>.25,'premature contact at '+f);
    }
  }
});

test('all guides close their loop and symmetric reps retrace the same surface on return',()=>{
  for(const name of names){
    for(const t of name==="Walking lunge"?[0]:[0,.25]){
      body.pose(name,t);
      const forward=body.shell.geometry.attributes.artPosition.array.slice();
      body.pose(name,1-t);
      const backward=body.shell.geometry.attributes.artPosition.array;
      let largest=0;
      for(let i=0;i<forward.length;i++)largest=Math.max(largest,Math.abs(forward[i]-backward[i]));
      // Pose cache stores 120 samples per centimetre. Allow half a step plus Float32 rounding.
      assert.ok(largest<=.5/120+.00003,`${name} at ${t}, difference ${largest}`);
    }
  }
});
