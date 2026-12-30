import test from 'node:test';
import assert from 'node:assert/strict';
import {createRig} from './rig.mjs';
const {body,THREE,inv}=createRig();
const rest=body.shell.geometry;
const aliases=[],first=new Map();
for(const [i,id] of inv.entries()){
  if(first.has(id))aliases.push([3*i,3*first.get(id)]);
  else first.set(id,i);
}

test('Body and exercise skin have one closed, consistently wound surface with no cut caps',()=>{
  body.pose('Pull-up',0);
  assert.equal(body.shell.material.side,THREE.FrontSide);
  assert.equal(body.shell.geometry.index,rest.index);
  assert.equal(body.shell.geometry.attributes.position,rest.attributes.position);
  const edges=new Map(),index=rest.index.array;
  for(let i=0;i<index.length;i++){
    const a=inv[index[i]],b=inv[index[i%3===2?i-2:i+1]];
    assert.notEqual(a,b);
    const key=Math.min(a,b)*65536+Math.max(a,b);
    const edge=edges.get(key)??{count:0,sum:0};
    edge.count++;
    edge.sum+=Math.sign(a-b);
    edges.set(key,edge);
  }
  assert.equal(edges.size,index.length/2);
  assert.ok(edges.size>150000);
  for(const {count,sum} of edges.values()){
    assert.equal(count,2,'open or non-manifold edge');
    assert.equal(sum,0,'inconsistent winding');
  }
  assert.equal(first.size-edges.size+index.length/3,2);
});

test('both sides of every UV seam follow identical positions over raised and bent arms',()=>{
  for(const name of ['Pull-up','Chin-up','Toes to bar','Weighted pull-up','Push-up','Cable biceps curl']){
    for(let i=0;i<=12;i++){
      body.pose(name,i/12);
      const {artPosition,artNormal}=body.shell.geometry.attributes;
      const p=artPosition.array;
      for(const [a,b] of aliases)for(let k=0;k<3;k++){
        if(p[a+k]!==p[b+k])assert.fail(name+' at '+i+' split vertex '+a/3);
      }
      assert.ok(p.every(Number.isFinite)&&artNormal.array.every(Number.isFinite));
    }
  }
});

test('face and foot refinement preserves finite unit normals, ground contact and all UV twins',()=>{
  const {position,normal}=rest.attributes;
  const n=new THREE.Vector3();
  let bottom=Infinity;
  for(let i=0;i<position.count;i++){
    const y=position.getY(i);
    if(y>=9&&y<=149)continue;
    bottom=Math.min(bottom,y);
    assert.ok(Math.abs(n.fromBufferAttribute(normal,i).length()-1)<.002);
  }
  assert.ok(Math.abs(bottom)<.02,bottom);
  for(const [a,b] of aliases)for(let k=0;k<3;k++){
    assert.equal(position.array[a+k],position.array[b+k]);
  }
});

test('five distinct toe tips per foot beyond the metatarsal seam',()=>{
  const p=rest.attributes.position,index=rest.index.array;
  for(const side of [-1,1]){
    const adjacency=new Map();
    for(let i=0;i<p.count;i++){
      const x=side*p.getX(i),v=(x-12.6)*Math.sin(Math.PI/18)+p.getZ(i)*Math.cos(Math.PI/18);
      if(x>0&&p.getY(i)<6&&v>13.6)adjacency.set(inv[i],[]);
    }
    for(let i=0;i<index.length;i++){
      const a=inv[index[i]],b=inv[index[i%3===2?i-2:i+1]];
      if(adjacency.has(b))adjacency.get(a)?.push(b);
    }
    let count=0;
    while(adjacency.size){
      const stack=[adjacency.keys().next().value];
      let size=0;
      while(stack.length){
        const id=stack.pop();
        if(!adjacency.has(id))continue;
        size++;stack.push(...adjacency.get(id));adjacency.delete(id);
      }
      assert.ok(size>80);
      count++;
    }
    assert.equal(count,5);
  }
});

