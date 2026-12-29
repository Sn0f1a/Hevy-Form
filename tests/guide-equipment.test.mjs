import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRig} from './rig.mjs';
import '../public/loads.js';

// Run the same loader and render objects as the browser. Label textures are
// inspected separately in WebGL. These tests use no user or network data.
const {body,window,THREE:T}=createRig();
const {plan,kgPerLb}=window.hfLoads=globalThis.hfLoads;
const visible=(name)=>{
  const items=[];
  body.root.traverseVisible(o=>{if(o.name===name)items.push(o)});
  return items;
};
const first=name=>visible(name)[0];
const close=(a,b,tol=1e-5)=>assert.ok(Math.abs(a-b)<tol,`${a} != ${b}`);
const pose=(name,load,t=.25,variant='')=>{
  body.root.userData.load=load;
  body.pose(name,t,variant);
  body.root.updateMatrixWorld(true);
};
// Equipment only needs the authored bones, grips and props. The independent
// triangle audit uses the complete deformed shell and real contact surfaces.
body.shell.userData.solveArticulation=()=>{};

test('both sleeves fit the exact plan, without overlap, on a moving bar',()=>{
  for(const [mass,unit,values] of [[100,'kg',[20,20]],[120,'kg',[25,25]],
    [135,'kg',[25,25,5,2.5]],[22.5,'kg',[1.25]],[225*kgPerLb,'lb',[45,45]]]){
    const data=plan(mass,'barbell',unit);
    for(const phase of [0,.5,1]){
      pose('Bench press (barbell)',data,phase);
      const discs=visible('Weight plate');
      assert.equal(discs.length,2*values.length);
      assert.equal(first('Olympic bar').position.distanceTo(body.bar.position),0);
      close(body.bar.scale.x,1.45);
      for(const s of [-1,1]){
        let from=66;
        const stack=discs.filter(o=>s*o.position.x>0);
        assert.deepEqual(stack.map(o=>o.userData.weight),values);
        for(const disc of stack){
          assert.equal(disc.userData.unit,unit);
          const {width,r}=disc.userData;
          assert.ok(r<=22.5);
          close(s*disc.position.x-width/2,from);
          from+=width;
          const p=disc.getObjectByName('Metal hub').geometry.attributes.position;
          let bore=Infinity;
          for(let j=0;j<p.count;j++)bore=Math.min(bore,Math.hypot(p.getX(j),p.getZ(j)));
          close(bore,2.625);
        }
        assert.ok(from<=105+1e-6);
      }
    }
  }
});

test('a different load disposes old resources, an unchanged load reuses them',()=>{
  const move='Squat (barbell)',load=plan(100,'barbell');
  pose(move,load);
  const old=first('Weight plate');
  let disposed=0;
  old.geometry.addEventListener('dispose',()=>disposed++);
  for(const p of visible('Weight plate')){
    assert.equal(p.geometry,old.geometry);
    assert.equal(p.material,old.material);
  }
  pose(move,{...load},.32);
  assert.equal(first('Weight plate'),old);
  assert.equal(disposed,0);
  pose(move,plan(20,'barbell'));
  assert.equal(visible('Weight plate').length,0);
  assert.equal(disposed,1);
  for(const bad of [null,plan(22.1,'barbell'),plan(45,'dumbbell'),plan(940,'barbell'),
    {...load,weight:101},{...load,weight:770,plates:Array(15).fill(25)}]){
    pose(move,bad);
    assert.equal(visible('Weight plate').length,2);
    assert.ok(visible('Weight plate').every(o=>o.userData.weight===undefined));
  }
});

test('Smith carriage moves on stationary rails and unknown bar mass remains generic',()=>{
  for(const move of ['Squat (smith machine)','Bench press (smith machine)']){
    pose(move,plan(80,'smith'));
    assert.equal(first('Weight plate').userData.weight,undefined);
    let z;
    for(const t of [0,.125,.25,.375,.5,.75,1]){
      pose(move,plan(80,'smith','kg',{barKg:10}),t);
      z??=body.bar.position.z;
      close(z,body.bar.position.z);
      const rails=visible('Smith guide rail');
      assert.equal(rails.length,2);
      for(const [i,bearing] of visible('Linear bearing').entries()){
        const center=bearing.getWorldPosition(new T.Vector3());
        close(center.x,rails[i].position.x);
        close(center.z,rails[i].position.z);
        close(center.y,body.bar.position.y);
      }
      close(visible('Weight plate').reduce((n,p)=>n+p.userData.weight,0),70);
    }
  }
});

