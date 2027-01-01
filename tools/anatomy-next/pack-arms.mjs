// Build the optional Anatomy Lab arm study from the unchanged, approved HFA2 body.
// Run node tools/anatomy-next/pack-arms.mjs after changing the fields or mesh.
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import anterior from '../../public/anatomy-lab/biceps.js';
import arm from '../../public/anatomy-lab/upper-arm.js';
import studio from '../../public/anatomy-lab/studio.js';

const groups=Object.fromEntries(Object.entries(arm.groups).filter(([,g])=>!g.procedural));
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

// Follow the aligned wrist in posture.py. In the untilted section the
// positive lateral axis points towards the thumb, anterior towards the palm.
function polar(x,y,z){
  const distal=clamp((1160-y)/210);
  const cx=y>1160?308-.39*(y-1160):308+54*distal+10*Math.sin(Math.PI*distal);
  const cz=-6+43*distal;
  const r=clamp((1182-y)/283);
  const theta=Math.atan2(z-cz,x-cx)-.94*r*r*(3-2*r);
  return {theta,distal};
}
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));

function forearm(x,y,z){
  const {theta,distal}=polar(x,y,z);
  // Brachioradialis spans the elbow, then narrows towards the radial styloid.
  const length=clamp((1232-y)/266);
  const belly=Math.sin(Math.PI*length);
  // Keep the proximal fibres on the lateral ridge. The medial edge
  // passes beside the cubital fossa rather than entering the fold.
  const reach=clamp((y-1105)/67);
  const path=.09+.44*belly+.215*reach*reach*(3-2*reach);
  const along=(y-1088)/122;
  const radial=ellipse(wrap(theta-path)/(.25+.35*belly),along>0?along**1.65:along);
  // Model the wrist and finger compartments as two fans. Their proximal
  // ends approach the medial and lateral epicondyles respectively.
  const front=Math.min(ellipse(wrap(theta-2.39+.72*distal)/1.24,(y-1064)/96),(1148-y)/30);
  const back=ellipse(wrap(theta+.87+1.02*distal)/1.32,(y-1066)/98);
  const edge=-radial-.08;
  return [Math.min(front,edge),Math.min(back,edge),radial];
}

// Subdivide the two overview compartments without adding another layer
// of tissue. Theta is measured from the radius towards the palm.
function detailFields(rest,fields){
  const {forearms,flexors,extensors}=fields;
  for(let k=0;k<rest.length;k+=3){
    if(forearms[k]<=0&&forearms[k+1]<=0)continue;
    const y=rest[k+1],{theta}=polar(Math.abs(rest[k]),y,rest[k+2]);
    // The pronator crosses from the medial elbow to the mid-radius.
    // FCR diverges distally. FCU follows the ulnar border towards the pisiform.
    const t=clamp((1142-y)/160);
    const pt=ellipse(wrap(theta-(2.22-1.10*clamp((1144-y)/89)))/.405,(y-1099)/48);
    const fcr=ellipse(wrap(theta-(2.41-1.16*t+.11*t*t))/.40,(y-1058)/80);
    const fcu=ellipse(wrap(theta-(2.84-.38*t))/.40,(y-1063)/84);
    // Leave the central posterior compartment for the digital extensors.
    const ecr=ellipse(wrap(theta+.57+.76*t)/.50,(y-1067)/91);
    const ecu=ellipse(wrap(theta+1.57+.62*t)/.43,(y-1061)/86);
    // The same shared separator is used on both sides of each boundary,
    // including the triangles whose vertices straddle that boundary.
    for(const [target,limit,scores] of [[flexors,forearms[k],[pt,fcr,fcu]],
                                          [extensors,forearms[k+1],[ecr,ecu]]]){
      const bounded=scores.map(v=>Math.max(-1,v));
      for(const [j,value] of bounded.entries()){
        const next=Math.max(...bounded.filter((_,m)=>m!==j));
        target[k+j]=Math.max(-1,Math.min(limit-.055,value,(value-next)*.82-.065));
      }
    }
  }
}

