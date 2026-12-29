import test from 'node:test';
import assert from 'node:assert/strict';
import login from '../api/auth/hevy/login.js';
import callback from '../api/auth/hevy/callback.js';

function response() {
  return {
    headers: {},
    setHeader(name, value) { this.headers[name] = value; },
    status(code) { this.code = code; return this; },
    send(body) { this.body = body; },
    redirect(code, location) { this.code = code; this.location = location; }
  };
}

const host = 'hevy-form.vercel.app';
const request = (view, domain = host) => ({ method: 'GET', query: { view }, headers: { host: domain } });

test('preview hands sign-in to the callback origin before setting any cookies', () => {
  process.env.VERCEL_ENV = 'preview';
  delete process.env.HEVY_CLIENT_ID;
  delete process.env.HEVY_REDIRECT_URI;
  const res = response();
  login(request('recovery', 'example-preview.vercel.app'), res);
  assert.equal(res.location, 'https://' + host + '/api/auth/hevy/login?view=recovery');
  assert.equal(res.headers['Set-Cookie'], undefined);
});

test('each verified login returns to its own allowed view', async t => {
  Object.assign(process.env, {
    VERCEL_ENV: 'production', VERCEL: '1',
    HEVY_CLIENT_ID: 'test', HEVY_CLIENT_SECRET: 'test',
    HEVY_REDIRECT_URI: 'https://' + host + '/api/auth/hevy/callback',
    HEVY_TOKEN_ENCRYPTION_KEY: Buffer.alloc(32).toString('base64'),
    SUPABASE_URL: 'https://db.example.invalid', SUPABASE_SECRET_KEY: 'test'
  });
  const calls = [];
  t.mock.method(globalThis, 'fetch', async url => {
    calls.push(url);
    if (url === 'https://hevy.com/api/token') {
      return Response.json({user_id:'example',access_token:'test',refresh_token:'test',expires_in:3600});
    }
    assert.ok(String(url).startsWith('https://db.example.invalid/rest/v1/'));
    return new Response(null, {status:201});
  });
  const routes = new Map([
    ['recovery','/app?bodyView=Recovery#body'], ['body','/app#body'],
    ['profile','/app#profile'], ['feedback','/app/feedback'],
    ['https://other.invalid','/app'], [undefined,'/app']
  ]);
  for (const [view, target] of routes) {
    const start = response();
    login(request(view), start);
    const auth = new URL(start.location);
    assert.equal(auth.origin, 'https://hevy.com');
    assert.equal(auth.searchParams.get('redirect_uri'), process.env.HEVY_REDIRECT_URI);
    const state = auth.searchParams.get('state');
    const cookie = start.headers['Set-Cookie'][0].split(';')[0];
    const end = response();
    await callback({method:'GET', query:{state,code:'test'},headers:{cookie}},end);
    assert.equal(end.code,303);
    assert.equal(end.location,target);
    assert.match(end.headers['Set-Cookie'].at(-1), /HttpOnly; Secure; SameSite=Lax/);
  }
  const rejected = response();
  await callback({method:'GET',query:{state:'a'.repeat(64),code:'test'},headers:{}},rejected);
  assert.equal(rejected.code,400);
  assert.equal(calls.length,routes.size*3);
});

test('simultaneous Body and Exercises requests reuse the renewed session', async t => {
  const { getAccessToken } = await import('../lib/hevy-api.js');
  const { encryptToken } = await import('../lib/hevy-auth.js');
  Object.assign(process.env, {
    HEVY_TOKEN_ENCRYPTION_KEY: Buffer.alloc(32).toString('base64'),
    SUPABASE_URL: 'https://db.example.invalid', SUPABASE_SECRET_KEY: 'test'
  });
  let reads = 0, claims = 0;
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.ok(String(url).startsWith('https://db.example.invalid/rest/v1/hevy_connections?'));
    if (options.method === 'PATCH') {
      claims++;
      return Response.json([]);
    }
    reads++;
    return Response.json([reads < 3 ? {
      token_expires_at: new Date(0).toISOString(), refresh_lock_id: 'other'
    } : {
      token_expires_at: new Date(Date.now()+3600000).toISOString(),
      access_token_enc: encryptToken('new-token','example:access')
    }]);
  });
  assert.equal(await getAccessToken('example'), 'new-token');
  assert.equal(claims, 1);
  assert.equal(reads, 3);
});

function start(view) {
  const res = response();
  login(request(view),res);
  assert.equal(res.code,302);
  return {state:new URL(res.location).searchParams.get('state'),cookie:res.headers['Set-Cookie'].at(-1).split(';')[0]};
}

async function finish({state,cookie}, extra={}) {
  const res=response();
  await callback({method:'GET',headers:{host,cookie},query:{state,code:'example',...extra}},res);
  return res;
}

function simulate(t) {
  Object.assign(process.env,{
    VERCEL:'1', VERCEL_ENV:'production', HEVY_CLIENT_ID:'test', HEVY_CLIENT_SECRET:'test',
    HEVY_REDIRECT_URI:'https://'+host+'/api/auth/hevy/callback',
    HEVY_TOKEN_ENCRYPTION_KEY:Buffer.alloc(32).toString('base64'),
    SUPABASE_URL:'https://db.example.invalid', SUPABASE_SECRET_KEY:'test'
  });
  return t.mock.method(globalThis,'fetch',async url=>{
    if(url==='https://hevy.com/api/token')return Response.json({user_id:'example',access_token:'test',refresh_token:'test',expires_in:3600});
    assert.ok(String(url).startsWith('https://db.example.invalid/rest/v1/'));
    return new Response(null,{status:201});
  });
}

