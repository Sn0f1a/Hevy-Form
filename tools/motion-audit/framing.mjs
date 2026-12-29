// Bake the union of complete guides in centimetres. No sampling at app startup.
import {readFileSync,writeFileSync} from 'node:fs';
import {createRig} from '../../tests/rig.mjs';
const {body,names,window,THREE:T}=createRig();
const bounds={};
const v=new T.Vector3();
for(const name of names){
 const box=new T.Box3();
 let yaw,pitch;
 for(const [variant] of window.hfMotionVariants[name]||[['']]){
  const steps=name==='Walking lunge'?24:12;
  for(let f=0;f<=steps;f++){
   const cam=body.pose(name,f/24,variant);
   yaw??=cam[4];pitch??=cam[5];
   const p=body.shell.geometry.attributes.artPosition;
   for(let i=0;i<p.count;i++)box.expandByPoint(v.fromBufferAttribute(p,i));
   for(const side of body.sides)for(const m of side.digitShells){
    v.copy(m.geometry.boundingSphere.center).applyQuaternion(side.hand.quaternion).add(side.hand.position);
    const radius=m.geometry.boundingSphere.radius;
    box.expandByPoint(v.addScalar(radius));box.expandByPoint(v.addScalar(-2*radius));
   }
   if(/\((barbell|smith machine)\)/.test(name)){
    const width=name.includes('smith')?88:110;
    box.expandByPoint(v.copy(body.bar.position).addScalar(22.5).setX(width));
    box.expandByPoint(v.copy(body.bar.position).addScalar(-22.5).setX(-width))
   }
   if(/dumbbell|cable/i.test(name))for(const g of body.audit.grips){
    box.expandByPoint(v.copy(g.anchor).addScalar(14));box.expandByPoint(v.addScalar(-28))
   }
  }
 }
 if(/cable/i.test(name)){
  yaw=1.18;
  box.expandByPoint(v.set(-53,177,108));box.expandByPoint(v.set(57,0,-14))
 }
 if(name==='Walking lunge')pitch=.26;
 if(name==='Bench dip')box.expandByPoint(v.set(0,0,-46));
 if(name==='L-sit')box.expandByPoint(v.set(0,0,-30));
 if(name.includes('smith'))box.expandByPoint(v.set(0,name.startsWith('Squat')?192:137,0));
 bounds[name]=[...box.min.floor().toArray(),...box.max.ceil().toArray(),yaw,pitch];
 if(!bounds[name].every(Number.isFinite))throw Error(name);
}
const file=new URL('../../public/model4322.js',import.meta.url);
const src=readFileSync(file,'utf8');
if(!src.includes('const motionBounds='))throw Error('Missing framing hook');
const data=JSON.stringify(bounds,null,0).replaceAll('],','],\n');
writeFileSync(file,src.replace(/const motionBounds=[\s\S]*?;\/\/ baked/, 'const motionBounds='+data+';// baked'));
console.log('Baked',names.length,'profiles',JSON.stringify(bounds['Pull-up']));
