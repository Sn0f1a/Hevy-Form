// Build the optional Anatomy Lab arm study from the unchanged, approved HFA2 body.
// Run node tools/anatomy-next/pack-arms.mjs after changing the fields or mesh.
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import anterior from '../../public/anatomy-lab/biceps.js';
import arm from '../../public/anatomy-lab/upper-arm.js';
import studio from '../../public/anatomy-lab/studio.js';

const {groups}=arm;
const file=name=>new URL('../../public/anatomy-lab/'+name,import.meta.url);
const read=name=>Uint8Array.from(readFileSync(file(name))).buffer;

const clamp=x=>Math.min(1,Math.max(0,x));
const ellipse=(du,dv)=>1-du*du-dv*dv;

// Wrap the deltoid over the acromion. Three sectors converge laterally
// towards the deltoid tuberosity. Split them in angular space so they
// stay joined as the surface curves from chest to back.
function shoulder(x,y,z){
  const t=clamp((y-1282)/193);
  const axis=304-.39*(y-1170);
  const a=Math.atan2(.82*(z+19),x-axis);
  const span=.11+2.35*Math.sin(1.48*t);
  const bottom=1282+27*(Math.abs(a)**1.55);
  const inset=(a<0?143:163)+104*(1-t)**2+15*(1-t);
  const cap=Math.min((y-bottom)/54,(1489-y)/39,(span-Math.abs(a))/.63,(x-inset)/36);
  const split=.12+.65*Math.sin(1.65*t);
  const middle=1-(a/split)**2;
  return [Math.min(cap,(y-1310)/24,(a-split)/.58), Math.min(cap,middle),
    Math.min(cap,(y-1310)/24,(-a-split)/.58)];
}

function posterior(x,y,z){
  const t=(y-1170)/192;
  const u=x-(305-75*t);
  const rear=(-z-18)/28;
  // The long head reaches further up on the medial side. The two
  // superficial bellies frame the common distal tendon at the olecranon.
  const edge=(u-5-3*t)/15;
  const tendon=clamp((1232-y)/58);
  const underCap=y<1282?1:-Math.max(...shoulder(x,y,z))-.12;
  const long=Math.min(rear,-edge,underCap,
    ellipse((u+10+7*tendon)/(19+12*Math.sin(Math.PI*t)),(t-.61)/.49));
  const lateral=Math.min(rear,edge,underCap,
    ellipse((u-24-9*tendon)/(15+16*Math.sin(Math.PI*t)),(t-.44)/.465));
  // The medial head is deep. It is never assigned to the surface layer.
  const medial=Math.min(rear,ellipse((u+3)/29,(y-1240)/86));
  return [long,lateral,medial];
}

function weights(rest,name){
  if(!Object.hasOwn(groups,name))throw RangeError('Unknown upper arm group');
  const result=new Float32Array(rest.length).fill(-1);
  const front=name==='biceps'?anterior.weights(rest):null;
  for(let i=0,k=0;i<rest.length;i+=3,k+=2){
    const x=Math.abs(rest[i]),y=rest[i+1],z=rest[i+2];
    if(y<1140||y>1500||x<125||x>370)continue;
    let field;
    if(front){
      const u=x-304+.4*(y-1170);
      const deep=Math.min((z-4)/28,ellipse((u-4)/36,(y-1241)/85));
      field=[front[k],front[k+1],deep];
    }else field=name==='triceps'?posterior(x,y,z):shoulder(x,y,z);
    for(let j=0;j<3;j++)result[i+j]=Math.max(-1,Math.min(1,field[j]));
  }
  return result;
}

