import test from 'node:test';
import assert from 'node:assert/strict';
import '../public/orbit.js';

function setup(){
  const calls=[],canvas={setPointerCapture(){}};
  const reset=globalThis.hfOrbit(canvas,Object.fromEntries(
    ['clear','hover','rotate','pinch','coast','tap'].map(k=>[k,(...args)=>{if(k!=='clear')calls.push([k,...args])}])));
  let t=0;
  const send=(kind,id,x,y=0,pointerType='touch')=>canvas['on'+kind]({
    pointerId:id,clientX:x,clientY:y,pointerType,button:0,timeStamp:t+=16
  });
  return {calls,send,reset};
}
test('tap allows touch jitter but checks the final position',()=>{
  const {calls,send}=setup();
  send('pointerdown',1,5);send('pointermove',1,10);send('pointerup',1,11);
  send('pointerdown',2,5);send('pointerup',2,25);
  assert.deepEqual(calls.map(c=>c[0]),['tap']);
});
test('a swipe back to the start coasts without selecting',()=>{
  const {calls,send}=setup();
  send('pointerdown',1,20);send('pointermove',1,50);send('pointermove',1,20);send('pointerup',1,20);
  assert.deepEqual(calls.map(c=>c[0]),['rotate','rotate','coast']);
});
test('zoom and centroid pan never turn into a tap, even with another contact',()=>{
  const {calls,send}=setup();
  send('pointerdown',1,10);send('pointerdown',2,50);send('pointermove',2,90);
  send('pointerdown',3,41);send('pointerup',3,41);send('pointerup',2,90);
  send('pointermove',1,25);send('pointerup',1,10);
  assert.deepEqual(calls,[['pinch',2,20,0]]);
});
test('cancellation, capture loss and disposal do not select or coast',()=>{
  const {calls,send,reset}=setup();
  for(const end of ['pointercancel','lostpointercapture','reset']){
    send('pointerdown',1,25);
    if(end==='reset')reset();else send(end,1,25);
    send('pointerup',1,25);
  }
  assert.deepEqual(calls,[]);
});
