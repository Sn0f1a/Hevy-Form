import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import studio from '../public/anatomy-lab/studio.js';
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

test('Lab is opt-in in the exercise shell and isolated from other shipping routes',()=>{
  for(const page of ['index.html','model4322.js','coach-v4322.html','motion-v4322.html']){
    assert.doesNotMatch(read('public/'+page).toString(),/anatomy-lab/);
  }
  const shell=read('public/app-shell.js').toString();
  assert.match(shell,/get\('anatomy'\) === 'preview'/);
  assert.match(shell,/labEnabled && window.hfNames.anatomyMode/);
  assert.equal(shell.match(/anatomy-lab/g)?.length,1);
  assert.match(shell,/active && h\('iframe'/);
  const viewer=read('public/anatomy-lab/viewer.js').toString();
  assert.doesNotMatch(viewer,/model4322|hfSkin439|\/api\/|\/assets\/|https?:/);
});

test('Natural, Sculpted and Soft are independent head-only keys on the approved body',async()=>{
  const {createHash}=await import('node:crypto');
  assert.equal(createHash('sha256').update(file).digest('hex'),
    '28ac98f75c5411d9884f0fa1bfd16cb40029499ab545a5d7f2962cf70f052179');
  const keys=read('public/anatomy-lab/faces.bin');
  assert.equal(keys.subarray(0,4).toString(),'HFF3');
  assert.equal(keys.readUInt32LE(4),n);
  assert.equal(keys.length,12+24*keys.readUInt32LE(8));
  assert.ok(keys.length+file.length<1400000);
  const seen=new Set(), different=[0,0,0,0];
  for(let i=12;i<keys.length;i+=24){
    const id=keys.readUInt16LE(i);
    assert.ok(!seen.has(id));
    seen.add(id);
    const [x,y,z]=xyz[id];
    assert.ok(y>1525 && y<1742 && Math.abs(x)<100);
    if(y<=1568)assert.ok(Math.abs(x)<65 && z>2,'below chin, only the front of the upper neck can move');
    for(const offset of [2,8,14]){
      const dy=keys.readInt16LE(i+offset+2)/16-y;
      if(dy)assert.ok(y<1591 && Math.abs(x)<64 && z>8 && z<104 && dy>0 && dy<15);
    }
    const projected=[keys.readInt16LE(i+6)/16,keys.readInt16LE(i+12)/16,keys.readInt16LE(i+18)/16,z];
    for(const j of [0,1,2,3]){
      if(Math.abs(projected[j]-projected[(j+1)%4])>1)different[j]++;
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

const natural=xyz.slice();
const packed=read('public/anatomy-lab/faces.bin');
for(let i=12;i<packed.length;i+=24){
  natural[packed.readUInt16LE(i)]=[2,4,6].map(k=>packed.readInt16LE(i+k)/16);
}

// Intersect the actual packed triangles with a line parallel to one axis.
// This catches a filled rear ear or flat eye even if the shader hides it.
function section(axis,origin,points=natural,triangles=index){
  const a=(axis+1)%3,b=(axis+2)%3,hits=[];
  for(let i=0;i<triangles.length;i+=3){
    const p=points[triangles[i]],q=points[triangles[i+1]],r=points[triangles[i+2]];
    const dx=origin[a]-p[a],dy=origin[b]-p[b];
    const ax=q[a]-p[a],ay=q[b]-p[b],bx=r[a]-p[a],by=r[b]-p[b];
    const det=ax*by-ay*bx;
    if(!det)continue;
    const u=(dx*by-dy*bx)/det,v=(ax*dy-ay*dx)/det;
    if(u>=0&&v>=0&&u+v<=1)hits.push(p[axis]+u*(q[axis]-p[axis])+v*(r[axis]-p[axis]));
  }
  return hits.sort((x,y)=>x-y).filter((x,i,all)=>!i||x-all[i-1]>.001);
}

test('Natural has convex eyes inside the brow and an open space behind each helix',()=>{
  const front=(x,y)=>section(2,[x,y,0]).at(-1);
  const ears=section(0,[0,1664.2,-5]);
  for(const sign of [-1,1]){
    const x=sign*32.5,y=1677.2;
    const apex=front(x,y);
    assert.ok(apex>Math.max(front(x-8,y),front(x+8,y))+.9);
    assert.ok(apex>Math.max(front(x,y-3.4),front(x,y+3.4))+.2);
    assert.ok(apex<front(x,1691));
    const hits=ears.map(v=>sign*v).filter(v=>v>0).sort((a,b)=>a-b);
    assert.equal(hits.length,3,'skull, back of ear, outer rim');
    const [skull,back,rim]=hits;
    assert.ok(back-skull>5&&back-skull<11);
    assert.ok(rim-back>4&&rim<95);
  }
  const chin=front(0,1582),lip=front(0,1605),tip=front(0,1646);
  assert.ok(tip>lip+12 && lip>chin && lip-chin<10);
});

test('Original Sculpted and Soft coordinates and occlusion still match fd387b8',async()=>{
  const {createHash}=await import('node:crypto');
  const records=[];
  for(let i=12;i<packed.length;i+=24){
    if(packed[i+23])records.push(packed.subarray(i,i+2),packed.subarray(i+8,i+20),packed.subarray(i+21,i+23));
  }
  const header=Buffer.from(packed.subarray(0,12));
  header.write('HFF2');
  header.writeUInt32LE(records.length/3,8);
  assert.equal(createHash('sha256').update(Buffer.concat([header,...records])).digest('hex'),
    'ed05fd8630cc2ab59ddebd72fa1fb1c821e2126798e72abd7cc2ccd2039f43f4');
});

const patch=Uint8Array.from(read('public/anatomy-lab/studio.bin')).buffer;
const body=Uint8Array.from(file).buffer;
const fitted=studio.join(body,patch);
const points=Array.from({length:fitted.rest.length/3},(_,i)=>Array.from(fitted.rest.subarray(i*3,i*3+3)));

test('Studio joins one closed oriented surface to the unmodified torso and arms',()=>{
  const tri=fitted.index,size=points.length;
  assert.ok(size<65536&&tri.length/3<=120000);
  assert.equal(2*size-4,tri.length/3);
  assert.equal(new Set(tri).size,size);
  const edges=new Set();
  for(let i=0;i<tri.length;i+=3){
    const [a,b,c]=[points[tri[i]],points[tri[i+1]],points[tri[i+2]]];
    const [x,y,z]=b.map((v,k)=>v-a[k]),[r,s,t]=c.map((v,k)=>v-a[k]);
    assert.ok(Math.hypot(y*t-z*s,z*r-x*t,x*s-y*r)>0);
    for(let k=0;k<3;k++){
      const u=tri[i+k],v=tri[i+(k+1)%3];
      assert.ok(!edges.has(u*size+v));
      edges.add(u*size+v);
    }
  }
  for(const key of edges)assert.ok(edges.has((key%size)*size+Math.floor(key/size)));
  const lower=arr=>arr.filter(p=>p[1]<=1518).map(p=>p.join('/')).sort();
  assert.deepEqual(lower(points),lower(xyz));
  assert.throws(()=>studio.join(body,patch.slice(0,-1)),/Invalid Studio/);
});

test('Studio tucks the outer ear and the eyes in without filling the posterior gap',()=>{
  const slice=(axis,origin)=>section(axis,origin,points,fitted.index);
  for(const sign of [-1,1]){
    const rim=arr=>Math.max(...arr.filter(([,y])=>y>1620&&y<1705).map(([x])=>sign*x));
    assert.ok(rim(points)>79 && rim(points)<83 && rim(natural)-rim(points)>10);
    const hits=slice(0,[0,1667.2,3]).map(x=>x*sign).filter(x=>x>0).sort((a,b)=>a-b);
    assert.equal(hits.length,3);
    assert.ok(hits[1]-hits[0]>2 && hits[1]-hits[0]<6 && hits[2]-hits[1]>2);
    const front=(x,y)=>slice(2,[x*sign,y,0]).at(-1);
    const apex=front(31.9,1676.5),brow=front(31.9,1693);
    assert.ok(apex>front(24,1676.5)&&apex>front(40,1676.5));
    assert.ok(brow-apex>6&&brow-apex<9);
  }
  assert.equal(points.filter(([,y],i)=>y>1665&&fitted.detail[i]===255).length,562);
});

test('Biceps IDs and the four anterior surface regions agree across both topologies',async()=>{
  const {default:biceps}=await import('../public/anatomy-lab/biceps.js');
  const {muscles}=JSON.parse(read('tools/anatomy-next/muscles.json'));
  assert.deepEqual(biceps.ids.map(id=>muscles.find(m=>m.id===id).label),['Biceps long head','Biceps short head']);
  assert.equal(biceps.pick({x:-1,y:-1}),null);
  function regions(rest){
    const map=biceps.weights(rest),groups=[[],[],[],[]];
    for(let i=0,k=0;i<rest.length;i+=3,k+=2){
      const id=biceps.pick({x:map[k],y:map[k+1]});
      if(id===null)continue;
      const [x,y,z]=rest.subarray(i,i+3);
      assert.ok(y>1170&&y<1355&&z>14&&Math.abs(x)>200);
      assert.equal(id,Math.abs(x)>304-69*(y-1170)/172?5:6);
      groups[(x<0?2:0)+id-5].push([x,y,z].join('/'));
    }
    for(const group of groups)assert.ok(group.length>150);
    return groups.map(group=>group.sort());
  }
  assert.deepEqual(regions(fitted.rest),regions(Float32Array.from(vertices,v=>v/16)));
});

test('Exercise preview never embeds the development controls or preloads other motion assets',()=>{
  const shell=read('public/app-shell.js').toString();
  const player=read('public/anatomy-lab/exercise.html').toString();
  assert.match(shell,/src: '\/anatomy-lab\/exercise\.html#' \+ mode/);
  assert.doesNotMatch(shell,/Anatomy Lab/);
  assert.doesNotMatch(player,/faces\.bin|press\.bin|data-style|id="movement"|id="wire"|id="map"/);
  for(const id of ['exercise-player','scrub','play','reset','biceps','forearms']){
    assert.ok(player.includes('id="'+id+'"'));
  }
});
