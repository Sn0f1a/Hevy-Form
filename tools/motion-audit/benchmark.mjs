// CPU time, not browser FPS. Run from the repo root or pass a different checkout.
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const {createRig}=await import(pathToFileURL(resolve(process.argv[2]||'.','tests/rig.mjs')));
const {body}=createRig();
const profiles=['Bodyweight squat','Pull-up','Reverse crunch','Standing calf raise'];
function sample(name){
  const t=process.cpuUsage();
  for(let i=0;i<60;i++)body.pose(name,i/120);
  const {user,system}=process.cpuUsage(t);
  return (user+system)/60000;
}
// Prime V8 on a different profile. Compare the first 60 samples with three
// further passes on exactly the same mesh and report the median warm pass.
sample('Push-up');
for(const name of profiles){
  const cold=sample(name);
  const warm=Array.from({length:3},()=>sample(name)).sort((a,b)=>a-b)[1];
  console.log(name,cold.toFixed(2),warm.toFixed(2));
}
