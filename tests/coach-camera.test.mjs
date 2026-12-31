import test from 'node:test';
import assert from 'node:assert/strict';
import {consumeLaunch,rememberLens,preferredLens} from '../public/coach-camera.mjs';

function storage(){
 const data=new Map();
 return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
}
test('Only a recent matching launch can enable preview, and only once',()=>{
 const store=globalThis.sessionStorage=storage();
 const request=()=>store.setItem('hf-camera-launch',JSON.stringify({exercise:'Push-up',at:1000}));
 request();
 assert.equal(consumeLaunch('Push-up',1300),true);
 assert.equal(consumeLaunch('Push-up',1300),false);
 request();
 assert.equal(consumeLaunch('Pull-up',2000),false);
 assert.equal(consumeLaunch('Push-up',2200),false);
 for(const t of [999,31000,60000]){
   request();
   assert.equal(consumeLaunch('Push-up',t),false);
 }
});
test('Lens ID is session-only, facing preference persists and blocked storage is optional',()=>{
 globalThis.sessionStorage=storage();globalThis.localStorage=storage();
 rememberLens('environment','back-tele');
 assert.deepEqual(preferredLens(),{facingMode:{ideal:'environment'},deviceId:{ideal:'back-tele'}});
 globalThis.sessionStorage=storage();
 assert.deepEqual(preferredLens(),{facingMode:{ideal:'environment'}});
 delete globalThis.sessionStorage;delete globalThis.localStorage;
 rememberLens('user','test');
 assert.deepEqual(preferredLens(),{facingMode:{ideal:'user'}});
 assert.equal(consumeLaunch('Push-up'),false);
});