test('the 120-frame walking cycle still fits and replays the rigid head in its own frame',()=>{
  const shell=body.shell;
  body.pose('Walking lunge',16/120);
  const a=shell.geometry.attributes;
  const p=a.artPosition.array.slice(),n=a.artNormal.array.slice();
  body.pose('Walking lunge',17/120);
  const between=16.5/120;
  assert.equal(shell.userData.playTime('Walking lunge','',between),between);
  body.pose('Walking lunge',16/120);
  let samples=0;
  for(let i=0;i<a.position.count;i++){
    if(a.position.getY(i)<159.1)continue;
    for(let k=3*i;k<3*i+3;k++){
      assert.ok(Math.abs(a.artPosition.array[k]-p[k])<.006);
      assert.ok(Math.abs(a.artNormal.array[k]-n[k])<.004);
    }
    samples++;
  }
  assert.ok(samples>6000);
});

test('overhead reach stays below the stretch regressions in the old axilla and elbow',()=>{
  body.pose('Dead hang',0);
  const {artPosition,position,segment}=body.shell.geometry.attributes;
  const idx=rest.index.array;
  const buckets={lat:[],arm:[],elbow:[],fold:[]};
  const length=(array,i,j)=>Math.hypot(array.getX(i)-array.getX(j),array.getY(i)-array.getY(j),array.getZ(i)-array.getZ(j));
  for(let k=0;k<idx.length;k++){
    const i=idx[k],j=idx[k%3===2?k-2:k+1];
    if(i>j)continue;
    const x=Math.abs(position.getX(i)),y=position.getY(i),z=position.getZ(i),arm=segment.getX(i);
    const group=arm&&y>=108&&y<120?'elbow':arm&&y>=120&&y<136?'arm':
      !arm&&x>=9&&x<18&&y>109&&y<133&&z< -2?'lat':x>15&&x<25&&y>=125&&y<145?'fold':null;
    if(!group)continue;
    const d=length(position,i,j);
    if(d>=.09)buckets[group].push(length(artPosition,i,j)/d);
  }
  // These are software regression limits on edge ratios, not physiology.
  for(const [key,limit] of Object.entries({lat:2.45,arm:2.6,elbow:1.9,fold:2.55})){
    const r=buckets[key].sort((a,b)=>a-b);
    assert.ok(r.length>100&&r[Math.floor(.95*r.length)]<limit,key);
  }
});

test('warm surface matches a fresh solve including high bars, head frames and unilateral variants',()=>{
  const shell=body.shell;
  for(const [name,variant] of [
    ['Pull-up',''],['Bar muscle-up (strict)',''],['Toes to bar',''],
    ['Sit-up','head'],['Assisted pull-up','single'],['Bodyweight squat',''],
    ['Handstand',''],['Reverse plank',''],['Box squat',''],
  ]){
    const first=24/120,mid=24.5/120;
    body.pose(name,first,variant);
    const {artPosition:p,artNormal:n}=shell.geometry.attributes;
    const pos=p.array.slice(),normal=n.array.slice();
    body.pose(name,25/120,variant);
    assert.equal(shell.userData.playTime(name,variant,mid),mid,name);
    assert.notEqual(shell.userData.playTime(name,'unseen',mid),mid,name);
    body.pose(name,1-first,variant);
    let distance=0,angle=0;
    for(let i=0;i<pos.length;i++){
      distance=Math.max(distance,Math.abs(p.array[i]-pos[i]));
      angle=Math.max(angle,Math.abs(n.array[i]-normal[i]));
    }
    const rest=shell.geometry.attributes.position;
    for(let i=0;i<rest.count;i++){
      const y=rest.getY(i),x=Math.abs(rest.getX(i));
      if((y>=149&&y<=159)||y<10||(y>=120&&y<=136&&x>12&&x<26)){
        for(let j=3*i;j<3*i+3;j++)assert.equal(p.array[j],pos[j],name+' precision at '+i);
      }
    }
    assert.ok(distance<.00421,name+' position '+distance);
    assert.ok(angle<.0002,name+' normal '+angle);
    body.audit.playing=true;
    body.pose(name,mid,variant);
    body.audit.playing=false;
    body.pose(name,mid,variant);
    assert.ok(p.array.every(Number.isFinite));
  }
});
