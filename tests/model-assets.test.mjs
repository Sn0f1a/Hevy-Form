import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';

test('3D surface, welded motion data and atlas match the original V4.3.22 model byte for byte', () => {
  const source = readFileSync('public/model4322.js','utf8');
  const paths = JSON.parse(source.match(/const graphics = (\{[^}]+\})/)[1]);
  const original = readFileSync('public/body4322.bin');
  const read = key => readFileSync('public' + paths[key]);
  const check = (actual, expected) => assert.ok(actual.equals(expected));
  check(gunzipSync(read('skin')), original.subarray(0,4046156));
  check(read('atlas'), original.subarray(12488272,15199634));
  check(gunzipSync(read('motion')),original.subarray(4046156,9730636));
  const patch=read('shoulders');
  assert.equal(patch.length,56924+12858*28);
  assert.ok(patch.subarray(0,56923).every(id=>[0,3,4,5,9,10,11].includes(id)));
});
