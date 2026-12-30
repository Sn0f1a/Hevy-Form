import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { gunzipSync } from 'node:zlib';

const source=readFileSync('public/model4322.js','utf8');
const paths=JSON.parse(source.match(/const graphics = (\{[^}]+\})/)[1]);
const read=key=>readFileSync('public'+paths[key]);
const check=(actual,expected)=>assert.ok(actual.equals(expected));

test('registration assets still reproduce the archived body and atlas',()=>{
  const original=readFileSync('public/body4322.bin');
  check(gunzipSync(readFileSync('public/assets/surface-05138a477d96.bin')),original.subarray(0,4046156));
  check(readFileSync('public/assets/atlas.000c27cf439b.png'),original.subarray(12488272,15199634));
  check(gunzipSync(readFileSync('public/assets/motion-b93700c2d297.bin')),original.subarray(4046156,9730636));
});

test('both loading paths provide the same anatomical surface, UVs and solver',()=>{
  for(const key of Object.keys(paths)){
    const hash=createHash('sha256').update(read(key)).digest('hex').slice(0,12);
    assert.ok(paths[key].includes(hash),key);
  }
  const [surface,end,patchBytes]=source.match(/const surfaceEnd=(\d+),rigEnd=(\d+),patchBytes=(\d+)/).slice(1).map(Number);
  const full=read('rig');
  assert.equal(full.length,end);
  check(gunzipSync(read('skin')),full.subarray(0,surface));
  check(gunzipSync(read('motion')),full.subarray(surface));
  const atlas=read('atlas');
  assert.equal(atlas.readUInt32BE(16),3072);
  assert.equal(atlas.readUInt32BE(20),3072);
  assert.ok(atlas.length<2800000);
  const patch=read('shoulders');
  assert.equal(patch.length,patchBytes);
  const mesh=JSON.parse(source.match(/window.hfSkin439=([^;]+)/)[1]);
  const art=JSON.parse(source.match(/window.hfArticulation4314=([^;]+)/)[1]);
  const count=mesh.p[1]/12,offset=count+count%2;
  assert.equal(patch.length,offset+12733*28);
  assert.equal(art.inv[1],count*4);
  assert.equal(mesh.tone[1],count);
  assert.ok(patch.subarray(0,count).every(id=>[0,3,4,5,9,10,11].includes(id)));
  const anchors=new Set();
  for(let i=offset;i<patch.length;i+=28){
    const id=patch.readUInt16LE(i);
    assert.ok(id<art.p[1]/12&&!anchors.has(id));
    anchors.add(id);
  }
});