// Sculpt each superficial belly once, in millimetres, before skinning.
// Labels stay on the original vertex IDs. Changing a selection therefore
// cannot inflate the arm or move the boundary relative to the muscle.
function sculpt(rest,index,fields){
  const peaks={biceps:5.8,triceps:8.2,delts:6.8};
  const height=new Float32Array(rest.length/3).fill(-1);
  const amplitude=new Float32Array(height.length);
  // One-ring surface neighbours only. Never smooth through an armpit or
  // across the gap between the forearm and biceps in a flexed pose.
  const rings=new Map();
  for(let i=0;i<rest.length;i+=3){
    const x=Math.abs(rest[i]),y=rest[i+1];
    if(x>125&&x<370&&y>1130&&y<1510)rings.set(i,[]);
  }
  const offset=new Float32Array(rest.length);
  for(let i=0;i<index.length;i+=3){
    const a=3*index[i],b=3*index[i+1],c=3*index[i+2];
    if(!rings.has(a)&&!rings.has(b)&&!rings.has(c))continue;
    rings.get(a)?.push(b);rings.get(b)?.push(c);rings.get(c)?.push(a);
    const ux=rest[b]-rest[a],uy=rest[b+1]-rest[a+1],uz=rest[b+2]-rest[a+2];
    const vx=rest[c]-rest[a],vy=rest[c+1]-rest[a+1],vz=rest[c+2]-rest[a+2];
    for(const k of [a,b,c]){
      offset[k]+=uy*vz-uz*vy;
      offset[k+1]+=uz*vx-ux*vz;
      offset[k+2]+=ux*vy-uy*vx;
    }
  }
  // Round local irregularities where the deltoid narrows at its insertion.
  // The same filtered field drives the physical contour and the sharp ID edge.
  const delts=fields.delts;
  for(let pass=0;pass<2;pass++){
    const before=delts.slice();
    for(const [k,ring] of rings)for(let j=0;j<3;j++){
      let sum=0;
      for(const v of ring)sum+=before[v+j];
      delts[k+j]=.51*before[k+j]+.49*sum/ring.length;
    }
  }
  for(const [name,{deep}] of Object.entries(groups)){
    const field=fields[name];
    for(let i=0;i<height.length;i++){
      for(let j=0;j<(deep===null?3:2);j++){
        if(field[3*i+j]<=height[i])continue;
        height[i]=field[3*i+j];
        amplitude[i]=peaks[name];
      }
    }
  }

  const smooth=x=>clamp(x)**2*(3-2*clamp(x));
  for(let k=0;k<rest.length;k+=3){
    const field=height[k/3];
    const belly=amplitude[k/3]*smooth((field+.29)/1.29);
    const groove=1.45*Math.exp(-((field/.22)**2));
    const amount=rings.has(k)&&field>-.8?(belly-groove):0;
    const scale=amount/(Math.hypot(offset[k],offset[k+1],offset[k+2])||1);
    offset[k]*=scale;offset[k+1]*=scale;offset[k+2]*=scale;
  }
  const prev=offset.slice();
  for(let pass=0;pass<4;pass++){
    prev.set(offset);
    for(const [k,ring] of rings){
      let x=0,y=0,z=0;
      for(const v of ring){x+=prev[v];y+=prev[v+1];z+=prev[v+2]}
      const w=.57/ring.length;
      offset[k]=.43*prev[k]+w*x;
      offset[k+1]=.43*prev[k+1]+w*y;
      offset[k+2]=.43*prev[k+2]+w*z;
    }
  }
  const surface=rest.slice();
  for(const k of rings.keys()){
    // Preserve the shoulder girdle, chest, elbow crease and forearm.
    const taper=smooth((Math.abs(rest[k])-145)/49)*smooth((rest[k+1]-1150)/44)*smooth((1500-rest[k+1])/40);
    for(let j=k;j<k+3;j++)surface[j]+=taper*offset[j];
  }
  return surface;
}


export function packArms(){
  const data=read('body.bin'),header=new DataView(data);
  const n=header.getUint32(4,true),f=header.getUint32(8,true);
  const rest=Float32Array.from(new Int16Array(data,12,n*3),v=>v/16);
  const index=new Uint16Array(data,12+6*n,3*f);
  const fitted=studio.join(data,read('studio.bin'));
  const fields=Object.fromEntries(Object.keys(groups).map(name=>[name,weights(rest,name)]));
  const surface=sculpt(rest,index,fields);
  const output=Buffer.alloc(8+19*n);
  output.write('HFA3');
  let at=8;
  for(let i=0;i<n;i++){
    const k=3*i;
    const delta=[0,1,2].map(j=>Math.round((surface[k+j]-rest[k+j])*256));
    const scores=new Array(9);
    for(const [name,{ids}] of Object.entries(groups)){
      ids.forEach((id,j)=>scores[id-2]=Math.round(127*fields[name][k+j]));
    }
    if(delta.every(v=>v===0)&&scores.every(v=>v===-127))continue;
    const target=fitted.sourceMap[i];
    if(target<0)throw Error('Arm outside shared body');
    output.writeUInt16LE(i,at);
    output.writeUInt16LE(target,at+2);
    delta.forEach((v,j)=>output.writeInt16LE(v,at+4+2*j));
    scores.forEach((v,j)=>output.writeInt8(v,at+10+j));
    at+=19;
  }
  output.writeUInt32LE((at-8)/19,4);
  return output.subarray(0,at);
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  writeFileSync(file('arms.bin'),packArms());
}
