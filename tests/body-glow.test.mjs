import test from 'node:test';
import assert from 'node:assert/strict';
import '../public/recovery-signals.js';
import {createRig} from './rig.mjs';

const {body,summary,lighting}=createRig();
const {recoveryContribution}=globalThis.hformRecovery;
const now=Date.parse('2026-07-14T12:00:00Z');
const templates=new Map([['bench',{primary:'chest',secondary:['shoulders']}],
                         ['row',{primary:'lats',secondary:[]}]]);
const volume=(sets,ref=12,key='week')=>lighting(summary([
  {date:new Date(now-1000).toISOString(),exercises:[{id:'bench',sets}]}
],templates,key,now),null,ref,false);
const rest=(sets,hours,failures={})=>lighting(null,[{
  last:sets?now-hours*3600000:0,load:recoveryContribution({sets,...failures},1,hours)
}],12,true);
const {paletteBytes,energy,probeLight}=body.shell.userData;
const code=id=>paletteBytes[id*4+3];
const rgb=id=>paletteBytes.slice(id*4,id*4+3);
function paint(map,sel=null,ids=[],hover=-1){
  body.highlight(ids,sel,null,map.colors,1,true,hover,hover<0?0:1,map.levels);
}

test('Activity glow responds to direct and supporting sets, period and weekly reference',()=>{
  const {levels:{values}}=volume(9);
  assert.ok(values[0]>values[1] && values[1]>0);
  assert.equal(values[1],volume(4.5).levels.values[0]);
  assert.ok(values[0]>volume(9,18).levels.values[0]);
  assert.ok(values[0]>volume(9,12,'month').levels.values[0]);
  assert.ok(values[0]<volume(16).levels.values[0]);
  assert.equal(volume(0).levels.values[0],0);
  assert.equal(values[2],0);
  assert.ok(volume(10000).levels.values[0]<=1);
});

test('selection keeps the recorded hue and volume, even while the cursor moves',()=>{
  const map=volume(9);
  paint(map);
  const original=rgb(0),level=code(0),other=code(1);
  assert.ok(level>0 && level<128);
  paint(map,0);
  assert.deepEqual(rgb(0),original);
  assert.equal(code(0),level+128);
  assert.ok(code(1)<other);
  paint(map,0,[],1);
  assert.equal(code(0),level+128);
  assert.equal(probeLight.value.x,1);
  paint(map,null,[0]);
  assert.equal(code(0),code(1));
  assert.equal(code(0),level+128);
  paint(volume(10000),0);
  assert.equal(code(0),255);
});

test('Recovery fades with rest, preserves late failure weighting and stays green on selection',()=>{
  const power=(...args)=>rest(...args).levels.values[0];
  assert.ok(power(9,2)>power(9,24));
  assert.ok(power(9,24)>power(9,72));
  assert.ok(power(9,2)>power(3,2));
  assert.ok(power(3,24,{failureSets:1,lateFailureSets:1})>power(3,24,{failureSets:1}));
  assert.ok(power(3,24,{failureSets:1})>power(3,24));
  paint(rest(9,2),0);
  assert.ok(code(0)>128 && rgb(0)[1]>rgb(0)[0]);
  assert.equal(probeLight.value.w,1);
});

test('no logs, unmapped muscles and Anatomy can be selected without a load signal',()=>{
  paint(rest(0,0),0);
  assert.equal(code(0),128);
  paint(volume(0),0);
  assert.equal(code(0),128);
  paint(volume(9),5);
  assert.equal(code(5),128);
  body.highlight([],0,null,null,0,true);
  assert.equal(code(0),128);
  assert.equal(probeLight.value.z,0);
  assert.ok(energy.every(v=>v===0));
  body.highlight([0,1],null,null);
  assert.ok(paletteBytes.every((value,i)=>i%4!==3||value===0));
  assert.ok(rgb(0)[0]>rgb(0)[1]);
});
