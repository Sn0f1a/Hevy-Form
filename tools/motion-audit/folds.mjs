// Test non-neighbouring triangles on the actual welded surface. Adjacent
// UV copies are neighbours even when their render indices differ.
import {MeshBVH,ExtendedTriangle} from 'three-mesh-bvh';
import * as T from 'three';
import {createRig} from '../../tests/rig.mjs';
const {body,inv,names,window}=createRig();
const args=process.argv.slice(2).filter(arg=>arg!=='--full');
const full=process.argv.includes('--full');
const between=process.env.HF_BETWEEN==='1';
const steps=Number(process.env.HF_FOLD_STEPS||4);
const lower=Number(process.env.HF_FOLD_MIN||94);
const moves=args.includes('--all')?names:args.length?args:['Pull-up','Chin-up','Parallel bar dip','Push-up','Bench press (barbell)','Lateral raise (dumbbell)','Cable biceps curl'];
const identity=new T.Matrix4(),a=new ExtendedTriangle(),b=new ExtendedTriangle();
const mesh=body.shell.geometry,idx=mesh.index.array,p=mesh.attributes.position.array;
const indices=[],bind=args.includes('--bind');
if(!Number.isInteger(steps)||steps<1||!Number.isFinite(lower))throw Error('Invalid settings');
for(let i=0;i<idx.length;i+=3){
 const k=idx[i]*3;
 if(bind||full||Math.abs(p[k])>6&&p[k+1]>lower&&p[k+1]<155)indices.push(idx[i],idx[i+1],idx[i+2]);
}
const geo=new T.BufferGeometry();
geo.setAttribute('position',mesh.attributes.position);
geo.setIndex(indices);
const tree=new MeshBVH(geo,{maxLeafTris:6});
const arr=geo.index.array,boxes=new Float32Array(arr.length*2);
function triangle(t,i){
 const pos=geo.attributes.position;
 t.a.fromBufferAttribute(pos,arr[i]);
 t.b.fromBufferAttribute(pos,arr[i+1]);
 t.c.fromBufferAttribute(pos,arr[i+2]);
 t.needsUpdate=true;
}
function report(name,frame){
 const q=geo.attributes.position.array;
 if(!q.every(Number.isFinite))throw Error('Nonfinite pose in '+name);
 tree.refit();
 for(let i=0;i<arr.length;i+=3){
  const u=3*arr[i],v=3*arr[i+1],w=3*arr[i+2];
  for(let k=0;k<3;k++){
   boxes[2*i+k]=Math.min(q[u+k],q[v+k],q[w+k]);
   boxes[2*i+k+3]=Math.max(q[u+k],q[v+k],q[w+k]);
  }
 }
 let count=0,x=0;
 const sums={};
 tree.bvhcast(tree,identity,{intersectsRanges:(l,n,r,m)=>{
  if(l>r)return false;
  for(let i=l*3;i<3*(l+n);i+=3){
   next:for(let j=Math.max(i+3,r*3);j<3*(r+m);j+=3){
    for(let k=0;k<3;k++)if(boxes[2*i+k]>boxes[2*j+k+3]||boxes[2*j+k]>boxes[2*i+k+3])continue next;
    for(let k=i;k<i+3;k++)for(let v=j;v<j+3;v++)if(inv[arr[k]]===inv[arr[v]])continue next;
    triangle(a,i);triangle(b,j);
    if(!a.intersectsTriangle(b))continue;
    count++;
    const u=3*arr[i],v=3*arr[j];
    x=Math.max(x,Math.hypot(p[u]-p[v],p[u+1]-p[v+1],p[u+2]-p[v+2]));
    const id=Math.floor(p[u+1]/5)*5;
    sums[id]=(sums[id]||0)+1;
   }
  }
  return false;
 }});
 console.log(name,frame,count,x.toFixed(1),JSON.stringify(sums));
 if(count)process.exitCode=1;
}
if(bind)report('Bind',0);
else for(const name of moves){
 if(!names.includes(name))throw Error('Unknown move '+name);
 for(const [variant] of window.hfMotionVariants[name]||[['']]){
  const end=name==='Walking lunge'?2*steps:steps;
  if(process.env.HF_WARM==='1'||between){
   if(60%steps!==0)throw Error('Use steps that divide 60 to check cached frames');
   for(let f=0;f<=end;f++)body.pose(name,f/(2*steps),variant);
   // Leave the last frame for a different cached sample before replay.
   body.pose(name,1/(2*steps),variant);
  }
  for(let f=0;f<=end;f++){
   const t=f/(2*steps);
   if(between){
    // Exercise the playback interpolation, including the final return
    // towards the first frame in the walking cycle.
    const delta=f===end?-1/120:1/120,mid=t+delta/2;
    body.pose(name,t+delta,variant);
    if(body.shell.userData.playTime(name,variant,mid)!==mid)throw Error('Missing neighbours for '+name);
    body.audit.playing=true;
    body.pose(name,mid,variant);
    body.audit.playing=false;
   }else body.pose(name,t,variant);
   geo.setAttribute('position',body.shell.geometry.attributes.artPosition);
   report(name+(variant?' / '+variant:''),f);
  }
 }
}
