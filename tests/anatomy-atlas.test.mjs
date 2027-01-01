import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import arm from '../public/anatomy-lab/upper-arm.js';
import atlas from '../public/anatomy-lab/atlas.js';
import studio from '../public/anatomy-lab/studio.js';

const {muscles}=JSON.parse(readFileSync(new URL('../tools/anatomy-next/muscles.json',import.meta.url)));
const read=name=>Uint8Array.from(readFileSync(new URL('../public/anatomy-lab/'+name+'.bin',import.meta.url))).buffer;
const body=read('body'),patch=read('arms'),data=new DataView(body);
const n=data.getUint32(4,true);
const base={rest:Float32Array.from(new Int16Array(body,12,n*3),x=>x/16),
  index:new Uint16Array(body,12+6*n,3*data.getUint32(8,true))};
const fitted=studio.join(body,read('studio'));

test('All 58 catalogue IDs occur once and every deep projection is identified',()=>{
  const all={...arm.groups,...atlas.groups};
  assert.deepEqual(Object.values(all).flatMap(g=>g.ids).sort((a,b)=>a-b),muscles.map(m=>m.id));
  for(const [name,g] of Object.entries(all)){
    assert.equal(g.labels.length,g.ids.length);
    assert.ok(g.ids.length<=3);
    const layers=g.deepIds??(g.deep===null?[]:[g.deep]);
    assert.deepEqual(layers,g.ids.filter(id=>muscles[id].deep),name);
  }
});

function check({rest,index},isStudio){
  const skin=arm.load(patch,rest,isStudio);
  const original=skin.rest.slice(),reference=rest.slice(),regions={};
  const edges=Array.from({length:rest.length/3},()=>[]);
  for(let k=0;k<index.length;k+=3)for(let j=0;j<3;j++)
    edges[index[k+j]].push(index[k+(j+1)%3]);
  const taken=new Map();
  for(const [name,group] of Object.entries({...arm.groups,...atlas.groups})){
    if(group.parent)continue;
    const field=group.section?atlas.weights(skin,name,index):skin.weights(name);
    for(const [slot,id] of group.ids.entries()){
      const layer=muscles[id].deep;
      const coords=[];
      for(const threshold of [.05,-.02]){
        const visible=new Set();
        for(let i=0;i<rest.length;i+=3){
          if(!(field[i+slot]>threshold))continue;
          visible.add(i/3);
          if(!group.section) {
            if(!layer&&threshold>0)taken.set(i,id);
            continue;
          }
          if(threshold>0){
            if(!layer){
              assert.ok(!taken.has(i),'conflicting IDs '+id+' and '+taken.get(i)+' at '+rest.subarray(i,i+3));
              taken.set(i,id);
            }
            coords.push(Array.from(rest.subarray(i,i+3)));
            const vertex=i/3;
            assert.equal(arm.pickRegion(group.ids,group.deepIds,field,{a:vertex,b:vertex,c:vertex},
              {x:1,y:0,z:0},new Set([id])),id);
          }
        }
        if(!group.section)continue;
        const sides=[];
        while(visible.size){
          const chain=[visible.values().next().value];
          visible.delete(chain[0]);
          for(const v of chain)for(const peer of edges[v])if(visible.delete(peer))chain.push(peer);
          const side=Math.sign(rest[chain[0]*3]);
          assert.ok(chain.length>=30&&chain.every(v=>Math.sign(rest[v*3])===side),
            'fragment or fused sides for '+id+' at '+threshold+' size '+chain.length);
          sides.push(side);
        }
        assert.deepEqual(sides.sort(),[-1,1],name+' '+id);
      }
      if(group.section)regions[id]=coords.sort();
    }
  }
  assert.deepEqual(skin.rest,original);
  assert.deepEqual(rest,reference);
  return regions;
}

test('Both topologies have two connected sides per new region, no stray edges or shared superficial vertices',()=>{
  assert.deepEqual(check(base,false),check(fitted,true));
});

test('Disabled deep fields never capture a tap and active depth takes priority',()=>{
  const hit={a:0,b:1,c:2},bary={x:.4,y:.3,z:.3};
  const field=[.6,-1,.7,.6,-1,.7,.6,-1,.7];
  for(const [selection,expected] of [[[],26],[[28],28]])
    assert.equal(arm.pickRegion([26,27,28],[28],field,hit,bary,new Set(selection)),expected);
  assert.equal(arm.pickRegion([16,17],[16,17],field,hit,bary,new Set([17])),null);
  assert.equal(arm.pickRegion([16,17],[16,17],field,hit,bary,new Set([16])),16);
});

test('Full-body picking reaches all 39 surface regions on both meshes without exposing detail layers',()=>{
  const expected=muscles.filter(m=>!m.deep&&!(m.id>=50&&m.id<=54)).map(m=>m.id);
  assert.equal(expected.length,39);
  for(const shape of [base,fitted]){
    const skin=arm.load(patch,shape.rest,shape===fitted);
    const original=skin.rest.slice();
    const map=atlas.overview(skin,shape.index,arm.groups);
    const reached=new Set();
    for(let i=0;i<shape.rest.length;i+=3){
      if(Math.max(map.field[i],map.field[i+1],map.field[i+2])<=.05)continue;
      const v=i/3;
      reached.add(atlas.pickOverview(map,{a:v,b:v,c:v},{x:1,y:0,z:0}));
    }
    assert.deepEqual([...reached].sort((a,b)=>a-b),expected);
    assert.deepEqual(skin.rest,original);
  }
});
