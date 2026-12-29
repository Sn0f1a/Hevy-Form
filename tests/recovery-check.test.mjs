import test from 'node:test';
import assert from 'node:assert/strict';
import '../public/recovery-check.js';
const {summarize,suggestion}=globalThis.hfRecoveryCheck;
const now=Date.parse('2026-07-14T12:00:00Z');
const at=(days,sets)=>({date:new Date(now-days*86400000).toISOString(),sets});
const compare=(...items)=>summarize(items,now);

test('current week stays outside its reference, including boundaries, empty and future weeks',()=>{
 const prior=[at(8,3),at(12,1),at(15,6),at(22,5),at(35,100),at(-1,500)];
 assert.deepEqual(compare(...prior,at(7,3),at(0,4)),{current:7,previous:4,ref:5.5,level:'above'});
 assert.equal(compare(at(0,20),at(12,2),at(36,4)).level,'unknown');
 assert.equal(compare(at(0,5),...prior).level,'usual');
 assert.equal(compare(...prior,at(0,9)).level,'high');
 assert.equal(compare(...prior.slice(0,4)).ref,5);
});
test('pain, a prior report and failure get distinct advice without clearing concerns',()=>{
 assert.match(suggestion('pain',{level:'usual'},2,true),/Stop the painful/);
 assert.match(suggestion('ready',{level:'usual'},0,true),/cannot confirm healing/);
 assert.match(suggestion('tired',{level:'high'},0,false),/above your recent/);
 assert.match(suggestion('mild',{level:'unknown'},1,false),/extra rest/);
 assert.equal(suggestion('',{},1,false),'');
});
