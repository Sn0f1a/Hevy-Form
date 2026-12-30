// Report surface strain separately for the torso, arm and joint, never
// confuse the texture's changing appearance with sliding texture coordinates.
import {createRig} from '../../tests/rig.mjs';
const{body}=createRig();
const {index,attributes}=body.shell.geometry,p=attributes.position.array;
const regions={lat:[],arm:[],elbow:[],fold:[]};
for(let i=0;i<index.count;i++){
 const a=index.array[i]*3,b=index.array[i%3===2?i-2:i+1]*3;
 if(a>b)continue;
 const len=Math.hypot(p[a]-p[b],p[a+1]-p[b+1],p[a+2]-p[b+2]);
 if(len<.09)continue;
 const x=Math.abs(p[a]),y=p[a+1],z=p[a+2],arm=attributes.segment.getX(a/3);
 const region=y>=108&&y<120&&arm?'elbow':arm&&y>=120&&y<136?'arm':x>=9&&x<18&&y>109&&y<133&&z< -2&&!arm?'lat':x>15&&x<25&&y>=125&&y<145?'fold':null;
 if(region)regions[region].push([a,b,len]);
}
const q=(samples,t)=>samples[Math.floor(t*samples.length)];
for(const name of ['Dead hang','Pull-up','Chin-up','Commando pull-up','Parallel bar dip','Cable biceps curl','Front lever','Back lever','Full planche','Handstand','Push-up']){
 const report={};
 for(let i=0;i<=12;i++){
  body.pose(name,i/24);
  const a=body.shell.geometry.attributes.artPosition.array;
  if(!a.every(Number.isFinite))throw Error("Nonfinite pose in "+name);
  for(const [key,edges] of Object.entries(regions)){
   const r=edges.map(([k,l,d])=>Math.hypot(a[k]-a[l],a[k+1]-a[l+1],a[k+2]-a[l+2])/d).sort((a,b)=>a-b);
   const v=report[key]??=[1,1,1];
   v[0]=Math.min(v[0],q(r,.05));v[1]=Math.max(v[1],q(r,.95));v[2]=Math.max(v[2],q(r,.99));
  }
 }
 console.log(name,JSON.stringify(report,(k,v)=>typeof v==='number'?+v.toFixed(3):v))
}
