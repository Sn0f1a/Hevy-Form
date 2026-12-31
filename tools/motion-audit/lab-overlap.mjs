// Triangle SAT on the floating-point coordinates sent to the GPU.
// Test both face normals, the edge cross products and in-plane axes for
// coplanar faces. A positive gap along ANY axis rules out contact.
import {Vector3} from 'three';
const axis=new Vector3(),edges=()=>[new Vector3(),new Vector3(),new Vector3()];
const e=edges(),f=edges(),normalA=new Vector3(),normalB=new Vector3();
function separated(a,b,u){
  const aa=a.a.dot(u),ab=a.b.dot(u),ac=a.c.dot(u);
  const ba=b.a.dot(u),bb=b.b.dot(u),bc=b.c.dot(u);
  const margin=1e-8*u.length();
  return Math.max(aa,ab,ac)+margin<Math.min(ba,bb,bc) ||
         Math.max(ba,bb,bc)+margin<Math.min(aa,ab,ac);
}

export function overlap(a,b){
  e[0].subVectors(a.b,a.a);e[1].subVectors(a.c,a.b);e[2].subVectors(a.a,a.c);
  f[0].subVectors(b.b,b.a);f[1].subVectors(b.c,b.b);f[2].subVectors(b.a,b.c);
  normalA.crossVectors(e[0],e[1]);normalB.crossVectors(f[0],f[1]);
  if(separated(a,b,normalA)||separated(a,b,normalB))return false;
  for(let i=0;i<3;i++){
    if(separated(a,b,axis.crossVectors(e[i],normalA)) ||
       separated(a,b,axis.crossVectors(f[i],normalB)))return false;
    for(let j=0;j<3;j++)if(separated(a,b,axis.crossVectors(e[i],f[j])))return false;
  }
  return true;
}