test('external belt loads are single stacks and dumbbell heads show per-hand mass',()=>{
  for(const move of ['Weighted dip','Chest dip (weighted)','Weighted pull-up','Weighted chin-up']){
    pose(move,plan(77.5,'belt'));
    const stack=first('Weight plate').parent;
    assert.ok(stack.userData.span<=9.5);
    close(visible('Weight plate').reduce((n,p)=>n+p.userData.weight,0),77.5);
    assert.ok(first('Load chain').count>34);
    assert.ok(stack.position.y<body.trunk.position.y-40);
  }
  for(const move of ['Biceps curl (dumbbell)','Reverse biceps curl (dumbbell)',
    'Lateral raise (dumbbell)','Front raise (dumbbell)','Reverse fly (dumbbell)']){
    pose(move,plan(36,'dumbbell','kg',{pair:true}));
    assert.equal(visible('Weight plate').length,0);
    assert.equal(visible('Dumbbell head').length,4);
    for(const [i,o] of visible('Dumbbell').entries()){
      close(o.position.distanceTo(body.audit.grips[i].anchor),0);
      assert.ok(o.children.filter(o=>o.name==='Dumbbell head').every(head=>head.userData.weight===18));
      const axis=new T.Vector3(1,0,0).applyQuaternion(o.quaternion);
      close(axis.dot(body.audit.grips[i].axis),1);
    }
  }
});

test('the cable remains tangent and the moving stack takes up the changing length',()=>{
  for(const move of ['Cable biceps curl','Reverse biceps curl (cable)']){
    let last=-Infinity,rope;
    for(let i=0;i<=24;i++){
      pose(move,plan(47.5,'cable'),i/48);
      const stack=first('Moving stack'),wire=first('Handle cable');
      assert.equal(stack.userData.weight,47.5);
      assert.ok(stack.position.y>=last-.01);
      last=stack.position.y;
      const dir=new T.Vector3(0,1,0).applyQuaternion(wire.quaternion);
      const point=wire.position.clone().addScaledVector(dir,wire.scale.y/2);
      const radius=point.clone().sub(new T.Vector3(0,8,65));
      close(radius.length(),4);
      close(radius.dot(dir),0);
      const distance=wire.scale.y+4*Math.atan2(-radius.z,-radius.y)+first('Stack cable').scale.y;
      rope??=distance;
      close(rope,distance);
    }
    assert.ok(last>39);
  }
});

test('variant equipment switches cleanly and walking texture wraps exactly twice',()=>{
  pose('Assisted pull-up',null,.33);
  function width(){
    const p=first('Continuous band').geometry.attributes.position;
    let left=Infinity,right=-Infinity;
    for(let i=0;i<p.count;i++){
      left=Math.min(left,p.getX(i));right=Math.max(right,p.getX(i));
    }
    return right-left;
  }
  assert.ok(width()>28);
  pose('Assisted pull-up',null,.33,'single');
  assert.ok(width()<16);
  pose('Standing calf raise',null,0,'step');
  assert.equal(first('Traction surface').position.y,15.5);
  pose('Standing calf raise',null,0);
  assert.equal(first('Traction surface'),undefined);
  for(const phase of [0,.25,.5,.75,1]){
    pose('Walking lunge',null,phase);
    const lane=first('Walking lane');
    close(lane.userData.travel,136*phase);
    close(lane.userData.offset,-(phase*2%1));
  }
  pose('Neutral grip pull-up',null,.5);
  assert.equal(first('Walking lane'),undefined);
  for(const beam of visible('Overhead beam'))assert.ok(Math.abs(beam.position.x)-beam.scale.y/2>=27);
});

test('selector faces the athlete, rods clear upper pulleys and pass through the stack bores',()=>{
  const box=o=>new T.Box3().setFromObject(o);
  for(const name of ['Cable biceps curl','Reverse biceps curl (cable)']){
    for(const kg of [5,32.5,85]){
      const load=plan(kg,'cable');
      pose(name,load,0);
      const posts=visible('Column').map(box);
      const rails=visible('Stack rail');
      const sheaves=visible('Sheave').concat(visible('Flange')).map(box);
      const sockets=visible('Rail socket').map(box);
      assert.equal(rails.length,2);
      assert.equal(sockets.length,2);
      assert.equal(posts.length,2);
      for(const [i,rail] of rails.entries()){
        close(box(rail).max.y,sockets[i].min.y);
        assert.ok(!sheaves.some(w=>w.intersectsBox(box(rail))||w.intersectsBox(sockets[i])));
      }
      for(let f=0;f<=24;f++){
        pose(name,load,f/24);
        const head=box(first('Counterweight head'));
        const moving=box(first('Moving stack'));
        assert.ok(moving.min.x>posts[0].max.x && moving.max.x<posts[1].min.x);
        close(head.min.x-posts[0].max.x,posts[1].min.x-head.max.x);
        assert.ok(moving.max.y<Math.min(...sockets.map(s=>s.min.y)));
        assert.ok(box(first('Selector grip')).max.z<head.min.z);
        close(box(first('Selector pin')).max.z,head.min.z);
        if(f%12===0)for(const rail of rails){
          const ray=new T.Raycaster(new T.Vector3(rail.position.x,140,rail.position.z),new T.Vector3(0,-1,0));
          assert.equal(ray.intersectObjects([...visible('Stack slabs'),first('Counterweight head')]).length,0);
        }
      }
    }
  }
});