test('follow the real retry link after a missing cookie or denial, never reuse the old attempt',async t=>{
  const fetch=simulate(t);
  for(const missing of [true,false]){
    const a=start('recovery');
    const page=missing?await finish({...a,cookie:''}):await finish(a,{error:'access_denied'});
    assert.equal(page.code,400);
    assert.ok(!page.body.includes(a.state));
    assert.ok(!page.body.includes('coach-v'));
    assert.equal(fetch.mock.callCount(),missing?0:3);
    const link=new URL(page.body.match(/href="([^"]+)">Try again/)[1],'https://'+host);
    assert.equal(link.origin,'https://'+host);
    assert.equal(link.pathname,'/api/auth/hevy/login');
    const next=start(link.searchParams.get('view'));
    assert.notEqual(a.state,next.state);
    const end=await finish(next);
    assert.equal(end.code,303);
    assert.equal(end.location,missing?'/app':'/app?bodyView=Recovery#body');
  }
});

test('two tabs keep separate destinations, missing or mismatched state cannot exchange a code',async t=>{
  const fetch=simulate(t);
  const a=start('body'),b=start('feedback');
  for(const state of [b.state,undefined,'bad',[a.state,a.state]]){
    assert.equal((await finish(a,{state})).code,400);
  }
  assert.equal(fetch.mock.callCount(),0);
  const res=await finish({...b,cookie:a.cookie+'; '+b.cookie});
  assert.equal(res.location,'/app/feedback');
  assert.ok(!JSON.stringify(res.headers).includes(a.state));
  assert.equal((await finish(a)).location,'/app#body');
});

test('a provider outage offers a fresh attempt and does not expose internals',async t=>{
  const fetch=simulate(t);
  fetch.mock.mockImplementationOnce(()=>{throw Error('private upstream details')});
  const result=await finish(start('profile'));
  assert.ok(result.code>=500);
  assert.match(result.body,/login\?view=profile/);
  assert.doesNotMatch(result.body,/private upstream details|Stage:|environment variable/);
  assert.ok(!result.headers['Set-Cookie'].some(s=>s.includes('hevy_session')));
});

test('expired refresh lock requests a fresh connection, without replaying a single-use token',async t=>{
  const {getAccessToken}=await import('../lib/hevy-api.js');
  const fetch=simulate(t);
  const stale={refresh_lock_id:'old',updated_at:new Date(0).toISOString(),token_expires_at:new Date(0).toISOString()};
  fetch.mock.mockImplementation(async (url,options)=>{
    assert.match(url,/^https:\/\/db\.example\.invalid/);
    assert.ok(options.signal);
    return Response.json(options.method==='PATCH'?[]:[stale]);
  });
  await assert.rejects(getAccessToken('account'),{status:401});
  assert.equal(fetch.mock.callCount(),3);
});

test('one-use refresh persists before returning and recovers a concurrent login after failure',async t=>{
  const {getAccessToken}=await import('../lib/hevy-api.js');
  const {encryptToken}=await import('../lib/hevy-auth.js');
  const fetch=simulate(t);
  let row,renewals=0,mode;
  function fresh(token){
    return {token_expires_at:new Date(Date.now()+3600000).toISOString(),access_token_enc:encryptToken(token,'account:access')};
  }
  fetch.mock.mockImplementation(async (url,options)=>{
    if(url==='https://hevy.com/api/token'){
      renewals++;
      if(mode==='race')row=fresh('other');
      if(mode!=='success')return new Response(null,{status:400});
      return Response.json({access_token:'new',refresh_token:'next',expires_in:3600});
    }
    if(options.method==='PATCH'){
      const patch=JSON.parse(options.body);
      if(!patch.refresh_lock_id)assert.equal(new URL(url).searchParams.get('refresh_lock_id'),'eq.'+row.refresh_lock_id);
      row={...row,...patch};
    }
    return Response.json([row]);
  });
  for(mode of ['success','race','failure']){
    row={token_expires_at:new Date(0).toISOString(),refresh_token_enc:encryptToken('test','account:refresh')};
    if(mode==='failure')await assert.rejects(getAccessToken('account'),{status:401});
    else assert.equal(await getAccessToken('account'),mode==='race'?'other':'new');
    if(mode==='success'){
      assert.equal(row.refresh_lock_id,null);
      assert.equal(await getAccessToken('account'),'new');
    }
  }
  assert.equal(renewals,3);
});

test('logout revokes the session and clears open attempts only for same-origin requests',async t=>{
  const {default:logout}=await import('../api/logout.js');
  const fetch=simulate(t);
  const pending=start('profile');
  const headers={host,cookie:'__Host-hevy_session='+'a'.repeat(64)+'; '+pending.cookie,'x-hform-action':'logout'};
  for(const [origin,expected] of [['https://example.invalid',403],['https://'+host,204]]){
    const res=response();res.end=()=>{};
    await logout({method:'POST',headers:{...headers,origin}},res);
    assert.equal(res.code,expected);
    if(expected===204)assert.ok(res.headers['Set-Cookie'].some(s=>s.startsWith(pending.cookie.split('=')[0]+'=;')));
  }
  assert.equal(fetch.mock.callCount(),1);
  assert.equal(fetch.mock.calls[0].arguments[1].method,'DELETE');
});
