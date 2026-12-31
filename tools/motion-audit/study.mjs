// Test the packed lab mesh in mm. Excludes pairs sharing a vertex.
import { readFileSync } from 'node:fs';
import { MeshBVH, ExtendedTriangle } from 'three-mesh-bvh';
import { BufferAttribute, BufferGeometry, Matrix4, Box3 } from 'three';
import assert from 'node:assert/strict';

const data=readFileSync(process.argv[2]||new URL('../../public/anatomy-lab/body.bin',import.meta.url));
const v=data.readUInt32LE(4), f=data.readUInt32LE(8), geo=new BufferGeometry();
geo.setAttribute('position',new BufferAttribute(Float32Array.from(
  new Int16Array(data.buffer,data.byteOffset+12,v*3),x=>x/16),3));
geo.setIndex(new BufferAttribute(new Uint16Array(data.buffer,data.byteOffset+12+6*v,3*f),1));
const tree=new MeshBVH(geo,{maxLeafTris:6});
const pos=geo.attributes.position, indices=geo.index.array;
const a=new ExtendedTriangle(),b=new ExtendedTriangle(), boxA=new Box3(),boxB=new Box3();
function read(tri,box,i){
  tri.setFromAttributeAndIndices(pos,indices[i],indices[i+1],indices[i+2]);
  tri.needsUpdate=true;
  box.makeEmpty().expandByPoint(tri.a).expandByPoint(tri.b).expandByPoint(tri.c);
}
let hits=0, tests=0;
tree.bvhcast(tree,new Matrix4(),{intersectsRanges(l,n,r,m){
  if(l>r)return false;
  for(let i=3*l;i<3*(l+n);i+=3){
    read(a,boxA,i);
    next:for(let j=Math.max(i+3,3*r);j<3*(r+m);j+=3){
      read(b,boxB,j);
      if(!boxA.intersectsBox(boxB))continue;
      for(let u=i;u<i+3;u++)for(let v=j;v<j+3;v++)if(indices[u]===indices[v])continue next;
      tests++;
      if(a.intersectsTriangle(b)){
        if(++hits<=8)console.log(a.a.toArray(),b.a.toArray());
      }
    }
  }
  return false;
}});
console.log({vertices:v,triangles:f,nonAdjacentCandidates:tests,intersections:hits});
assert.equal(hits,0);
