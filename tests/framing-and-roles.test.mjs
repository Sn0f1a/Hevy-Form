import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRig} from './rig.mjs';
import '../public/exercise-names.js';

const {window:w,names,THREE:T}=createRig();
const groups=w.hfMuscleNames;
const docs=readFileSync(new URL('../docs/MUSCLE_ROLES.md',import.meta.url),'utf8');

test('each movement has traceable, non-overlapping muscle roles and a display name',()=>{
  assert.equal(names.length,81);
  assert.equal(Object.keys(w.hfMotionBounds).length,names.length);
  for(const name of names){
    const roles=w.hfMuscleRoles[name];
    assert.equal(roles.length,3,name);
    assert.ok(roles[0].length&&roles.flat().every(g=>groups[g]),name);
    assert.deepEqual([...new Set(roles.flat())],w.hfZones[name],name);
    const line=docs.split('\n').find(row=>row.startsWith('| '+name+' |'));
    assert.ok(line?.includes('[Guide](https://'),name);
    assert.ok(line.includes(roles.map(v=>v.map(i=>groups[i]).join(', ')||'–').join(' | ')),name);
    assert.match(globalThis.hfNames.display(name),/ \(.+\)$/,name);
    assert.ok(w.hfMotionBounds[name]?.every(Number.isFinite),name);
  }
  assert.deepEqual(w.hfMuscleRoles['Hollow body hold'].slice(0,2),[[5],[6]]);
  assert.ok(w.hfMuscleRoles['Reverse fly (dumbbell)'][2].includes(4));
});

// Use the actual scene, projection and orbit controls. The renderer is the only
// double. Full surface + GPU image comparisons live in tools/motion-audit.
test('view and projection stay fixed for two cycles per angle in every variant',()=>{
  T.WebGLRenderer=class{render(scene,camera){camera.updateMatrixWorld()}};
  const canvas={width:390,height:330},v=w.hfScene(canvas);
  v.body.shell.userData.solveArticulation=()=>{};
  let count=0;
  for(const name of names)for(const [variant] of w.hfMotionVariants[name]||[['']]){
    count++;
    for(const [a,b] of [[0,0],[Math.PI,0],[Math.PI/2,0],[Math.PI/4,.14],[0,1.39]]){
      const [,,,,yaw,pitch]=w.hfFrameGuide(name,1);
      const sample=(t,zoom=1)=>{
        v.render(name,t,a-yaw,b-pitch,zoom,null,true,0,null,{variant});
        return [...v.camera.matrixWorld.elements,...v.camera.projectionMatrix.elements]
      };
      const start=sample(0);
      assert.ok(start.every(Number.isFinite),name);
      for(let i=1;i<=16;i++)assert.deepEqual(sample((i%8)/8),start,name+' '+variant);
      assert.notDeepEqual(sample(0,1.3),start,name);
    }
  }
  assert.equal(count,87);
});

test('muscle chips and rendered color roles agree and clear on profile change',()=>{
  const rig=w.hfRig();
  rig.shell.userData.solveArticulation=()=>{};
  const {paletteBytes}=rig.shell.userData;
  const rgb=i=>Array.from(paletteBytes.slice(i*4,i*4+3));
  const paint=name=>{
    rig.pose(name,.25);
    rig.highlight(w.hfZones[name],null,null);
  };
  paint('Hollow body hold');
  assert.ok(rgb(14)[0]>rgb(14)[1]*3);
  assert.ok(rgb(15)[1]>rgb(15)[2]*3);
  assert.ok(rgb(29)[1]>rgb(29)[0]*3);
  paint('Reverse fly (dumbbell)');
  assert.ok(rgb(11)[1]>rgb(11)[0]*3);
  assert.ok(rgb(4)[0]>rgb(4)[1]*3);
  assert.deepEqual(rgb(14),rgb(2));
});