function weights(rest,name){
  if(!Object.hasOwn(groups,name))throw RangeError('Unknown upper arm group');
  const result=new Float32Array(rest.length).fill(-1);
  if(groups[name].parent)return result;
  const front=name==='biceps'?anterior.weights(rest):null;
  for(let i=0,k=0;i<rest.length;i+=3,k+=2){
    const x=Math.abs(rest[i]),y=rest[i+1],z=rest[i+2];
    if(name==='forearms'){
      if(y>=953&&y<1230&&x>242&&x<408)result.set(forearm(x,y,z).map(v=>Math.max(-1,v)),i);
      continue;
    }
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
function sculpt(rest,index,fields,lowerArm,surface){
  const peaks={biceps:5.8,triceps:8.2,delts:6.8,forearms:5.6};
  const height=new Float32Array(rest.length/3).fill(-1);
  const amplitude=new Float32Array(height.length);
  // One-ring surface neighbours only. Never smooth through an armpit or
  // across the gap between the forearm and biceps in a flexed pose.
  const rings=new Map();
  for(let i=0;i<rest.length;i+=3){
    const x=Math.abs(rest[i]),y=rest[i+1];
    const local=lowerArm?x>240&&x<425&&y>940&&y<1240:x>125&&x<370&&y>1130&&y<1510;
    if(local)rings.set(i,[]);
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
  // Round local irregularities where the muscle narrows at its insertion.
  // The same filtered field drives the physical contour and the sharp ID edge.
  const region=lowerArm?fields.forearms:fields.delts;
  for(let pass=0;pass<2;pass++){
    const before=region.slice();
    for(const [k,ring] of rings)for(let j=0;j<3;j++){
      let sum=0;
      for(const v of ring)sum+=before[v+j];
      region[k+j]=.51*before[k+j]+.49*sum/ring.length;
    }
  }
  // Keep the new proximal tip clear of the approved upper-arm regions.
  if(lowerArm)for(const k of rings.keys()){
    if(rest[k+1]<1140)continue;
    const edge=-Math.max(fields.triceps[k],fields.triceps[k+1],fields.biceps[k],fields.biceps[k+1])-.12;
    for(let j=0;j<3;j++)fields.forearms[k+j]=Math.max(-1,Math.min(fields.forearms[k+j],edge));
  }
  for(const [name,{deep}] of Object.entries(groups)){
    if(groups[name].parent||(name==='forearms')!==lowerArm)continue;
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
  for(const k of rings.keys()){
    // Preserve the hand and the elbow crease. The radial side continues
    // above the elbow without filling the inner fold.
    const y=rest[k+1],x=Math.abs(rest[k]);
    const upper=smooth((x-145)/49)*smooth((y-1150)/44)*smooth((1500-y)/40);
    const lower=smooth((y-953)/45)*smooth((1230-y)/51)*smooth((x-245)/34);
    const crease=smooth((y-1090)/50)*(1-smooth((y-1160)/38))*smooth((rest[k+2]-9)/33);
    const clearance=1-smooth((Math.abs(surface[k]-rest[k])+Math.abs(surface[k+2]-rest[k+2]))/1.5);
    const taper=lowerArm?lower*(1-.83*crease)*clearance:upper;
    for(let j=k;j<k+3;j++)surface[j]+=taper*offset[j];
  }
}


export function packArms(){
  const data=read('body.bin'),header=new DataView(data);
  const n=header.getUint32(4,true),f=header.getUint32(8,true);
  const rest=Float32Array.from(new Int16Array(data,12,n*3),v=>v/16);
  const index=new Uint16Array(data,12+6*n,3*f);
  const fitted=studio.join(data,read('studio.bin'));
  const fields=Object.fromEntries(Object.keys(groups).map(name=>[name,weights(rest,name)]));
  const surface=rest.slice();
  sculpt(rest,index,fields,false,surface);
  sculpt(rest,index,fields,true,surface);
  detailFields(rest,fields);
  const output=Buffer.alloc(8+arm.stride*n);
  output.write('HFA5');
  let at=8;
  for(let i=0;i<n;i++){
    const k=3*i;
    const delta=[0,1,2].map(j=>Math.round((surface[k+j]-rest[k+j])*256));
    const scores=new Array(arm.columns.length);
    for(const [name,{ids}] of Object.entries(groups)){
      ids.forEach((id,j)=>scores[arm.columns.indexOf(id)]=Math.round(127*fields[name][k+j]));
    }
    if(delta.every(v=>v===0)&&scores.every(v=>v===-127))continue;
    const target=fitted.sourceMap[i];
    if(target<0)throw Error('Arm outside shared body');
    output.writeUInt16LE(i,at);
    output.writeUInt16LE(target,at+2);
    delta.forEach((v,j)=>output.writeInt16LE(v,at+4+2*j));
    scores.forEach((v,j)=>output.writeInt8(v,at+10+j));
    at+=arm.stride;
  }
  output.writeUInt32LE((at-8)/arm.stride,4);
  return output.subarray(0,at);
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  writeFileSync(file('arms.bin'),packArms());
}
