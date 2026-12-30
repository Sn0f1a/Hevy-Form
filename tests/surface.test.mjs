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
