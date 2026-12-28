import test from 'node:test';
import assert from 'node:assert/strict';
import login from '../api/auth/hevy/login.js';
import callback from '../api/auth/hevy/callback.js';

function response() {
  return {
    headers: {},
    setHeader(name, value) { this.headers[name] = value; },
    status(code) { this.code = code; return this; },
    send() {},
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
    assert.ok(url.startsWith('https://db.example.invalid/rest/v1/'));
    return new Response(null, {status:201});
  });
  const routes = new Map([
    ['recovery','/app?bodyView=Recovery#body'], ['body','/app#body'],
    ['profile','/app#profile'], ['feedback','/app/feedback'],
    ['https://other.invalid','/coach-v42.html'], [undefined,'/coach-v42.html']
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
    assert.ok(url.startsWith('https://db.example.invalid/rest/v1/hevy_connections?'));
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
