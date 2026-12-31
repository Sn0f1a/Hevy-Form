import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import motion from '../public/anatomy-lab/motion.js';

const file=name=>readFileSync(new URL('../public/anatomy-lab/'+name,import.meta.url));
const bin=file('body.bin'),keys=file('faces.bin');
const n=bin.readUInt32LE(4);
const base=Float32Array.from(new Int16Array(bin.buffer,bin.byteOffset+12,3*n),p=>p/16);
function build(style){
  const rest=base.slice(),result=rest.slice();
  if(style<2)for(let i=12;i<keys.length;i+=16){
    for(let k=0;k<3;k++)rest[3*keys.readUInt16LE(i)+k]=keys.readInt16LE(i+2+6*style+2*k)/16;
  }
  const solver=motion.build(rest);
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

test('All three crania keep rigid landmark distances in rotation and flexion',()=>{
  for(const style of [0,1,2]){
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
