import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRig} from './rig.mjs';

// Distances are model centimetres. These are engineering tolerances for the
// demonstrator. They are deliberately independent of the camera and Coach.
const {body,THREE:T}=createRig();
const skin=body.shell.userData.solveArticulation;
const axis=(part,x,y,z)=>new T.Vector3(x,y,z).applyQuaternion(part.quaternion);
const near=(a,b,tol=1e-4)=>assert.ok(Math.abs(a-b)<=tol,`${a} vs ${b}`);

test('a walking cycle advances both feet exactly once, with planted toes fixed on the moving lane',()=>{
  body.shell.userData.solveArticulation=()=>{};
  const start=[];
  for(let f=0;f<=240;f++){
    body.pose('Walking lunge',f/240);
    const {travel}=body.audit;
    if(f%120===0)near(travel,68*f/120);
    const planted=f%240<120?1:0;
    const toe=body.sides[planted].toes.position;
    if(f%120===0)start.push(toe.z+travel);
    near(toe.z+travel,start.at(-1));
    if(f===0||f===120)assert.ok(body.audit.legs[planted].b.z>30);
    if(f===60||f===180)assert.ok(body.audit.legs[1-planted].b.y>20);
  }
  near(start[1]-start[0],68);
  near(start[2]-start[1],68);
});

test('pistol support, Smith rails and neutral dip grips remain fixed through the repetition',()=>{
  body.shell.userData.solveArticulation=()=>{};
  for(const name of ['Assisted pistol squat','Squat (smith machine)','Bench press (smith machine)',
    'Parallel bar dip','Ring dip','Weighted dip','Chest dip (weighted)','L-sit']){
    let initial;
    for(let i=0;i<=60;i++){
      body.pose(name,i/60);
      const {grips}=body.audit;
      initial??=grips.map(g=>g.anchor.clone());
      assert.ok(grips.length>0,name);
      for(const [j,g] of grips.entries()){
        near(g.anchor.z,initial[j].z);
        near(g.anchor.x,initial[j].x);
        if(!name.includes('smith'))near(g.anchor.y,initial[j].y);
        near(g.anchor.distanceTo(g.model),0);
        if(/dip|L-sit/.test(name)){
          const side=body.sides[j];
          assert.ok(Math.abs(g.wrist.x)>Math.abs(g.anchor.x),name);
          assert.ok(axis(side.hand,0,0,1).x*side.s<-.98,'thumb faces in');
        }
      }
    }
  }
});

test('reverse curls stay pronated while normal curls stay supinated',()=>{
  body.shell.userData.solveArticulation=()=>{};
  for(const pair of [['Biceps curl (dumbbell)','Reverse biceps curl (dumbbell)'],
    ['Cable biceps curl','Reverse biceps curl (cable)']]){
    for(const [i,name] of pair.entries()){
      for(const phase of [0,.25,.5,.75,1]){
        body.pose(name,phase);
        for(const side of body.sides)near(axis(side.hand,1,0,0).x,i?1:-1);
      }
    }
  }
});

test('raised calf variants share a heel drop, with distinct neutral and full extension limits',()=>{
  body.shell.userData.solveArticulation=()=>{};
  const angles={};
  for(const variant of ['step','lower']){
    const poses=[];
    for(const phase of [0,.5]){
      body.pose('Standing calf raise',phase,variant);
      poses.push(axis(body.sides[0].foot,0,0,1).y);
    }
    angles[variant]=poses;
  }
  near(angles.step[0],angles.lower[0]);
  assert.ok(angles.step[0]>0 && angles.step[1]<-.45);
  near(angles.lower[1],0);
});

test('upper back stays close to the floor without penetration in bridge and reverse crunch',()=>{
  body.shell.userData.solveArticulation=skin;
  for(const name of ['Glute bridge','Reverse crunch']){
    for(let i=0;i<=8;i++){
      body.pose(name,i/16);
      const {position,artPosition}=body.shell.geometry.attributes;
      let y=Infinity;
      for(let j=0;j<position.count;j++){
        if(position.getY(j)<122||position.getY(j)>150||Math.abs(position.getX(j))>16)continue;
        y=Math.min(y,artPosition.getY(j));
      }
      assert.ok(y>=-.005&&y<.45,`${name} f=${i} clearance=${y}`);
    }
  }
});

test('planche keeps a coarse sagittal mass estimate over the hands in both orientations',()=>{
  body.shell.userData.solveArticulation=()=>{};
  for(const variant of ['', 'back']){
    body.pose('Full planche',0,variant);
    const {arms:[arm],legs:[leg]}=body.audit;
    // Static illustration only. Rounded segment fractions after de Leva,
    // combined bilaterally. The endpoints of this avatar are approximate.
    const z=(a,b,t)=>a.z+(b.z-a.z)*t;
    const wrist=arm.b.z;
    const fingerAxis=axis(body.sides[0].hand,0,1,0).z;
    const projection=.4346*z(leg.a,arm.a,.486)+.0694*(arm.a.z+15)
      +.0542*z(arm.a,arm.j,.577)+.0324*z(arm.j,arm.b,.457)+.0122*(wrist+7*fingerAxis)
      +.2832*z(leg.a,leg.j,.410)+.0866*z(leg.j,leg.b,.446)+.0274*(leg.b.z-4);
    near(leg.a.y,arm.a.y);
    near(leg.b.y,arm.a.y);
    const offset=projection-wrist;
    assert.ok(offset>=Math.min(-4,12*fingerAxis)&&offset<=4,`planche balance ${offset}`);
    if(variant==='back')assert.ok(fingerAxis<-.8);
    else assert.ok(Math.abs(fingerAxis)<.3);
  }
});
