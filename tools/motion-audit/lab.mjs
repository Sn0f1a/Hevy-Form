// Test the motion solver on the packed surfaces used by the viewer.
// A complete playback returns over the same poses. Sweep each distinct
// half-cycle including both ends and the midpoint.
import {readFileSync} from 'node:fs';
import {BufferAttribute,BufferGeometry,Matrix4,Vector3,Line3} from 'three';
import {MeshBVH,ExtendedTriangle} from 'three-mesh-bvh';
import studio from '../../public/anatomy-lab/studio.js';
import motion from '../../public/anatomy-lab/motion.js';
import arm from '../../public/anatomy-lab/upper-arm.js';
import {overlap} from './lab-overlap.mjs';
import assert from 'node:assert/strict';

// Controls for the narrow phase. Both flat triangles in the first
// test have overlapping bounding boxes but a visible diagonal gap.
function triangle(a,b,c){
  const tri=new ExtendedTriangle();
  tri.a.set(...a);tri.b.set(...b);tri.c.set(...c);
  return tri;
}
const floor=triangle([0,0,0],[2,0,0],[0,2,0]);
assert.equal(overlap(floor,triangle([2,2,0],[2,1,0],[1,2,0])),false);
assert.equal(overlap(floor,triangle([1,0,0],[2,1,0],[0,1,0])),true);
assert.equal(overlap(floor,triangle([1,1,0],[2,1,0],[1,2,0])),true);
assert.equal(overlap(floor,triangle([0,0,1],[2,0,1],[0,2,1])),false);
assert.equal(overlap(floor,triangle([.5,.5,-1],[1,.5,1],[.5,1,1])),true);

const read=file=>readFileSync(new URL('../../public/anatomy-lab/'+file,import.meta.url));
const file=read('body.bin'),keys=read('faces.bin'),arms=Uint8Array.from(read('arms.bin')).buffer;
const n=file.readUInt32LE(4),f=file.readUInt32LE(8);
const base=Float32Array.from(new Int16Array(file.buffer,file.byteOffset+12,3*n),p=>p/16);
const faces=new Uint16Array(file.buffer,file.byteOffset+12+6*n,3*f);
function shape(style){
  const pos=base.slice();
  if(style<3)for(let i=12;i<keys.length;i+=24){
    const id=keys.readUInt16LE(i);
    for(let k=0;k<3;k++)pos[3*id+k]=keys.readInt16LE(i+2+6*style+2*k)/16;
  }
  return pos;
}

