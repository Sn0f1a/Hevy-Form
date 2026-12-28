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
test('toe tips reach the underside of the bar without passing through it',()=>{
  body.pose('Toes to bar',.5);
  const a=body.shell.geometry.attributes;
  for(const sign of [-1,1]){
    let gap=Infinity;
    for(let i=0;i<a.position.count;i++){
      if(a.position.getY(i)>14||sign*a.position.getX(i)<0)continue;
      const foot=new T.Vector3().fromBufferAttribute(a.artPosition,i);
      gap=Math.min(gap,Math.hypot(foot.y-body.bar.position.y,foot.z-body.bar.position.z)-body.bar.scale.x);
    }
    assert.ok(gap>=0&&gap<.25);
  }
});

test('all guides close their loop and retrace the same body surface on return',()=>{
  for(const name of names){
    for(const t of [0,.25]){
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
