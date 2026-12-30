import test from 'node:test';
import assert from 'node:assert/strict';
import '../public/body-store.js';
function fixture(){
 const time=Date.now();
 const ctx={time,user:'one',status:200,requests:[],resets:0,pages:[
  [{id:'a',date:new Date(time).toISOString(),exercises:[{id:'bench'}]}],
  [{id:'b',date:new Date(time-91*86400000).toISOString()}],
  [{id:'c',date:new Date(time-95*86400000).toISOString()}]
 ]};
 ctx.headers=()=>new Headers({'X-HForm-View':ctx.user,'X-HForm-Session-Expires':new Date(time+3600000).toISOString()});
 ctx.store=globalThis.createBodyStore(async path=>{
   const args=new URL(path,'https://example.org').searchParams;
   const kind=args.get('kind'),page=Number(args.get('page'));
   ctx.requests.push(kind+page);
   const data=kind==='templates'?{pages:1,items:[{id:'bench'}]}:{items:ctx.pages[page-1],pages:ctx.pages.length};
   return {response:{status:ctx.status,ok:ctx.status===200,headers:ctx.headers()},data};
 },()=>ctx.time,status=>{ctx.resets++;ctx.statusAtReset=status});
 return ctx;
}
test('Body reuses the authenticated library and shares the same flight on rapid navigation',async()=>{
 const {store,requests,headers}=fixture();
 store.seed([{id:'bench',muscle:'chest',secondary:['triceps']}],headers());
 const first=store.load();
 assert.equal(store.load(),first);
 const loaded=await first;
 assert.equal(loaded.templates.get('bench').primary,'chest');
 assert.equal(loaded,await store.load());
 assert.deepEqual(requests,['workouts1','workouts2']);
 assert.equal((await store.load(365)).workouts.size,3);
});
test('resume probes the first page, rebuilds changed ranges and drops deleted workouts',async()=>{
 const f=fixture(),{store,requests}=f;
 const a=await store.load();
 requests.length=0;
 const b=await store.load(90,'resume');
 assert.equal(a.workouts,b.workouts);
 assert.deepEqual(requests,['workouts1']);
 f.pages[0]=[{...f.pages[0][0],id:'new'}];
 const c=await store.load(90,'resume');
 assert.deepEqual([...c.workouts.keys()],['new','b']);
 f.pages[1]=[{...f.pages[1][0],id:'edit'}];
 assert.ok((await store.load(90,'manual')).workouts.has('edit'));
});
test('expiry, account switch, permission loss and sign out invalidate cached data and in-flight reads',async()=>{
 for(const status of [401,403]){
  const f=fixture();await f.store.load();f.status=status;
  await assert.rejects(f.store.load(90,'resume'));
  assert.equal(f.store.current(),null);
  assert.equal(f.statusAtReset,status);
 }
 const f=fixture();
 await f.store.load();f.user='two';
 await assert.rejects(f.store.load(90,'manual'));
 assert.equal(f.store.current(),null);
 await f.store.load();f.time+=3600001;assert.equal(f.store.current(),null);
 const g=fixture(),promise=g.store.load();g.store.reset();
 await assert.rejects(promise);assert.equal(g.store.current(),null);
});
test('transient errors never overwrite an intact snapshot and failed requests can retry',async()=>{
 const f=fixture(),a=await f.store.load();
 f.status=503;
 await assert.rejects(f.store.load(90,'manual'));
 assert.equal(f.store.current(),a);
 f.status=200;
 assert.ok(await f.store.load(90,'manual'));
});
test('Recent workouts shares Body history, probes edits and limits a standalone open to one page',async()=>{
 const f=fixture(),{store,requests}=f;
 const a=await store.load(0);
 assert.deepEqual(requests,['workouts1']);
 assert.equal(a.days,0);
 const b=await store.load(90);
 assert.equal(b.days,90);
 requests.length=0;
 assert.equal(await store.load(0),b);
 assert.equal(await store.load(90),b);
 assert.deepEqual(requests,[]);
 f.time+=31000;
 const c=await store.load(0);
 assert.equal(c.workouts,b.workouts);
 assert.deepEqual(requests,['workouts1']);
 store.reset();
 assert.equal(store.current(),null);
});