function check(source,name,elements=faces){
  const head=name==='nod'||name==='turn';
  const rest=arm.load(arms,source,elements!==faces).rest;
  const f=elements.length/3;
  const p=rest.slice(),solver=motion.build(rest,source,elements,name==='press'?motion.pressPatch(Uint8Array.from(read('press.bin')).buffer,elements!==faces):null),geo=new BufferGeometry();
  geo.setAttribute('position',new BufferAttribute(p,3));
  geo.setIndex(Array.from(elements));
  const tree=new MeshBVH(geo,{maxLeafTris:6});
  const index=geo.index.array;
  const a=new ExtendedTriangle(),b=new ExtendedTriangle(),identity=new Matrix4();
  const active=new Uint8Array(f),boxes=new Float32Array(f*6);
  const lens=new Float32Array(f*3),stretch=[];
  const point=(v,k)=>v.set(p[k],p[k+1],p[k+2]);
  const position=(tri,i)=>{
    point(tri.a,index[i]*3);point(tri.b,index[i+1]*3);point(tri.c,index[i+2]*3);
    tri.needsUpdate=true;
  };
  const edge=(u,v)=>Math.sqrt((p[u]-p[v])**2+(p[u+1]-p[v+1])**2+(p[u+2]-p[v+2])**2);
  function refresh(initial){
    stretch.length=0;
    for(let k=0;k<f;k++){
      if(!initial&&!active[k])continue;
      const i=k*3,u=index[i]*3,v=index[i+1]*3,w=index[i+2]*3;
      if(initial){
        const moves=j=>(name==='raise'||name==='press')?Math.abs(p[j])>=24&&p[j+1]>=700&&p[j+1]<=1540:
          head?p[j+1]>1430:Math.abs(p[j])>140&&p[j+1]>668&&p[j+1]<1505;
        active[k]=Number(moves(u)||moves(v)||moves(w));
        lens[i]=edge(u,v);lens[i+1]=edge(v,w);lens[i+2]=edge(w,u);
      }else{
        stretch.push(edge(u,v)/lens[i],edge(v,w)/lens[i+1],edge(w,u)/lens[i+2]);
      }
      for(let d=0;d<3;d++){
        boxes[2*i+d]=Math.min(p[u+d],p[v+d],p[w+d]);
        boxes[2*i+3+d]=Math.max(p[u+d],p[v+d],p[w+d]);
      }
    }
  }
  refresh(true);
  return function report(pose){
    solver.apply(p,pose);
    assert.ok(p.every(Number.isFinite));
    tree.refit();refresh(false);
    let count=0,candidates=0,location,libraryOnly=0,extra=0;
    tree.bvhcast(tree,identity,{intersectsRanges(l,n,r,m){
      if(l>r)return false;
      for(let i=3*l;i<3*(l+n);i+=3){
        next:for(let j=Math.max(i+3,3*r);j<3*(r+m);j+=3){
          if(!active[i/3]&&!active[j/3])continue;
          for(let d=0;d<3;d++)if(boxes[2*i+d]>boxes[2*j+d+3]||boxes[2*j+d]>boxes[2*i+d+3])continue next;
          for(let u=i;u<i+3;u++)for(let v=j;v<j+3;v++)if(index[u]===index[v])continue next;
          position(a,i);position(b,j);candidates++;
          const library=a.intersectsTriangle(b),contact=overlap(a,b);
          if(library&&!contact)libraryOnly++;
          if(!library&&contact)extra++;
          if(contact){
            if(!count && process.env.LAB_DEBUG)console.error(JSON.stringify({name:pose.name,angle:pose.angle,a:a.points,b:b.points,indices:[...index.slice(i,i+3),...index.slice(j,j+3)]}));
            if(!count)location=[...rest.slice(index[i]*3,index[i]*3+3)].map(Math.round);
            count++;
          }
        }
      }
      return false;
    }});
    let min=1,max=1,collapsed=0,expanded=0;
    for(const ratio of stretch){
      min=Math.min(min,ratio);max=Math.max(max,ratio);
      if(ratio<.25)collapsed++;
      if(ratio>2.5)expanded++;
    }
    // Bound the weight heads by full cylinders (including the chamfers).
    // For the handle, find the actual nearest point on every nearby face.
    let clearance;
    if((name==='press'||motion.isCurl(name))&&pose.loaded){
      const {grip,axis}=motion.landmarks(pose);
      let bar=Infinity,plates=Infinity;
      for(const side of [-1,1]){
        const mid=new Vector3(side*grip[0],grip[1],grip[2]);
        const dir=new Vector3(side*axis[0],axis[1],axis[2]);
        const segment=new Line3(mid.clone().addScaledVector(dir,-160),mid.clone().addScaledVector(dir,160));
        assert.ok(Math.abs(mid.x)>160,'weights overlap');
        for(let i=0;i<index.length;i+=3){
          const k=3*index[i];
          if(Math.abs(p[k]-mid.x)>225||Math.abs(p[k+1]-mid.y)>225)continue;
          position(a,i);
          const along=a.points.map(pt=>pt.dot(dir)-mid.dot(dir));
          const radial=a.closestPointToSegment(segment);
          if(Math.max(...along)>=-78&&Math.min(...along)<=78)bar=Math.min(bar,radial-15);
          if(radial<=66.4&&Math.min(...along)<=143&&Math.max(...along)>=-143)plates=Math.min(plates,77-Math.max(...along.map(Math.abs)));
        }
      }
      clearance={bar,plates};
      if(bar<0||plates<0)process.exitCode=1;
    }
    return {clearance,angle:+pose.angle.toFixed(2),candidates,count,libraryOnly,extra,location,min:+min.toFixed(3),max:+max.toFixed(3),collapsed,expanded};
  };
}

const steps=Number(process.env.LAB_STEPS||24),labels=['Natural','Sculpted','Soft','Realistic','Studio'];
const fitted=studio.join(Uint8Array.from(file).buffer,Uint8Array.from(read('studio.bin')).buffer);
assert(Number.isInteger(steps)&&steps>0&&steps%2===0);
const names=process.argv.slice(2);
for(const name of names)assert(Object.hasOwn(motion.modes,name),'Unknown motion '+name);
for(const name of Object.keys(motion.modes)){
  if(names.length&&!names.includes(name))continue;
  const head=name==='turn'||name==='nod';
  for(const i of head?[0,1,2,3,4]:[0,4]){
    const run=i===4?check(fitted.rest,name,fitted.index):check(shape(i),name);
    const results=[];
    for(let k=0;k<=steps;k++){
      const report=run({...motion.sample(name,k/(2*steps)),loaded:!!process.env.LAB_LOADED});
      if(report.count||report.collapsed||report.expanded)process.exitCode=1;
      results.push(report);
    }
    console.log(JSON.stringify({name,style:labels[i],results}));
  }
}
