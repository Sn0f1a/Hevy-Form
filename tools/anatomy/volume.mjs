// A global volume bound detects gross collapse or inflation, not a local
// guarantee of tissue incompressibility. Work in cm on the closed surface.
import {createRig} from '../../tests/rig.mjs';
const {body,names,window}=createRig();
const {attributes,index}=body.shell.geometry,tri=index.array;
function volume(p){
 let sum=0;
 for(let f=0;f<tri.length;f+=3){
  const u=tri[f]*3,v=tri[f+1]*3,w=tri[f+2]*3;
  sum+=p[u]*(p[v+1]*p[w+2]-p[v+2]*p[w+1])
      +p[u+1]*(p[v+2]*p[w]-p[v]*p[w+2])
      +p[u+2]*(p[v]*p[w+1]-p[v+1]*p[w]);
 }
 return sum/6;
}
const base=volume(attributes.position.array);
let low=1,high=1,minPose,maxPose,total=0;
for(const name of names)for(const [variant] of window.hfMotionVariants[name]||[['']]){
 const end=name==='Walking lunge'?12:6;
 for(let i=0;i<=end;i++){
  body.pose(name,i/12,variant);
  const el=body.shell.geometry.attributes;
  const ratio=volume(el.artPosition.array)/base;
  if(!Number.isFinite(ratio)||attributes.uv!==el.uv)throw Error('Invalid pose or texture remap '+name);
  if(ratio<low){low=ratio;minPose=[name,variant,i]}
  if(ratio>high){high=ratio;maxPose=[name,variant,i]}
  total++;
 }
}
console.log(JSON.stringify({base,low,high,minPose,maxPose,total}));
if(low<.9||high>1.1)process.exitCode=1;
