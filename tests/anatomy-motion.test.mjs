import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import studio from '../public/anatomy-lab/studio.js';
import arm from '../public/anatomy-lab/upper-arm.js';
import motion from '../public/anatomy-lab/motion.js';

const file=name=>readFileSync(new URL('../public/anatomy-lab/'+name,import.meta.url));
const bin=file('body.bin'),keys=file('faces.bin');
const n=bin.readUInt32LE(4);
const base=Float32Array.from(new Int16Array(bin.buffer,bin.byteOffset+12,3*n),p=>p/16);
function build(style){
  const reference=style===4?studio.join(Uint8Array.from(bin).buffer,
    Uint8Array.from(file('studio.bin')).buffer).rest:base.slice();
  const {rest}=arm.load(Uint8Array.from(file('arms.bin')).buffer,reference,style===4);
  const result=rest.slice();
  if(style<3)for(let i=12;i<keys.length;i+=24){
    for(let k=0;k<3;k++)rest[3*keys.readUInt16LE(i)+k]=keys.readInt16LE(i+2+6*style+2*k)/16;
  }
  const solver=motion.build(rest,reference);
  const apply=pose=>{solver.apply(result,pose);return result};
  return {rest,apply,solver};
}
const distance=(a,b)=>Math.hypot(...a.map((v,k)=>v-b[k]));
const close=(a,b,tol=1e-8)=>assert.ok(Math.abs(a-b)<tol,'difference '+Math.abs(a-b));
const at=(p,i)=>Array.from(p.subarray(i,i+3));
const cycle=Array.from({length:65},(_,i)=>i/64);

test('A complete cycle is reversible with no accumulated pose or head changes',()=>{
  const {rest,apply,solver}=build(0);
  const source=rest.slice();
  for(const name of Object.keys(motion.modes)){
    const start=apply(motion.sample(name,0)).slice();
    const mid=apply(motion.sample(name,.25)).slice();
    apply(motion.sample(name,.5));
    assert.deepEqual(apply(motion.sample(name,.75)),mid);
    assert.deepEqual(apply(motion.sample(name,1)),start);
    assert.deepEqual(apply(null),source);
  }
  assert.deepEqual(rest,source);
  assert.throws(()=>solver.apply(rest,motion.pose('nod',20)));
});

test('All five crania keep rigid landmark distances in rotation and flexion',()=>{
  for(const style of [0,1,2,3,4]){
    const {rest,apply}=build(style),landmarks=[];
    for(let i=0;i<rest.length;i+=3)if(rest[i+1]>1568&&i%63===0)landmarks.push(i);
    assert.ok(landmarks.length>100);
    const anchor=landmarks[0];
    for(const mode of ['turn','nod']){
      for(const t of [0,.125,.25,.375,.5,.75,1]){
        const posed=apply(motion.sample(mode,t)),a=at(posed,anchor);
        for(const id of landmarks)close(distance(a,at(posed,id)),distance(at(rest,anchor),at(rest,id)),.00025);
        for(let i=0;i<rest.length;i+=3){
          if(rest[i+1]<=1430||Math.abs(rest[i])>=160){
            if(rest[i]!==posed[i]||rest[i+1]!==posed[i+1]||rest[i+2]!==posed[i+2])assert.fail('moved torso or extremity');
          }
        }
      }
    }
  }
});

test('Radius, ulna and humerus retain length, including the thumb-inward endpoint',()=>{
  const first=motion.landmarks(motion.pose('bend',0));
  for(const name of ['bend','roll']){
    for(const t of cycle){
      const bones=motion.landmarks(motion.sample(name,t));
      close(distance(bones.elbow,bones.shoulder),distance(first.elbow,first.shoulder));
      for(const id of ['ulna','radius'])close(distance(...bones[id]),distance(...first[id]));
      close(distance(bones.palm,bones.wrist),distance(first.palm,first.wrist));
    }
  }
  const pronated=motion.landmarks(motion.pose('roll',75));
  const supinated=motion.landmarks(motion.pose('roll',-75));
  assert.deepEqual(pronated.ulna,supinated.ulna);
  assert.deepEqual(pronated.radius[0],supinated.radius[0]);
  assert.ok(distance(pronated.radius[1],supinated.radius[1])>25);
});

test('Actual left and right hand surfaces follow their wrist without bowing or a full twist',()=>{
  const {rest,apply}=build(0);
  const side=[[],[]];
  for(let i=0;i<rest.length;i+=3)if(rest[i+1]<927&&Math.abs(rest[i])>300)side[Number(rest[i]>0)].push(i);
  for(const name of ['roll','bend']){
    const last=[];
    for(const t of cycle){
      const pose=motion.sample(name,t),posed=apply(pose);
      const {palm}=motion.landmarks(pose);
      for(const [j,ids] of side.entries()){
        assert.ok(ids.length>1000);
        const center=[j?palm[0]:-palm[0],palm[1],palm[2]];
        const first=[j?384:-384,859,49];
        for(let k=0;k<ids.length;k+=27)close(distance(at(posed,ids[k]),center),distance(at(rest,ids[k]),first),.00025);
        const tip=at(posed,ids[0]);
        if(last[j])assert.ok(distance(last[j],tip)<45);
        last[j]=tip;
      }
    }
  }
  // The thumb is lateral at supination and moves medially in pronation.
  for(const ids of side){
    const thumb=ids.filter(i=>rest[i+2]>113);
    assert.ok(thumb.length>10);
    const meanX=deg=>{
      const post=apply(motion.pose('roll',deg));
      return thumb.reduce((sum,id)=>sum+Math.abs(post[id]),0)/thumb.length;
    };
    assert.ok(meanX(-75)-meanX(75)>100);
  }
});

