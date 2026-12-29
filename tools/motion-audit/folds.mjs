import {MeshBVH} from 'three-mesh-bvh';
import * as T from 'three';
import {createRig} from '../../tests/rig.mjs';
import {readFileSync} from 'node:fs';
const {body}=createRig();
const binary=readFileSync(new URL('../../public/body4322.bin',import.meta.url));
const inv=new Uint32Array(binary.buffer,binary.byteOffset+8302944,56923);
const moves=process.argv.slice(2);
const steps=Number(process.env.HF_FOLD_STEPS||4);
for(const name of moves.length?moves:['Pull-up','Chin-up','Parallel bar dip','Push-up','Bench press (barbell)','Lateral raise (dumbbell)','Cable biceps curl']){
for(let frame=0;frame<=steps;frame++){
 body.pose(name,frame/(steps*2));
 const g=body.shell.geometry,idx=g.index.array,p=g.attributes.position.array;
 const geo=new T.BufferGeometry(),indices=[];
 for(let i=0;i<idx.length;i+=3){
  const k=idx[i]*3;
  if(Math.abs(p[k])>6&&p[k+1]>117&&p[k+1]<155)indices.push(idx[i],idx[i+1],idx[i+2])
 }
 geo.setAttribute('position',g.attributes.artPosition);
 geo.setIndex(indices);
 const bvh=new MeshBVH(geo,{maxLeafTris:6});
 const arr=geo.index.array;
 let count=0,x=0;
 const sums={};
 bvh.bvhcast(bvh,new T.Matrix4(),{intersectsTriangles:(a,b,i,j)=>{
  if(i>=j)return false;
  for(let k=i*3;k<i*3+3;k++)for(let m=j*3;m<j*3+3;m++)if(inv[arr[k]]===inv[arr[m]])return false;
  if(a.intersectsTriangle(b)){
   count++;
   const k=3*arr[3*i],m=3*arr[3*j],d=Math.hypot(p[k]-p[m],p[k+1]-p[m+1],p[k+2]-p[m+2]);
   x=Math.max(d,x);
   const id=Math.floor(p[k+1]/5)*5;
   sums[id]=(sums[id]||0)+1;
  }
  return false
 }});
 console.log(name,frame,count,x.toFixed(1),JSON.stringify(sums))
}}
