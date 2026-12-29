// Adjacent and opposing fingers. Test actual surfaces, not just joint centres.
import {MeshBVH} from 'three-mesh-bvh';
import * as T from 'three';
import {createRig} from '../../tests/rig.mjs';
const {body,window,names}=createRig();
body.shell.userData.solveArticulation=()=>{};
const cache=new WeakMap(),local=new Map();
let tested=0,failed=0;
for(const name of ['',...names])for(const [variant] of window.hfMotionVariants[name]||[['']]){
  const hits=new Set();
  for(let f=0;f<=12;f++){
    body.pose(name,f/12,variant);
    body.root.updateMatrixWorld(true);
    const digits=body.sides.flatMap(s=>s.digitShells);
    const boxes=digits.map(o=>new T.Box3().setFromObject(o,true));
    for(let i=0;i<digits.length;i++)for(let j=i+1;j<digits.length;j++){
      const a=digits[i],b=digits[j];
      if(!boxes[i].intersectsBox(boxes[j]))continue;
      // Two digits on the same hand share one rigid transformation.
      // Re-test on any shape change, including the radius of a new grip.
      const key=a.parent===b.parent?i+'/'+j+':'+body.sides[Math.floor(i/5)].lastShape:null;
      if(key&&local.has(key)){
        if(local.get(key))hits.add(i+'/'+j);
        continue;
      }
      if(!cache.has(a)){
        const clone=a.geometry.clone();
        clone.setAttribute('position',a.geometry.attributes.position);
        cache.set(a,new MeshBVH(clone));
      }
      const tree=cache.get(a);
      tree.refit();
      const xf=new T.Matrix4().copy(a.matrixWorld).invert().multiply(b.matrixWorld);
      const contact=tree.intersectsGeometry(b.geometry,xf);
      if(key)local.set(key,contact);
      if(contact)hits.add(i+'/'+j);
    }
    tested++;
  }
  if(hits.size){console.log(name,variant,[...hits].join(' '));failed++}
}
console.log({tested,failed});
process.exitCode=Number(failed>0);