test('Head motion leaves the shoulder attachments of trapezius in place',()=>{
  const {rest,apply}=build(0);
  const base=[],outer=[];
  for(let i=0;i<rest.length;i+=3){
    const x=Math.abs(rest[i]),y=rest[i+1],z=rest[i+2];
    if(y>1420&&y<1520&&z<-28){
      if(y<1480)base.push(i);
      if(x>100)outer.push(i);
    }
  }
  assert.ok(base.length>100&&outer.length>100);
  for(const mode of ['turn','nod']){
    for(const t of [0,.125,.25,.375,.5,.75,1]){
      const posed=apply(motion.sample(mode,t));
      for(const i of base)assert.equal(distance(at(posed,i),at(rest,i)),0);
      for(const i of outer)assert.ok(distance(at(posed,i),at(rest,i))<(mode==='turn'?2:.4));
    }
  }
});

test('Elbow motion is confined to the arm and keeps a stable shoulder and elbow frame',()=>{
  const {rest,apply}=build(0);
  const start=motion.landmarks(motion.pose('bend',0));
  const {palm}=motion.landmarks(motion.pose('bend',122));
  assert.ok(start.elbow[0]>250 && start.elbow[0]<280);
  assert.ok(palm[1]>start.elbow[1] && palm[2]>start.elbow[2]);
  for(const mode of ['bend','roll']){
    for(const t of [0,.125,.25,.375,.5,.75,1]){
      const pose=motion.sample(mode,t),posed=apply(pose);
      assert.deepEqual(motion.landmarks(pose).elbow,start.elbow);
      for(let i=0;i<rest.length;i+=3){
        const x=Math.abs(rest[i]),y=rest[i+1];
        if(y<750||y>=1480||x<190||(y<1180&&x<=235)){
          if(rest[i]!==posed[i]||rest[i+1]!==posed[i+1]||rest[i+2]!==posed[i+2])assert.fail('moved torso, leg or head');
        }
      }
    }
  }
});

test('Forearm cross sections stay centred during pronation and supination',()=>{
  const {rest,apply}=build(0);
  // Measure the actual envelope perpendicular to the posed elbow-wrist
  // line. Rigid landmark distances alone cannot detect an orbiting bulge.
  for(const angle of [-75,-45,0,45,75]){
    const pose=motion.pose('roll',angle),posed=apply(pose);
    const {wrist,elbow}=motion.landmarks(pose);
    const axis=wrist.map((x,k)=>(x-elbow[k])/distance(wrist,elbow));
    for(const side of [-1,1]){
      const samples=[];
      for(let i=0;i<rest.length;i+=3){
        if(side*rest[i]<240||rest[i+1]>1170||rest[i+1]<930)continue;
        const d=[side*posed[i]-elbow[0],posed[i+1]-elbow[1],posed[i+2]-elbow[2]];
        const along=d.reduce((s,x,k)=>s+x*axis[k],0);
        samples.push({along,radial:d.map((x,k)=>x-along*axis[k])});
      }
      for(const t of [70,90,110,130,150,170,190]){
        const ring=samples.filter(p=>Math.abs(p.along-t)<8);
        assert.ok(ring.length>10);
        const mid=axis.map((_,k)=>{
          const values=ring.map(p=>p.radial[k]);
          return (Math.min(...values)+Math.max(...values))/2;
        });
        assert.ok(Math.hypot(...mid)<5.5,'offset at '+t+' mm, '+angle+'°');
      }
    }
  }
});

test('Lateral raise couples the clavicle and blade without scaling bones or changing the rest frame',()=>{
  const {rest,apply}=build(4);
  const start=motion.landmarks(motion.sample('raise',0));
  const lengths=({shoulder,elbow,wrist,clavicle,scapula:[a,b,c]})=>[
    distance(...clavicle),distance(a,b),distance(b,c),distance(c,a),
    distance(shoulder,a),distance(shoulder,b),distance(shoulder,c),
    distance(shoulder,elbow),distance(elbow,wrist)
  ];
  const initial=lengths(start);
  assert.deepEqual(apply(motion.sample('raise',0)),rest);
  let previous=start;
  for(const t of cycle){
    const pose=motion.sample('raise',t),bones=motion.landmarks(pose),p=apply(pose);
    lengths(bones).forEach((value,i)=>close(value,initial[i]));
    const {shoulder,elbow,scapula}=bones;
    close(Math.atan2(elbow[0]-shoulder[0],shoulder[1]-elbow[1])*180/Math.PI,pose.angle);
    if(t>0&&t<=.5){
      assert.ok(shoulder[1]>previous.shoulder[1]);
      assert.ok(scapula[2][0]>previous.scapula[2][0]);
      assert.ok(bones.clavicle[1][2]<previous.clavicle[1][2]);
    }
    previous=bones;
    for(let i=0;i<rest.length;i+=3){
      const x=Math.abs(rest[i]),y=rest[i+1];
      if(y>=1540||x<24||(y<1120&&x<235)){
        if(p[i]!==rest[i]||p[i+1]!==y||p[i+2]!==rest[i+2])assert.fail('moved head, spine or pelvis');
      }else if(y<1110&&x>260&&i%75===0){
        const point=[Math.abs(p[i]),p[i+1],p[i+2]];
        close(distance(point,bones.palm),distance([x,y,rest[i+2]],start.palm),.00025);
      }
    }
  }
  assert.deepEqual(apply(motion.sample('raise',1)),rest);
});
