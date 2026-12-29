// Offline triangle intersections. No audit dependencies are imported by the app.
// Run from this folder with npm ci then npm test -- 60 [optional exercise names].
import {readFileSync} from 'node:fs';
import {MeshBVH} from 'three-mesh-bvh';
import * as T from 'three';
import {createRig} from '../../tests/rig.mjs';

const {body,names,window}=createRig();
// Optional synthetic PR fixtures exercise the actual geometry under load.
const loadTest=process.env.HF_AUDIT_LOADS==='1';
if(loadTest){
  await import('../../public/loads.js');
  window.hfLoads=globalThis.hfLoads;
}
const binary=readFileSync(new URL('../../public/body4322.bin',import.meta.url));
// Rigid-segment assignment from the original mesh, also used by setRigidPull.
const bone=binary.subarray(11109552,11109552+62678);
const steps=Number(process.argv[2]||12);
const moves=process.argv.length>3?process.argv.slice(3):names;
if(!Number.isInteger(steps)||steps<1||moves.some(move=>!names.includes(move)))throw Error('Invalid audit selection');
const regions={},cache=new WeakMap(),identity=new T.Matrix4();
const signs=['-','+'];

function mesh(position,index) {
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(position,3));
  // Building a hierarchy sorts the triangles. Keep the application index intact.
  if(index)geo.setIndex(new T.BufferAttribute(new Uint32Array(index),1));
  geo.boundsTree=new MeshBVH(geo,{maxLeafTris:6});
  return geo;
}
function partition(geo) {
  const index=geo.index.array,p=geo.attributes.position.array,groups={};
  if(bone.length!==p.length/3)throw Error('Update the mesh partition for this model');
  for(let i=0;i<index.length;i+=3){
    const a=index[i],d=index[i+1],e=index[i+2];
    const y=(p[a*3+1]+p[d*3+1]+p[e*3+1])/3,x=(p[a*3]+p[d*3]+p[e*3])/3;
    const k=bone[a];
    // The upper-arm caps are intentionally inserted into the shoulder socket.
    // Isolate those shared surfaces from the chest and abdomen.
    let id=k===3||k===9?(y>134?'deltoid':'arm'):k===4||k===10?'fore':k?'palm':
      y>154?'head':y>121&&Math.abs(x)>11?'socket':y>98?'body':y>80?'waist':y>49?'quad':y>14?'shin':'foot';
    if(!['body','waist','head'].includes(id))id+=x<0?'-':'+';
    (groups[id]??=[]).push(a,d,e);
  }
  for(const [id,triangles] of Object.entries(groups))regions[id]=mesh(geo.attributes.artPosition.array,triangles);
}
function refit(geo){
  geo.boundsTree.refit();
  geo.boundsTree.getBoundingBox(geo.boundingBox);
}
const digits=body.sides.flatMap(s=>s.digitShells);
function intersections(hit){
  if(!Object.keys(regions).length)partition(body.shell.geometry);
  body.root.updateMatrixWorld(true);
  for(const [key,g] of Object.entries(regions)){
    refit(g);
    if(g.boundingBox.min.y < -.005)hit(key+':floor');
  }
  function check(a,b){
    const A=regions[a],B=regions[b];
    if(A.boundingBox.intersectsBox(B.boundingBox)&&A.boundsTree.intersectsGeometry(B,identity))hit(a+':'+b);
  }
  for(const s of signs){
    const other=s==='-'?'+':'-';
    for(const limb of ['arm','fore','palm']){
      for(const k of ['body','head','waist','quad'+s,'shin'+s,'foot'+s,'quad'+other,'shin'+other,'foot'+other])check(limb+s,k);
      if(limb!=='arm')check(limb+s,'socket'+s);
      check(limb+s,'socket'+other);
      if(s==='-')for(const q of ['fore','palm','arm'])check(limb+s,q+other);
    }
    check('deltoid'+s,'head');
    check('palm'+s,'arm'+s);
    check('foot'+s,'waist');
    check('foot'+s,'quad'+s);
    for(const k of ['quad','shin','foot']){
      for(const j of ['body','head','socket'+s,'socket'+other,'deltoid'+s,'deltoid'+other])check(k+s,j);
      if(s==='-')for(const q of ['quad','shin','foot'])check(k+s,q+other);
    }
    for(const digit of body.sides[s==='-'?0:1].digitShells){
      const bounds=digit.geometry.boundingSphere.clone().applyMatrix4(digit.matrixWorld);
      if(bounds.center.y<bounds.radius){
        const p=digit.geometry.attributes.position, v=new T.Vector3();
        for(let i=0;i<p.count;i++){
          if(v.fromBufferAttribute(p,i).applyMatrix4(digit.matrixWorld).y<-.005)hit('finger'+s+':floor');
        }
      }
      for(const [key,g] of Object.entries(regions)){
        if(key==='palm'+s||key==='fore'+s||!g.boundingBox.intersectsSphere(bounds))continue;
        if(g.boundsTree.intersectsGeometry(digit.geometry,digit.matrixWorld))hit('finger'+s+':'+key);
      }
    }
  }
  body.root.traverseVisible(o=>{
    if(!o.isMesh||o.isSkinnedMesh||digits.includes(o))return;
    if(o.userData.id!==undefined&&o.userData.id!==-2)return;
    const label=o.name||o.geometry.type.replace('Geometry','');
    let g=cache.get(o.geometry);
    if(!g){
      g=mesh(o.geometry.attributes.position.array,o.geometry.index?.array);
      cache.set(o.geometry,g);
    }
    if(o.geometry.attributes.position.version!==g.userData.version){refit(g);g.userData.version=o.geometry.attributes.position.version}
    const mat=new T.Matrix4();
    for(let j=0;j<(o.isInstancedMesh?o.count:1);j++){
      if(o.isInstancedMesh){o.getMatrixAt(j,mat);mat.premultiply(o.matrixWorld)}
      else mat.copy(o.matrixWorld);
      const box=g.boundingBox.clone().applyMatrix4(mat);
      for(const [key,region] of Object.entries(regions)){
        if(region.boundingBox.intersectsBox(box)&&region.boundsTree.intersectsGeometry(g,mat))hit(label+':'+key);
      }
      const inv=mat.clone().invert();
      for(const digit of digits){
        const bounds=digit.geometry.boundingSphere.clone().applyMatrix4(digit.matrixWorld);
        if(box.intersectsSphere(bounds)&&g.boundsTree.intersectsGeometry(digit.geometry,inv.clone().multiply(digit.matrixWorld)))hit(label+':finger');
      }
    }
  });
}

let total=0,failed=0;
let checked=0;
for(const name of moves)for(const [variant] of window.hfMotionVariants[name]||[['']]){
  if(loadTest){
    const kind=window.hfLoads.kindFor(name);
    if(!kind)continue;
    const kg={barbell:135,smith:120,dumbbell:22.5,belt:40,kettlebell:24,cable:32.5}[kind];
    const plan=window.hfLoads.plan(kg,kind,'kg',{barKg:20});
    if(!plan?.exact)throw Error('Missing fixture for '+name);
    body.root.userData.load=plan;
  }
  checked++;
  const full=name==='Walking lunge';
  const hits=new Map();
  // The return of a symmetric rep is checked against its outward limb in
  // guide.test.mjs. Walking alternates feet and requires both halves.
  for(let i=0;i<=(full?steps*2:steps);i++){
    body.pose(name,i/(steps*2),variant);
    intersections(key=>{if(!hits.has(key))hits.set(key,i)});
    total++;
  }
  if(hits.size)failed++;
  console.log(name+(variant?' / '+variant:''),hits.size?JSON.stringify(Object.fromEntries(hits)):'OK');
}
console.log({moves:loadTest?checked:moves.length,checked,total,failed});
process.exitCode=Number(failed>0);
