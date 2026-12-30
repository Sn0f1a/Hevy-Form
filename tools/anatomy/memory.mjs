// Run with node --expose-gc, optionally followed by a reference checkout.
// Counts ArrayBuffer storage retained by a single rig, not browser or GPU RAM.
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
if(!global.gc)throw Error('Use node --expose-gc tools/anatomy/memory.mjs');
const {createRig}=await import(pathToFileURL(resolve(process.argv[2]||'.','tests/rig.mjs')));
global.gc();
const base=process.memoryUsage().arrayBuffers;
const {body}=createRig();
for(const name of ['Bodyweight squat','Walking lunge']){
 const frames=name==='Walking lunge'?120:61;
 for(let i=0;i<frames;i++)body.pose(name,i/120);
 global.gc();
 const bytes=process.memoryUsage().arrayBuffers-base;
 const probe=16.5/120;
 console.log(JSON.stringify({name,frames,bytes,interpolation:body.shell.userData.playTime(name,'',probe)===probe}));
}
