import test from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/body-activity.js';
import {encryptToken} from '../lib/hevy-auth.js';

test('notes stay out of history and require the matching signed-in page, exercise and explicit request',async t=>{
 Object.assign(process.env,{SUPABASE_URL:'https://db.example.invalid',SUPABASE_SECRET_KEY:'test',
  HEVY_TOKEN_ENCRYPTION_KEY:Buffer.alloc(32).toString('base64')});
 const expires=new Date(Date.now()+3600000).toISOString();
 const workout={id:'w',title:'Upper',exercises:[{title:'Bench',exercise_template_id:'a',notes:'Me duele el hombro izquierdo',sets:[{weight_kg:0,reps:12,notes:'private',type:'warmup'}]}]};
 t.mock.method(globalThis,'fetch',async(url,options)=>{
  if(url.includes('hevy_sessions?'))return Response.json([{hevy_user_id:'u',expires_at:expires}]);
  if(url.includes('hevy_connections?'))return Response.json([{token_expires_at:expires,access_token_enc:encryptToken('sample','u:access')}]);
  assert.equal(options.headers.Authorization,'Bearer sample');
  assert.match(url,/workouts\?page=1&pageSize=10$/);
  return Response.json({page_count:1,workouts:[workout]});
 });
 async function read(overrides={},cookie='__Host-hevy_session='+'a'.repeat(64)){
  const res={headers:{},code:200,setHeader(k,v){this.headers[k]=v},status(code){this.code=code;return this},json(body){this.body=body}};
  await handler({method:'GET',query:{kind:'note',page:1,id:'w',index:'0',template:'a',...overrides},headers:{cookie}},res);
  assert.match(res.headers['Cache-Control'],/private, no-store/);
  return res;
 }
 assert.equal((await read({},'')).code,401);
 const history=await read({kind:'workouts'});
 assert.equal(history.body.items[0].exercises[0].note.side,'left');
 assert.ok(!JSON.stringify(history.body).includes('Me duele'));
 assert.deepEqual(history.body.recent[0].exercises[0].sets,[[0,12,null,null]]);
 assert.equal(history.body.items[0].exercises[0].sets,0);
 assert.ok(!JSON.stringify(history.body).includes('private'));
 assert.equal((await read({kind:'workouts',page:2})).body.recent,undefined);
 for(const change of [{id:'other'},{template:'other'},{index:'1'}])assert.equal((await read(change)).code,404);
 const result=await read();
 assert.equal(result.headers['X-HForm-View'],history.headers['X-HForm-View']);
 assert.deepEqual(result.body,{text:workout.exercises[0].notes});
});
