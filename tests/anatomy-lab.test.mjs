import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRig} from './rig.mjs';

const read=file=>readFileSync(new URL('../'+file,import.meta.url));
const file=read('public/anatomy-lab/body.bin');
const n=file.readUInt32LE(4), f=file.readUInt32LE(8);
const vertices=new Int16Array(file.buffer,file.byteOffset+12,3*n);
const index=new Uint16Array(file.buffer,file.byteOffset+12+6*n,3*f);
const xyz=Array.from({length:n},(_,i)=>[0,1,2].map(j=>vertices[3*i+j]/16));
const adjacency=Array.from({length:n},()=>[]);
for(let i=0;i<index.length;i+=3){
  for(let k=0;k<3;k++)adjacency[index[i+k]].push(index[i+(k+1)%3]);
}

function components(accept){
  const keep=xyz.map(q=>accept(...q)), sizes=[];
  for(let i=0;i<n;++i){
    if(!keep[i])continue;
    const queue=[i];
    keep[i]=false;
    for(const id of queue){
      for(const other of adjacency[id]){
        if(keep[other]){queue.push(other);keep[other]=false}
      }
    }
    sizes.push(queue.length);
  }
  return sizes;
}

test('Body study uses one orientable, closed surface within the packed mesh budget',()=>{
  assert.equal(file.subarray(0,4).toString(),'HFA2');
  assert.equal(file.length,12+7*n+6*f);
  assert.ok(file.length<=1400000 && f<=120000);
  assert.deepEqual(components(()=>true),[n]);
  const edges=new Set();
  for(let i=0;i<n;i++)for(const j of adjacency[i]){
    const key=i*n+j;
    assert.ok(j<n && i!==j && !edges.has(key));
    edges.add(key);
  }
  for(const key of edges)assert.ok(edges.has((key%n)*n+Math.floor(key/n)));
  assert.equal(n-edges.size/2+f,2);
  let volume=0;
  for(let i=0;i<index.length;i+=3){
    const [a,b,c]=xyz[index[i]], [d,e,g]=xyz[index[i+1]], [h,j,k]=xyz[index[i+2]];
    const nx=(e-b)*(k-c)-(g-c)*(j-b);
    const ny=(g-c)*(h-a)-(d-a)*(k-c);
    const nz=(d-a)*(j-b)-(e-b)*(h-a);
    assert.ok(nx*nx+ny*ny+nz*nz>0,'non-degenerate triangle '+i/3);
    volume+=a*nx+b*ny+c*nz;
  }
  assert.ok(volume>0);
});

test('The study retains the revised reach, skull, and individual digits bilaterally',()=>{
  const heights=xyz.map(p=>p[1]);
  assert.equal(Math.min(...heights),0);
  assert.ok(Math.abs(Math.max(...heights)-1800)<4);
  const skull=xyz.filter(([,y])=>y>1700).map(([x])=>x);
  assert.ok(Math.abs(Math.max(...skull)-Math.min(...skull)-158)<6);
  for(const side of [-1,1]){
    const hand=xyz.filter(([x,y])=>side*x>260 && y>660 && y<1020);
    const reach=Math.min(...hand.map(q=>q[1]));
    assert.ok(reach>=765 && reach<=785,'tip height '+reach);
    const fingers=components((x,y)=>side*x>260 && y<845 && y>660);
    const toes=components((x,y,z)=>side*x>63 && y<125 && z+.125*(side*x-142)>138);
    assert.equal(fingers.length,5,'digits of hand '+side);
    assert.equal(toes.length,5,'digits of foot '+side);
    assert.ok([...fingers,...toes].every(k=>k>6));
  }
});

test('The semantic contract preserves every existing muscle, group and depth flag',()=>{
  const contract=JSON.parse(read('tools/anatomy-next/muscles.json'));
  const {window:w}=createRig();
  assert.equal(contract.groups.length,19);
  assert.equal(contract.muscles.length,58);
  assert.deepEqual(w.hfAnatomy,contract.muscles);
  assert.deepEqual(w.hfMuscleNames,contract.groups);
});

test('Lab is isolated from shipping routes and uses the local renderer',()=>{
  for(const page of ['index.html','model4322.js','coach-v4322.html','motion-v4322.html','app-shell.js']){
    assert.doesNotMatch(read('public/'+page).toString(),/anatomy-lab/);
  }
  const viewer=read('public/anatomy-lab/viewer.js').toString();
  assert.doesNotMatch(viewer,/model4322|hfSkin439|\/api\/|\/assets\/|https?:/);
});

test('Sculpted and Soft are independent head-only keys on the approved body',async()=>{
  const {createHash}=await import('node:crypto');
  assert.equal(createHash('sha256').update(file).digest('hex'),
    '28ac98f75c5411d9884f0fa1bfd16cb40029499ab545a5d7f2962cf70f052179');
  const keys=read('public/anatomy-lab/faces.bin');
  assert.equal(keys.subarray(0,4).toString(),'HFF2');
  assert.equal(keys.readUInt32LE(4),n);
  assert.equal(keys.length,12+16*keys.readUInt32LE(8));
  assert.ok(keys.length+file.length<1400000);
  const seen=new Set(), different=[0,0,0];
  for(let i=12;i<keys.length;i+=16){
    const id=keys.readUInt16LE(i);
    assert.ok(!seen.has(id));
    seen.add(id);
    const [x,y,z]=xyz[id];
    assert.ok(y>1525 && y<1742 && Math.abs(x)<100);
    if(y<=1568)assert.ok(Math.abs(x)<65 && z>2,'below chin, only the front of the upper neck can move');
    for(const offset of [2,8]){
      const dy=keys.readInt16LE(i+offset+2)/16-y;
      if(dy)assert.ok(y<1591 && Math.abs(x)<64 && z>8 && z<104 && dy>0 && dy<15);
    }
    const projected=[keys.readInt16LE(i+6)/16,keys.readInt16LE(i+12)/16,z];
    for(const j of [0,1,2]){
      if(Math.abs(projected[j]-projected[(j+1)%3])>1)different[j]++;
    }
  }
  assert.ok(different.every(count=>count>500));
});

test('Nose and ear refinement preserves the approved surface outside those two regions',async()=>{
  const {createHash}=await import('node:crypto');
  const unchanged=createHash('sha256');
  let count=0;
  for(let i=0;i<n;++i){
    const [x,y,z]=xyz[i];
    const ear=Math.abs(x)>62 && Math.abs(z-16+.21*(y-1664))<27;
    const nose=Math.abs(x)<27 && z>98;
    if(y>1614 && y<1714 && (ear||nose))continue;
    unchanged.update(file.subarray(12+6*i,18+6*i));
    ++count;
  }
  // Digest of the same region of the original packed 5750aab model.
  assert.equal(count,51006);
  assert.equal(unchanged.digest('hex'),'c5b3b5b6e79bafa7e29323a92bfed3e467696d2d65ceb831c1c1643179e1bf23');
  for(const sign of [-1,1]){
    const ear=xyz.filter(([x,y,z])=>sign*x>76 && Math.abs(y-1664)<33 && Math.abs(z-16)<23);
    assert.ok(ear.length>650);
    const outer=ear.map(([x])=>sign*x);
    assert.ok(Math.max(...outer)>86 && Math.max(...outer)<91);
  }
});
