import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { gunzipSync } from 'node:zlib';

test('3D data preserve the original bind mesh and ship a versioned label atlas and shoulder weights', () => {
  const source = readFileSync('public/model4322.js','utf8');
  const paths = JSON.parse(source.match(/const graphics = (\{[^}]+\})/)[1]);
  const original = readFileSync('public/body4322.bin');
  const read = key => readFileSync('public' + paths[key]);
  const check = (actual, expected) => assert.ok(actual.equals(expected));
  check(gunzipSync(read('skin')), original.subarray(0,4046156));
  check(readFileSync('public/assets/atlas.000c27cf439b.png'),original.subarray(12488272,15199634));
  const atlas=read('atlas');
  assert.equal(atlas.readUInt32BE(16),3072);
  assert.equal(atlas.readUInt32BE(20),3072);
  assert.ok(paths.atlas.includes(createHash('sha256').update(atlas).digest('hex').slice(0,12)));
  assert.ok(atlas.length<2800000);
  check(gunzipSync(read('motion')),original.subarray(4046156,9730636));
  const patch=read('shoulders');
  assert.equal(patch.length,56924+12858*28);
  assert.ok(patch.subarray(0,56923).every(id=>[0,3,4,5,9,10,11].includes(id)));
});
